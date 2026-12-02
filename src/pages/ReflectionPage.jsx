import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { cases, NOTE_PROMPT, SEPARATOR_NOTE, getCase, getMisconceptionLabel, getReflectionPrompts } from '../data/cases';
import FeedbackPanel from '../components/FeedbackPanel';
import SpeechControl from '../components/SpeechControl';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export default function ReflectionPage() {
  const { caseId } = useParams();
  const { getCaseState } = useSession();
  const c = getCase(caseId);
  if (!c) return <Navigate to="/dashboard" replace />;
  if (getCaseState(caseId).status !== 'selesai') return <Navigate to={`/kasus/${caseId}`} replace />;
  return <Reflection key={caseId} c={c} />;
}

function Reflection({ c }) {
  const { profile, getCaseState, setNote } = useSession();
  const s = getCaseState(c.id);
  const [copyState, setCopyState] = useState('idle'); // idle | ok | error
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const number = cases.findIndex((x) => x.id === c.id) + 1;
  const t = c.selection.target;
  const range = t.startRow === t.endRow ? `${t.col}${t.startRow}` : `${t.col}${t.startRow}:${t.col}${t.endRow}`;
  const reason = c.reasons.find((r) => r.concept === c.fn);
  const prompts = getReflectionPrompts(c, s.misconceptions.map((m) => m.id));
  const slipped = [...new Set(s.misconceptions.map((m) => m.id))].map(getMisconceptionLabel);
  const nextCase = cases.find((x) => x.id !== c.id && getCaseState(x.id).status !== 'selesai');

  const buildCopy = () =>
    [
      'CATATAN PRAKTIKUM EXCEL',
      '=======================',
      `Nama  : ${profile.nama}`,
      `NIS   : ${profile.nis}`,
      `Kasus : Kasus ${number} - ${c.title}`,
      `Waktu : ${new Date().toLocaleString('id-ID')}`,
      '',
      'RANGKUMAN',
      `Data yang dipakai : ${range}`,
      `Fungsi            : ${c.fn}`,
      `Rumus             : ${c.solution.formula}`,
      `Hasil             : ${c.solution.resultText}`,
      c.solution.summary,
      '',
      'LANGKAH LOGIKA',
      ...c.logicSteps.map((st, i) => `${i + 1}. ${st.text}`),
      '',
      'CATATAN PRAKTIKUM SAYA',
      s.note.trim() || '(belum ada catatan)',
    ].join('\n');

  const copy = async () => {
    const ok = await copyText(buildCopy());
    setCopyState(ok ? 'ok' : 'error');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState('idle'), 3500);
  };

  return (
    <div className="page">
      <Link to="/dashboard" className="btn btn-ghost btn-sm">← Daftar Kasus</Link>
      <p className="eyebrow mt-4">Ringkasan Kasus {number}</p>
      <h1 className="mt-1 text-3xl">{c.title}</h1>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {/* Rangkuman logika & rumus */}
        <section className="card grid content-start gap-3" aria-labelledby="judul-rangkuman">
          <h2 id="judul-rangkuman" className="text-xl">Rangkuman logikamu</h2>
          <ol className="m-0 list-decimal pl-5">
            {c.logicSteps.map((st) => (
              <li key={st.id}>{st.text}</li>
            ))}
          </ol>
          <p className="m-0">
            Data yang dipakai: <strong>{range}</strong>. Fungsi: <code className="font-mono font-semibold">{c.fn}</code>. Alasan: {reason?.text}
          </p>
          <FeedbackPanel variant="ok" title="Transfer ke Excel" messages={[c.solution.summary]} formula={c.solution.formula}>
            <p className="mb-0 mt-2 text-sm">Hasil: <strong>{c.solution.resultText}</strong></p>
          </FeedbackPanel>
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Bagian-bagian rumus</caption>
            <thead>
              <tr className="border-b border-line-strong text-ink-soft">
                <th className="py-1 pr-3 font-semibold">Bagian rumus</th>
                <th className="py-1 font-semibold">Artinya</th>
              </tr>
            </thead>
            <tbody>
              {c.solution.breakdown.map(([part, meaning]) => (
                <tr key={part} className="border-b border-line">
                  <td className="py-1 pr-3"><code className="font-mono">{part}</code></td>
                  <td className="py-1">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="field-help m-0">{SEPARATOR_NOTE}</p>
          <SpeechControl text={`${c.solution.summary} Rumusnya ${c.solution.formula}`} label="Dengarkan Ringkasan" />
        </section>

        {/* Refleksi adaptif */}
        <section className="card grid content-start gap-3" aria-labelledby="judul-refleksi">
          <h2 id="judul-refleksi" className="text-xl">{slipped.length ? 'Refleksi dari prosesmu' : 'Tantangan variasi'}</h2>
          {slipped.length > 0 && (
            <div>
              <p className="m-0 text-sm font-semibold text-ink-soft">Bagian yang sempat perlu ditinjau</p>
              <ul className="m-0 mt-1 list-disc pl-5 text-sm text-ink-soft">
                {slipped.map((l) => <li key={l}>{l}</li>)}
              </ul>
            </div>
          )}
          <ol className="m-0 grid list-none gap-2 p-0">
            {prompts.map((p, i) => (
              <li key={i} className="rounded border border-line bg-surface-muted p-3">
                <span className="font-semibold text-primary-hover">Renungkan {i + 1}. </span>{p}
              </li>
            ))}
          </ol>
          <p className="field-help m-0">Pikirkan jawabannya, lalu tuliskan hal penting yang ingin kamu ingat pada catatan praktikum di bawah.</p>
          <p className="m-0 text-sm text-ink-soft">Petunjuk dipakai pada kasus ini: {s.hintCount} kali.</p>
        </section>
      </div>

      {/* Catatan praktikum */}
      <section className="card mt-4 grid gap-3" aria-labelledby="judul-catatan">
        <h2 id="judul-catatan" className="text-xl">Catatan praktikum</h2>
        <div>
          <label htmlFor="catatan" className="field-label">Rencana langkah yang akan kuketik di Excel</label>
          <textarea id="catatan" className="field" value={s.note} onChange={(e) => setNote(c.id, e.target.value)} aria-describedby="bantuan-catatan" />
          <p id="bantuan-catatan" className="field-help">{NOTE_PROMPT} Catatan tersimpan otomatis di perangkat ini saat kamu mengetik.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary" onClick={copy}>Salin Catatan</button>
          <span role="status" aria-live="polite" className="text-sm">
            {copyState === 'ok' && <span className="text-ok-ink">✓ Catatan tersalin. Tempel di buku catatan atau dokumen praktikum.</span>}
            {copyState === 'error' && <span className="text-err-ink">! Gagal menyalin otomatis. Blok teks catatan lalu salin secara manual.</span>}
          </span>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/dashboard" className="btn btn-secondary">Kembali ke Daftar Kasus</Link>
        {nextCase && <Link to={`/kasus/${nextCase.id}`} className="btn btn-primary">Kasus berikutnya: {nextCase.title}</Link>}
      </div>
    </div>
  );
}
