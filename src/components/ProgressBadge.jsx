import { PROGRESS } from '../data/cases';

const ICON = { belum_mulai: '○', sedang_dikerjakan: '◐', selesai: '✓' };

export default function ProgressBadge({ status = 'belum_mulai' }) {
  return (
    <span className={`badge badge-${status}`}>
      <span aria-hidden="true">{ICON[status]}</span>
      {PROGRESS[status]}
    </span>
  );
}
