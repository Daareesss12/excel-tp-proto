import SpeechControl from './SpeechControl';

const META = {
  ok: { icon: '✓', label: 'Benar' },
  review: { icon: '!', label: 'Perlu ditinjau' },
  error: { icon: '✕', label: 'Belum tepat' },
  hint: { icon: '?', label: 'Petunjuk' },
};

/** Umpan balik konseptual. Warna selalu dipasangkan dengan ikon dan label teks. */
export default function FeedbackPanel({ variant = 'review', title, messages = [], formula, children }) {
  const meta = META[variant] ?? META.review;
  const list = (Array.isArray(messages) ? messages : [messages]).filter(Boolean);
  return (
    <div className={`feedback feedback-${variant}`} role="status" aria-live="polite">
      <span className="feedback-icon" aria-hidden="true">{meta.icon}</span>
      <div className="min-w-0">
        <p className="feedback-title m-0">
          {meta.label}
          {title ? `: ${title}` : ''}
        </p>
        {list.map((m, i) => (
          <p key={i} className="feedback-body mt-1">{m}</p>
        ))}
        {formula && (
          <p className="mb-0 mt-2">
            <code className="formula">{formula}</code>
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

/** Tangga petunjuk 3 tingkat. level = jumlah petunjuk yang sudah dibuka. */
export function HintPanel({ hints, level, canRequest, onRequest, maxLevel = 3 }) {
  const done = level >= maxLevel;
  return (
    <section className="grid gap-2" aria-label="Petunjuk bertahap">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink-soft">Petunjuk</span>
          <span className="hint-level" role="img" aria-label={`Level ${level} dari ${maxLevel}`}>
            {Array.from({ length: maxLevel }, (_, i) => (
              <span key={i} data-on={i < level ? 'true' : 'false'} />
            ))}
          </span>
        </div>
        <button type="button" className="btn btn-secondary btn-sm btn-glass" onClick={onRequest} disabled={done || !canRequest}>
          {done ? 'Semua petunjuk terbuka' : `Minta Petunjuk (Level ${level + 1})`}
        </button>
      </div>
      {!done && !canRequest && (
        <p className="field-help m-0">Petunjuk Level {level + 1} berisi contoh rumus. Coba jawab sekali dulu, lalu petunjuk ini akan terbuka.</p>
      )}
      {hints.slice(0, level).map((h, i) => (
        <FeedbackPanel key={i} variant="hint" title={`Level ${i + 1}`} messages={h}>
          {i === level - 1 && (
            <div className="mt-2">
              <SpeechControl text={h} label="Dengarkan Petunjuk" />
            </div>
          )}
        </FeedbackPanel>
      ))}
    </section>
  );
}
