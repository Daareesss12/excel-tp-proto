import useSpeech from '../hooks/useSpeech';

const STATUS_TEXT = { idle: '', speaking: 'Sedang membacakan.', paused: 'Pembacaan dijeda.' };

export default function SpeechControl({ text, label = 'Dengarkan Instruksi' }) {
  const { supported, status, hasVoice, speak, pause, resume, stop } = useSpeech();

  if (!supported) {
    return <p className="field-help m-0">Pembaca suara tidak tersedia di peramban ini. Kamu tetap bisa membaca teksnya.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Kontrol audio">
      {status === 'idle' && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => speak(text)}>
          <span aria-hidden="true">▶</span> {label}
        </button>
      )}
      {status === 'speaking' && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={pause}>
          <span aria-hidden="true">❚❚</span> Jeda
        </button>
      )}
      {status === 'paused' && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={resume}>
          <span aria-hidden="true">▶</span> Lanjutkan
        </button>
      )}
      {status !== 'idle' && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={stop}>
          <span aria-hidden="true">■</span> Hentikan
        </button>
      )}
      <span className="sr-only" aria-live="polite">{STATUS_TEXT[status]}</span>
      {!hasVoice && (
        <span className="field-help">Suara bahasa Indonesia belum terpasang di perangkat ini, sehingga suaranya mungkin terdengar berbeda.</span>
      )}
    </div>
  );
}
