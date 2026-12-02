import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';

function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" aria-describedby="dlg-body">
        <h2 id="dlg-title" className="text-lg">{title}</h2>
        <p id="dlg-body" className="mt-2 text-ink-soft">{children}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button ref={cancelRef} type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Batal</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { profile, resetSession, storageOk } = useSession();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  const doReset = () => {
    resetSession();
    setConfirming(false);
    navigate('/');
  };
  const linkClass = ({ isActive }) => 'btn btn-ghost btn-sm' + (isActive ? ' !bg-primary-soft !text-primary-hover' : '');

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Navigasi utama">
        <Link to={profile ? '/dashboard' : '/'} className="font-display text-lg font-semibold text-primary-hover no-underline">
          Pemanasan Excel
        </Link>
        {profile && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <NavLink to="/dashboard" className={linkClass}>Daftar Kasus</NavLink>
            <span className="hidden text-sm text-ink-soft sm:inline">
              {profile.nama} · NIS {profile.nis}
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirming(true)}>
              Ganti Siswa / Reset Sesi
            </button>
          </div>
        )}
      </nav>
      {!storageOk && (
        <p className="m-0 bg-warn-bg px-4 py-1 text-center text-sm text-warn-ink" role="status">
          Penyimpanan peramban tidak tersedia. Progres tidak akan tersimpan jika halaman ditutup.
        </p>
      )}
      {confirming && (
        <ConfirmDialog title="Ganti siswa dan reset sesi?" confirmLabel="Ya, reset sesi" onConfirm={doReset} onCancel={() => setConfirming(false)}>
          Semua progres, riwayat petunjuk, dan catatan praktikum di perangkat ini akan dihapus. Tindakan ini tidak dapat dibatalkan.
        </ConfirmDialog>
      )}
    </header>
  );
}
