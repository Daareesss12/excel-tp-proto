import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { cases, FUNCTIONS, STAGES, evaluateChoice, evaluateOrder, evaluateSelection, getCase } from '../data/cases';
import InteractiveTable from '../components/InteractiveTable';
import LogicCardSorter from '../components/LogicCardSorter';
import FeedbackPanel, { HintPanel } from '../components/FeedbackPanel';
import SpeechControl from '../components/SpeechControl';
import ProgressBadge from '../components/ProgressBadge';

const WORK = ['identifikasi', 'penalaran', 'fungsi'];
const label = (id) => STAGES.find((s) => s.id === id).label;

export default function WorkspacePage() {
  const { caseId } = useParams();
  const { getCaseState } = useSession();
  const c = getCase(caseId);
  if (!c) return <Navigate to="/dashboard" replace />;
  if (getCaseState(caseId).status === 'selesai') return <Navigate to={`/kasus/${caseId}/refleksi`} replace />;
  return <Workspace key={caseId} c={c} />;
}

function Workspace({ c }) {
  const id = c.id;
  const navigate = useNavigate();
  const { getCaseState, canRequestHint, patchCase, recordMisconceptions, addAttempt, requestHint, completeCase } = useSession();
  const s = getCaseState(id);
  const done = s.stageDone;
  const stage = WORK.includes(s.stage) ? s.stage : 'identifikasi';
  const idx = WORK.indexOf(stage);
  const number = cases.findIndex((x) => x.id === id) + 1;

  const [feedback, setFeedback] = useState(null); // { variant, title, messages, formula }
  const [selResult, setSelResult] = useState(null); // 'ok' | 'review'
  const [orderResult, setOrderResult] = useState(null); // { matches, correct }
  const [choiceResult, setChoiceResult] = useState(null); // { fnOk, reasonOk }
  const [showGuide, setShowGuide] = useState(true);

  // Membuka kasus = mulai mengerjakan (status menjadi sedang_dikerjakan).
  useEffect(() => {
    if (s.status === 'belum_mulai') patchCase(id, {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearFeedback = () => {
    setFeedback(null);
    setSelResult(null);
    setOrderResult(null);
    setChoiceResult(null);
  };
  const goStage = (next) => {
    clearFeedback();
    patchCase(id, { stage: next });
    window.scrollTo(0, 0);
  };

  /* ---------- Perubahan input (membatalkan status "selesai" tahap bersangkutan) ---------- */
  const changeSelection = (next) => {
    patchCase(id, { selection: next, stageDone: { ...done, identifikasi: false } });
    clearFeedback();
  };
  const changeOrder = (next) => {
    patchCase(id, { order: next, stageDone: { ...done, penalaran: false } });
    clearFeedback();
  };
  const changeChoice = (part) => {
    patchCase(id, { choice: { ...s.choice, ...part }, stageDone: { ...done, fungsi: false } });
    clearFeedback();
  };

  /* ---------- Pemeriksaan ---------- */
  const checkSelection = () => {
    addAttempt(id);
    const r = evaluateSelection(c, s.selection);
    if (r.correct) {
      patchCase(id, { stageDone: { ...done, identifikasi: true } });
      setSelResult('ok');
      setFeedback({ variant: 'ok', messages: [r.text] });
    } else {
      recordMisconceptions(id, r.id ? [r.id] : [], 'identifikasi');
      setSelResult('review');
      setFeedback({ variant: 'review', messages: [r.text] });
    }
  };

  const checkOrder = () => {
    addAttempt(id);
    const r = evaluateOrder(c, s.order);
    setOrderResult(r);
    if (r.correct) {
      patchCase(id, { stageDone: { ...done, penalaran: true } });
      setFeedback({ variant: 'ok', messages: ['Urutan langkahmu sudah runtut. Baca alasan di setiap kartu untuk memahami mengapa urutannya begitu.'] });
    } else {
      recordMisconceptions(id, [r.misconception], 'penalaran');
      const n = r.matches.filter(Boolean).length;
      setFeedback({
        variant: 'review',
        messages: [`${n} dari ${r.matches.length} kartu sudah berada di posisi yang tepat. Kartu bertanda "!" perlu ditinjau. Tanyakan pada dirimu: apa yang harus diketahui lebih dulu sebelum langkah ini bisa dikerjakan?`],
      });
    }
  };

  const checkChoice = () => {
    addAttempt(id);
    const r = evaluateChoice(c, s.choice.fn, s.choice.reasonId);
    setChoiceResult(r);
    if (r.correct) {
      patchCase(id, { stageDone: { ...done, fungsi: true } });
      setFeedback({ variant: 'ok', messages: ['Pilihan fungsi dan alasanmu sudah tepat.', c.solution.summary], formula: c.solution.formula });
    } else {
      recordMisconceptions(id, r.misconceptions, 'fungsi');
      setFeedback({ variant: r.fnOk || r.reasonOk ? 'review' : 'error', messages: r.notes });
    }
  };

  const canCheck = stage === 'identifikasi' ? s.selection.length > 0 : stage === 'penalaran' ? true : !!(s.choice.fn && s.choice.reasonId);
  const check = { identifikasi: checkSelection, penalaran: checkOrder, fungsi: checkChoice }[stage];
  const last = idx === WORK.length - 1;
  const next = () => {
    if (!last) return goStage(WORK[idx + 1]);
    completeCase(id);
    navigate(`/kasus/${id}/refleksi`);
  };

  const narration = `${c.scenario} Pertanyaannya: ${c.question}`;
  const tableResult = stage === 'identifikasi' ? selResult : done.identifikasi ? 'ok' : null;

  return (
    <div className="page">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link to="/dashboard" className="btn btn-ghost btn-sm">← Daftar Kasus</Link>
        <ProgressBadge status={s.status} />
      </div>

      {/* Narasi kasus */}
      <section className="card" aria-labelledby="judul-kasus">
        <p className="eyebrow m-0">Kasus {number}</p>
        <h1 id="judul-kasus" className="mt-1 text-2xl">{c.title}</h1>
        <p className="prose-id mt-2">{c.scenario}</p>
        <p className="mt-2 font-semibold">{c.question}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SpeechControl text={narration} />
          <button type="button" className="btn btn-ghost btn-sm" aria-expanded={showGuide} aria-controls="petunjuk-awal" onClick={() => setShowGuide((v) => !v)}>
            {showGuide ? 'Sembunyikan petunjuk awal' : 'Tampilkan petunjuk awal'}
          </button>
        </div>
        {showGuide && (
          <div id="petunjuk-awal" className="mt-3 rounded border border-line bg-surface-muted p-3 text-sm text-ink-soft">
            <p className="m-0 font-semibold text-ink">Cara mengerjakan</p>
            <ol className="m-0 mt-1 list-decimal pl-5">
              <li>Baca kasus dan pertanyaannya.</li>
              <li>Klik data pada tabel yang kamu perlukan.</li>
              <li>Susun langkah berpikirmu sebelum melihat nama fungsi.</li>
              <li>Pilih fungsi beserta alasannya. Petunjuk boleh diminta kapan saja.</li>
            </ol>
          </div>
        )}
      </section>

      <ol className="stepper my-4" aria-label="Tahapan">
        {WORK.map((w, i) => (
          <li key={w} aria-current={w === stage ? 'step' : undefined} data-done={done[w] ? 'true' : undefined}>
            <span aria-hidden="true">{done[w] ? '✓' : i + 1}</span>
            {label(w)}
          </li>
        ))}
        <li><span aria-hidden="true">4</span>{label('refleksi')}</li>
      </ol>

      <div className="workspace-split">
        {/* Kiri: tabel data (sticky di desktop) */}
        <div className="workspace-table-pane">
          <section className="card" aria-label="Tabel data">
            <p className="m-0 mb-3 text-sm text-ink-soft">
              <span className="font-semibold text-ink">Pertanyaan:</span> {c.question}
            </p>
            <InteractiveTable table={c.table} selected={s.selection} onChange={changeSelection} result={tableResult} disabled={stage !== 'identifikasi'} />
          </section>
        </div>

        {/* Kanan: ruang penalaran & umpan balik */}
        <div className="workspace-reasoning-pane">
          <section className="card grid gap-3" aria-labelledby="judul-tahap">
            <h2 id="judul-tahap" className="text-lg">Langkah {idx + 1} · {label(stage)}</h2>

            {stage === 'identifikasi' && (
              <p className="m-0 text-ink-soft">
                Klik kolom atau rentang sel pada tabel yang datanya kamu perlukan untuk menjawab pertanyaan. Belum perlu memikirkan rumus.
              </p>
            )}

            {stage === 'penalaran' && (
              <>
                <p className="m-0 text-ink-soft">Susun kartu langkah berikut menjadi urutan berpikir yang benar, dari langkah pertama sampai terakhir.</p>
                <LogicCardSorter steps={c.logicSteps} order={s.order} onChange={changeOrder} result={orderResult} showWhy={!!orderResult?.correct} />
              </>
            )}

            {stage === 'fungsi' && (
              <>
                <fieldset className="m-0 grid gap-2 border-0 p-0">
                  <legend className="field-label">1. Fungsi yang paling tepat</legend>
                  <div className="choice-grid">
                    {FUNCTIONS.map((f) => {
                      const picked = s.choice.fn === f.id;
                      return (
                        <label key={f.id} className="choice" data-selected={picked ? 'true' : undefined}
                          data-state={choiceResult && picked ? (choiceResult.fnOk ? 'ok' : 'review') : undefined}>
                          <input type="radio" name="fungsi" value={f.id} checked={picked} onChange={() => changeChoice({ fn: f.id })} />
                          <span>
                            <strong className="font-mono">{f.id}</strong>
                            <span className="block text-sm text-ink-soft">{f.does}</span>
                            {choiceResult && picked && <span className="text-sm font-semibold">{choiceResult.fnOk ? '✓ Tepat' : '! Tinjau lagi'}</span>}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset className="m-0 grid gap-2 border-0 p-0">
                  <legend className="field-label">2. Alasan yang paling tepat</legend>
                  {c.reasons.map((r) => {
                    const picked = s.choice.reasonId === r.id;
                    return (
                      <label key={r.id} className="choice" data-selected={picked ? 'true' : undefined}
                        data-state={choiceResult && picked ? (choiceResult.reasonOk ? 'ok' : 'review') : undefined}>
                        <input type="radio" name="alasan" value={r.id} checked={picked} onChange={() => changeChoice({ reasonId: r.id })} />
                        <span>
                          {r.text}
                          {choiceResult && picked && <span className="block text-sm font-semibold">{choiceResult.reasonOk ? '✓ Tepat' : '! Tinjau lagi'}</span>}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              </>
            )}
          </section>

          {feedback && <FeedbackPanel variant={feedback.variant} title={feedback.title} messages={feedback.messages} formula={feedback.formula} />}

          <HintPanel hints={c.hints} level={s.hintLevel} canRequest={canRequestHint(id)} onRequest={() => requestHint(id)} />
        </div>
      </div>

      {/* Bilah status melayang (kaca tipis) */}
      <div className="status-bar mt-4" role="region" aria-label="Status dan aksi">
        <p className="m-0 text-sm text-ink-soft">
          Langkah {idx + 1} dari {WORK.length} · <strong className="text-ink">{label(stage)}</strong> · Petunjuk dipakai: {s.hintCount}
        </p>
        <div className="flex flex-wrap gap-2">
          {idx > 0 && <button type="button" className="btn btn-ghost btn-sm btn-glass" onClick={() => goStage(WORK[idx - 1])}>← Kembali</button>}
          <button type="button" className="btn btn-secondary btn-sm btn-glass" disabled={!canCheck} onClick={check}>
            {stage === 'identifikasi' ? 'Periksa Pilihan' : stage === 'penalaran' ? 'Periksa Urutan' : 'Periksa Jawaban'}
          </button>
          {done[stage] && (
            <button type="button" className="btn btn-primary btn-sm btn-glass" onClick={next}>
              {last ? 'Lihat Ringkasan & Refleksi' : `Lanjut: ${label(WORK[idx + 1])} →`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
