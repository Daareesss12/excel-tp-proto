import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { STAGES } from '../data/cases';

export default function HomePage() {
  const { profile, startSession } = useSession();
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (nama.trim().length < 2) err.nama = 'Tulis namamu (minimal 2 huruf).';
    if (!/^[A-Za-z0-9./-]{3,20}$/.test(nis.trim())) err.nis = 'Nomor induk terdiri dari 3 sampai 20 karakter (angka atau huruf).';
    setErrors(err);
    if (Object.keys(err).length) return;
    startSession(nama, nis);
    navigate('/dashboard');
  };

  return (
    <div className="page">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section>
          <p className="eyebrow">Koding dan Kecerdasan Artifisial · Kelas IX · Fase D</p>
          <h1 className="mt-2 text-3xl sm:text-4xl">Pemanasan Penalaran Data Sebelum Praktikum Excel</h1>
          <p className="prose-id mt-4">
            Sebelum mengetik rumus, latih dulu cara berpikirnya. Kamu akan mengerjakan lima studi kasus kecil. Fokusnya bukan menghafal rumus,
            melainkan menentukan data apa yang dibutuhkan, menyusun langkah, lalu memilih fungsi beserta alasannya.
          </p>
          <ol className="stepper mt-5" aria-label="Alur setiap studi kasus">
            {STAGES.map((s, i) => (
              <li key={s.id}>
                <span aria-hidden="true" className="font-semibold">{i + 1}</span>
                {s.label}
              </li>
            ))}
          </ol>
          <p className="field-help mt-4">
            Tidak perlu akun. Progres dan catatanmu hanya tersimpan di peramban perangkat ini dan tidak dikirim ke mana pun.
          </p>
        </section>

        <section className="card" aria-labelledby="judul-masuk">
          {profile ? (
            <div className="grid gap-3">
              <h2 id="judul-masuk" className="text-xl">Sesi tersimpan</h2>
              <p className="m-0">
                <strong>{profile.nama}</strong> · NIS {profile.nis}
              </p>
              <Link to="/dashboard" className="btn btn-primary">Lanjutkan Belajar</Link>
              <p className="field-help m-0">Untuk siswa lain, gunakan tombol Ganti Siswa / Reset Sesi di bagian atas halaman.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4">
              <h2 id="judul-masuk" className="text-xl">Mulai sesi</h2>
              <div>
                <label htmlFor="nama" className="field-label">Nama</label>
                <input id="nama" className="field" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name"
                  aria-invalid={!!errors.nama} aria-describedby={errors.nama ? 'err-nama' : undefined} />
                {errors.nama && <p id="err-nama" className="mb-0 mt-1 text-sm text-err-ink">! {errors.nama}</p>}
              </div>
              <div>
                <label htmlFor="nis" className="field-label">Nomor Induk (NIS)</label>
                <input id="nis" className="field" value={nis} onChange={(e) => setNis(e.target.value)} inputMode="numeric" autoComplete="off"
                  aria-invalid={!!errors.nis} aria-describedby={errors.nis ? 'err-nis' : undefined} />
                {errors.nis && <p id="err-nis" className="mb-0 mt-1 text-sm text-err-ink">! {errors.nis}</p>}
              </div>
              <button type="submit" className="btn btn-primary">Masuk ke Daftar Kasus</button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
