import { Link } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { cases, STAGES } from '../data/cases';
import ProgressBadge from '../components/ProgressBadge';

export default function DashboardPage() {
  const { profile, summary, getCaseState } = useSession();
  const pct = Math.round((summary.selesai / summary.total) * 100);

  return (
    <div className="page">
      <p className="eyebrow">Daftar Studi Kasus</p>
      <h1 className="mt-1 text-3xl">Halo, {profile.nama}</h1>
      <p className="prose-id mt-2">Pilih kasus mana saja yang ingin kamu kerjakan lebih dulu. Urutannya bebas, dan progresmu tersimpan otomatis.</p>

      <section className="card mt-5" aria-label="Ringkasan sesi">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="m-0 text-2xl font-semibold">{summary.selesai} dari {summary.total} kasus selesai</p>
            <p className="m-0 text-sm text-ink-soft">
              {summary.sedang_dikerjakan} sedang dikerjakan · {summary.belum_mulai} belum mulai · petunjuk dipakai {summary.hints} kali
            </p>
          </div>
          <p className="m-0 text-sm text-ink-soft">NIS {profile.nis}</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-sm bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Kemajuan keseluruhan">
          <div className="h-full bg-ok" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <ul className="mt-5 grid list-none gap-4 p-0 md:grid-cols-2" aria-label="Daftar kasus">
        {cases.map((c, i) => {
          const s = getCaseState(c.id);
          const stageLabel = STAGES.find((x) => x.id === s.stage)?.label;
          const done = s.status === 'selesai';
          return (
            <li key={c.id} className="card card-interactive flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <p className="eyebrow m-0">Kasus {i + 1}</p>
                <ProgressBadge status={s.status} />
              </div>
              <h2 className="text-lg">{c.title}</h2>
              <p className="m-0 text-ink-soft">{c.question}</p>
              {s.status === 'sedang_dikerjakan' && <p className="m-0 text-sm text-ink-faint">Langkah terakhir: {stageLabel}</p>}
              {done && <p className="m-0 text-sm text-ok-ink">Fungsi yang dipakai: <code className="font-mono">{c.fn}</code></p>}
              <div className="mt-auto flex flex-wrap gap-2">
                {done ? (
                  <Link to={`/kasus/${c.id}/refleksi`} className="btn btn-secondary btn-sm">Buka Ringkasan & Catatan</Link>
                ) : (
                  <Link to={`/kasus/${c.id}`} className="btn btn-primary btn-sm">
                    {s.status === 'belum_mulai' ? 'Mulai Kasus' : 'Lanjutkan Kasus'}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
