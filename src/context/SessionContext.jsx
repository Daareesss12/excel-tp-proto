import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { cases, HINT_CONFIG } from '../data/cases';

export const STORAGE_KEY = 'koding-ai-excel:session:v1';
const VERSION = 1;
const STAGE_FLAGS = { identifikasi: false, penalaran: false, fungsi: false };

const emptyCase = (c) => ({
  status: 'belum_mulai', // belum_mulai | sedang_dikerjakan | selesai
  stage: 'identifikasi', // langkah terakhir yang dikerjakan (id dari STAGES)
  stageDone: { ...STAGE_FLAGS },
  selection: [], // [{ col, row }]
  order: [...c.initialOrder], // urutan kartu langkah logika
  choice: { fn: null, reasonId: null },
  misconceptions: [], // riwayat: [{ id, stage, at }]
  attempts: 0,
  hintLevel: 0,
  hintCount: 0,
  note: '',
  completedAt: null,
});

const freshState = () => ({
  version: VERSION,
  profile: null, // { nama, nis, startedAt }
  cases: Object.fromEntries(cases.map((c) => [c.id, emptyCase(c)])),
});

/** Menggabungkan data tersimpan dengan struktur terbaru agar aman jika data berubah/rusak. */
function normalize(raw) {
  const base = freshState();
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) return base;
  const p = raw.profile;
  if (p && typeof p.nama === 'string' && typeof p.nis === 'string') {
    base.profile = { nama: p.nama, nis: p.nis, startedAt: p.startedAt ?? null };
  }
  for (const c of cases) {
    const saved = raw.cases?.[c.id];
    if (!saved || typeof saved !== 'object') continue;
    const merged = { ...base.cases[c.id], ...saved };
    merged.choice = { ...base.cases[c.id].choice, ...saved.choice };
    merged.stageDone = { ...STAGE_FLAGS, ...saved.stageDone };
    const ids = c.logicSteps.map((s) => s.id).sort().join();
    if (!Array.isArray(merged.order) || [...merged.order].sort().join() !== ids) merged.order = [...c.initialOrder];
    if (!Array.isArray(merged.selection)) merged.selection = [];
    if (!Array.isArray(merged.misconceptions)) merged.misconceptions = [];
    base.cases[c.id] = merged;
  }
  return base;
}

function load() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return normalize(stored ? JSON.parse(stored) : null);
  } catch {
    return freshState();
  }
}

/** Petunjuk level 3 (berisi rumus) baru terbuka setelah siswa mencoba minimal satu kali. */
export const hintAllowed = (s) =>
  s.hintLevel < HINT_CONFIG.maxLevel &&
  !(HINT_CONFIG.level3RequiresAttempt && s.hintLevel === HINT_CONFIG.maxLevel - 1 && s.attempts < 1);

function reducer(state, a) {
  const upd = (id, fn) => ({ ...state, cases: { ...state.cases, [id]: fn(state.cases[id]) } });
  const started = (s) => (s.status === 'belum_mulai' ? 'sedang_dikerjakan' : s.status);
  switch (a.type) {
    case 'start':
      return { ...state, profile: { nama: a.nama, nis: a.nis, startedAt: Date.now() } };
    case 'reset':
      return freshState();
    case 'patch':
      return upd(a.id, (s) => ({ ...s, ...a.patch, status: a.patch.status ?? started(s) }));
    case 'misconception':
      return upd(a.id, (s) => ({
        ...s,
        status: started(s),
        misconceptions: [...s.misconceptions, ...a.ids.map((id) => ({ id, stage: a.stage, at: Date.now() }))],
      }));
    case 'attempt':
      return upd(a.id, (s) => ({ ...s, attempts: s.attempts + 1, status: started(s) }));
    case 'hint':
      return upd(a.id, (s) =>
        hintAllowed(s) ? { ...s, hintLevel: s.hintLevel + 1, hintCount: s.hintCount + 1, status: started(s) } : s
      );
    case 'complete':
      return upd(a.id, (s) => ({
        ...s,
        status: 'selesai',
        stage: 'refleksi',
        completedAt: s.completedAt ?? Date.now(),
        stageDone: { identifikasi: true, penalaran: true, fungsi: true },
      }));
    default:
      return state;
  }
}

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [storageOk, setStorageOk] = useState(true);

  // Sinkronisasi otomatis ke localStorage pada setiap perubahan state.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageOk(true);
    } catch {
      setStorageOk(false); // mis. mode privat/penyimpanan penuh: aplikasi tetap berjalan
    }
  }, [state]);

  const actions = useMemo(
    () => ({
      startSession: (nama, nis) => dispatch({ type: 'start', nama: nama.trim(), nis: nis.trim() }),
      resetSession: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* diabaikan */
        }
        dispatch({ type: 'reset' });
      },
      patchCase: (id, patch) => dispatch({ type: 'patch', id, patch }),
      setNote: (id, note) => dispatch({ type: 'patch', id, patch: { note } }),
      recordMisconceptions: (id, ids, stage) => ids?.length && dispatch({ type: 'misconception', id, ids, stage }),
      addAttempt: (id) => dispatch({ type: 'attempt', id }),
      requestHint: (id) => dispatch({ type: 'hint', id }),
      completeCase: (id) => dispatch({ type: 'complete', id }),
    }),
    []
  );

  const getCaseState = useCallback((id) => state.cases[id], [state.cases]);

  const summary = useMemo(() => {
    const list = Object.values(state.cases);
    const count = (st) => list.filter((s) => s.status === st).length;
    return {
      total: list.length,
      selesai: count('selesai'),
      sedang_dikerjakan: count('sedang_dikerjakan'),
      belum_mulai: count('belum_mulai'),
      hints: list.reduce((n, s) => n + s.hintCount, 0),
      misconceptions: list.reduce((n, s) => n + s.misconceptions.length, 0),
    };
  }, [state.cases]);

  const value = useMemo(
    () => ({
      profile: state.profile,
      storageOk,
      summary,
      getCaseState,
      canRequestHint: (id) => hintAllowed(state.cases[id]),
      ...actions,
    }),
    [state.profile, state.cases, storageOk, summary, getCaseState, actions]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession harus dipakai di dalam <SessionProvider>.');
  return ctx;
}
