/**
 * cases.js — data 5 studi kasus + mesin aturan (rule-based) sederhana.
 *
 * Skema kasus:
 *  table.rows[0] = baris 1 (judul kolom); nomor baris = indeks + 1. Sel kosong = null.
 *  table.types   : 'teks' | 'angka' | 'nomor' | 'kosong' (per kolom A, B, C, ...).
 *  selection     : target jawaban + umpan balik penimpa untuk Tahap 1 (lihat evaluateSelection).
 *  logicSteps    : urutan BENAR; initialOrder = urutan awal tetap (agar tidak berubah saat refresh).
 *  reasons       : alasan konseptual; reasons[].concept = fungsi/konsep yang diwakili alasan itu.
 *  wrongFunctions: umpan balik khusus untuk pilihan fungsi yang salah (selain pesan umum).
 *  hints         : petunjuk 3 tingkat; tingkat 3 memuat sintaks Excel (pemisah ;).
 *  reflection    : bahan refleksi adaptif (clean = tanpa kesalahan, byMisconception = per jenis kesalahan).
 */

export const FUNCTIONS = [
  { id: 'SUM', does: 'menjumlahkan semua angka dalam rentang' },
  { id: 'MIN', does: 'mencari angka terkecil dalam rentang' },
  { id: 'MAX', does: 'mencari angka terbesar dalam rentang' },
  { id: 'COUNT', does: 'menghitung banyaknya sel yang berisi angka' },
  { id: 'IF', does: 'memilih satu dari dua hasil berdasarkan sebuah syarat' },
];

export const STAGES = [
  { id: 'identifikasi', label: 'Identifikasi Data' },
  { id: 'penalaran', label: 'Ruang Penalaran' },
  { id: 'fungsi', label: 'Pilih Fungsi' },
  { id: 'refleksi', label: 'Ringkasan & Refleksi' },
];

export const PROGRESS = {
  belum_mulai: 'Belum mulai',
  sedang_dikerjakan: 'Sedang dikerjakan',
  selesai: 'Selesai',
};

export const HINT_CONFIG = { maxLevel: 3, level3RequiresAttempt: true };

export const SEPARATOR_NOTE =
  'Pada Excel dengan pengaturan wilayah Indonesia, pemisah argumen rumus adalah titik koma (;), bukan koma.';

export const NOTE_PROMPT =
  'Tulis rencanamu untuk praktikum: sel mana yang kamu klik untuk hasil, rumus apa yang kamu ketik, dan bagaimana kamu memeriksa hasilnya.';

export const SELECTION_FALLBACK = {
  correct: 'Tepat. Kamu memilih data yang relevan dengan pertanyaan.',
  empty: 'Belum ada sel yang dipilih. Klik judul kolom (A, B, C, ...) atau seret beberapa sel pada tabel.',
  textColumn: { id: 'pilih_kolom_teks', text: 'Kolom yang kamu pilih berisi teks, bukan angka yang bisa diolah. Cari kolom yang isinya angka dan sesuai dengan pertanyaan.' },
  nomorColumn: { id: 'pilih_nomor_urut', text: 'Kolom ini hanya nomor urut, bukan data yang ditanyakan. Baca lagi pertanyaan, lalu cari kolom yang memuat informasinya.' },
  otherColumn: { id: 'pilih_kolom_lain', text: 'Kolom ini bukan tempat data yang ditanyakan. Baca ulang pertanyaan, lalu tentukan informasi apa yang sebenarnya dibutuhkan.' },
  header: { id: 'ikut_baris_judul', text: 'Pilihanmu ikut memuat baris 1, yaitu judul kolom. Judul berupa teks dan bukan data. Mulailah dari baris data pertama.' },
  mixedColumns: { id: 'rentang_banyak_kolom', text: 'Kamu memilih lebih dari satu kolom. Untuk pertanyaan ini cukup satu kolom yang paling relevan.' },
  extraRows: { id: 'rentang_melebihi', text: 'Pilihanmu mencakup lebih banyak sel daripada yang dibutuhkan. Pastikan rentang berhenti di data terakhir yang relevan.' },
  partial: { id: 'rentang_kurang', text: 'Kolomnya sudah tepat, tetapi baris yang kamu pilih belum mencakup semua data. Periksa baris paling atas dan paling bawah.' },
};

export const MISCONCEPTION_LABELS = {
  pilih_kolom_teks: 'Memilih kolom teks untuk data angka',
  pilih_nomor_urut: 'Memilih kolom nomor urut',
  pilih_kolom_lain: 'Memilih kolom yang bukan data yang ditanyakan',
  ikut_baris_judul: 'Rentang ikut memuat judul kolom',
  rentang_kurang: 'Rentang belum mencakup semua baris data',
  rentang_melebihi: 'Rentang melebihi data yang dibutuhkan',
  rentang_banyak_kolom: 'Memilih lebih dari satu kolom',
  pilih_jumlah_bukan_uang: 'Memilih jumlah barang, bukan nilai uang',
  pilih_nama_bukan_catatan: 'Memilih daftar nama, bukan catatan jumlah buku',
  pilih_kolom_hasil: 'Memilih kolom hasil, bukan data yang diperiksa',
  urutan_langkah_salah: 'Urutan langkah logika belum tepat',
  alasan_count_teks: 'Mengira COUNT juga menghitung sel berisi teks',
  alasan_if_terbalik: 'Hasil IF tertukar antara kondisi benar dan salah',
};

export const GENERIC_REFLECTION = {
  tertukar: 'Kamu sempat memilih {pilih}, padahal kasus ini membutuhkan {benar}. Jelaskan dengan kata-katamu: apa perbedaan hasil {pilih} dan {benar} pada data di tabel?',
  alasan: 'Alasan yang sempat kamu pilih cocok untuk fungsi lain. Tuliskan alasan yang tepat untuk kasus ini dalam satu kalimat.',
  selection: 'Kamu sempat memilih data yang kurang tepat. Bagaimana caramu memastikan kolom dan baris yang dipilih sesuai pertanyaan?',
  urutan: 'Urutan langkahmu sempat tertukar. Mengapa tujuan dan data perlu ditentukan sebelum memilih operasi?',
};

export const cases = [
  /* ===================== KASUS 1 — SUM ===================== */
  {
    id: 'kasus-1',
    fn: 'SUM',
    title: 'Rekap Pemasukan Koperasi Sekolah',
    goal: 'total keseluruhan dari banyak nilai uang',
    scenario:
      'Koperasi sekolah mencatat penjualan jajanan dan alat tulis selama enam hari sekolah. Bu Rina, pembina koperasi, ingin melaporkan berapa rupiah uang yang masuk minggu ini.',
    question: 'Berapa total pemasukan koperasi selama satu minggu?',
    table: {
      columns: ['A', 'B', 'C', 'D'],
      types: ['teks', 'teks', 'angka', 'angka'],
      formats: [null, null, null, 'rupiah'],
      rows: [
        ['Hari', 'Barang Terjual', 'Jumlah (pcs)', 'Total Harga (Rp)'],
        ['Senin', 'Buku Tulis', 12, 48000],
        ['Selasa', 'Pensil', 25, 37500],
        ['Rabu', 'Roti Cokelat', 30, 90000],
        ['Kamis', 'Air Mineral', 40, 80000],
        ['Jumat', 'Penghapus', 18, 27000],
        ['Sabtu', 'Bolpoin', 22, 44000],
      ],
    },
    selection: {
      target: { col: 'D', startRow: 2, endRow: 7 },
      feedback: {
        correct: 'Tepat. Kolom D menyimpan nilai uang setiap penjualan, dan seluruh barisnya (D2 sampai D7) sudah kamu pilih.',
        wrongColumns: {
          C: { id: 'pilih_jumlah_bukan_uang', text: 'Kolom C berisi banyaknya barang yang terjual (satuan buah), bukan uang yang masuk. Pertanyaannya tentang rupiah. Kolom mana yang menyimpan nilai uangnya?' },
        },
      },
    },
    logicSteps: [
      { id: 's1', text: 'Tentukan tujuan: mencari jumlah uang yang masuk selama seminggu.', why: 'Tujuan yang jelas menentukan data dan operasi yang dipilih.' },
      { id: 's2', text: 'Temukan kolom yang menyimpan nilai uang tiap penjualan.', why: 'Operasi hanya bermakna jika dilakukan pada data yang relevan.' },
      { id: 's3', text: 'Tambahkan semua nilai uang dari baris pertama sampai terakhir.', why: 'Seluruh nilai digabung menjadi satu jumlah keseluruhan.' },
      { id: 's4', text: 'Periksa hasil: apakah angkanya masuk akal untuk penjualan seminggu?', why: 'Hasil perlu dievaluasi sebelum dipakai.' },
    ],
    initialOrder: ['s3', 's1', 's4', 's2'],
    reasons: [
      { id: 'a', text: 'Saya perlu mengetahui hari dengan pemasukan paling besar.', concept: 'MAX' },
      { id: 'b', text: 'Saya perlu menggabungkan semua nilai uang menjadi satu jumlah keseluruhan.', concept: 'SUM' },
      { id: 'c', text: 'Saya perlu menghitung ada berapa catatan penjualan.', concept: 'COUNT' },
      { id: 'd', text: 'Saya perlu menentukan apakah pemasukan mencapai target tertentu.', concept: 'IF' },
    ],
    wrongFunctions: {
      COUNT: 'COUNT hanya menghitung banyaknya sel berisi angka, yaitu ada berapa catatan penjualan. Pertanyaannya meminta total rupiah, sehingga isi setiap sel harus ikut ditambahkan.',
      MAX: 'MAX hanya mengambil satu nilai terbesar, yaitu hari dengan pemasukan tertinggi. Pemasukan seminggu mencakup semua hari, bukan hanya hari terbaik.',
    },
    hints: [
      'Baca ulang pertanyaannya. Apa yang ingin diketahui Bu Rina: banyaknya barang atau jumlah uang? Kolom mana yang menyimpan jawabannya?',
      'Pertanyaan meminta total keseluruhan. Operasi yang dibutuhkan adalah menggabungkan banyak angka uang menjadi satu angka dengan cara menambahkan semuanya.',
      'Strategi: pilih kolom Total Harga (D2 sampai D7), lalu jumlahkan semuanya. Di Excel: =SUM(D2:D7). Jika ada dua rentang, pisahkan dengan titik koma, misalnya =SUM(D2:D4;D5:D7).',
    ],
    solution: {
      formula: '=SUM(D2:D7)',
      result: 326500,
      resultText: 'Rp326.500',
      breakdown: [['SUM', 'fungsi penjumlah'], ['D2:D7', 'rentang kolom Total Harga']],
      summary: 'Seluruh nilai pada kolom Total Harga (D2 sampai D7) digabung menjadi satu total pemasukan: Rp326.500.',
    },
    reflection: {
      clean: [
        'Jika koperasi ingin tahu total barang yang terjual (pcs), kolom dan rentang mana yang kamu pilih? Apakah fungsinya tetap sama?',
        'Sebutkan satu data lain di sekolah yang perlu dijumlahkan, misalnya uang kas kelas. Bagaimana tabelnya akan disusun?',
      ],
      byMisconception: {
        tertukar_sum_count: 'Kamu sempat memilih COUNT. Jika ada 6 hari penjualan, apakah hasil COUNT sama dengan total pemasukan? Jelaskan beda "banyaknya data" dan "jumlah nilai".',
        tertukar_sum_max: 'Kamu sempat memilih MAX. Mengapa pemasukan satu minggu tidak cukup diwakili oleh hari dengan penjualan tertinggi?',
        pilih_jumlah_bukan_uang: 'Kolom Jumlah (pcs) dan Total Harga sama-sama angka. Bagaimana kamu menentukan mana yang menjawab pertanyaan tentang uang?',
      },
    },
  },

  /* ===================== KASUS 2 — MIN ===================== */
  {
    id: 'kasus-2',
    fn: 'MIN',
    title: 'Monitoring Stok Koperasi Sekolah',
    goal: 'satu angka terkecil dari sekumpulan angka',
    scenario:
      'Pengurus koperasi mencatat stok delapan barang yang dijual. Barang yang hampir habis harus segera dibeli lagi sebelum hari Senin.',
    question: 'Berapa jumlah stok paling sedikit di antara semua barang?',
    table: {
      columns: ['A', 'B', 'C', 'D'],
      types: ['nomor', 'teks', 'angka', 'teks'],
      formats: [null, null, null, null],
      rows: [
        ['No', 'Nama Barang', 'Stok', 'Satuan'],
        [1, 'Buku Tulis', 45, 'buku'],
        [2, 'Pensil', 60, 'batang'],
        [3, 'Penghapus', 12, 'buah'],
        [4, 'Bolpoin', 28, 'batang'],
        [5, 'Penggaris', 9, 'buah'],
        [6, 'Roti Cokelat', 15, 'bungkus'],
        [7, 'Air Mineral', 33, 'botol'],
        [8, 'Spidol', 7, 'buah'],
      ],
    },
    selection: {
      target: { col: 'C', startRow: 2, endRow: 9 },
      feedback: {
        correct: 'Tepat. Kolom C berisi stok setiap barang, dan semua barisnya (C2 sampai C9) sudah kamu pilih.',
      },
    },
    logicSteps: [
      { id: 's1', text: 'Tentukan tujuan: menemukan jumlah stok yang paling sedikit.', why: 'Tujuan menentukan arah pencarian: terkecil, bukan terbesar.' },
      { id: 's2', text: 'Temukan kolom yang menyimpan jumlah stok.', why: 'Pencarian dilakukan pada kolom angka yang relevan.' },
      { id: 's3', text: 'Bandingkan semua angka stok, lalu ambil yang paling kecil.', why: 'Seluruh nilai dibandingkan agar tidak ada yang terlewat.' },
      { id: 's4', text: 'Cocokkan angka itu dengan nama barangnya di baris yang sama.', why: 'Angka baru berguna jika dihubungkan dengan barang yang harus dibeli.' },
    ],
    initialOrder: ['s4', 's2', 's1', 's3'],
    reasons: [
      { id: 'a', text: 'Saya perlu menjumlahkan stok semua barang.', concept: 'SUM' },
      { id: 'b', text: 'Saya perlu mencari stok terbanyak agar tahu barang yang paling aman.', concept: 'MAX' },
      { id: 'c', text: 'Saya perlu menemukan angka stok yang paling kecil dari seluruh daftar.', concept: 'MIN' },
      { id: 'd', text: 'Saya perlu menghitung ada berapa jenis barang di daftar.', concept: 'COUNT' },
    ],
    wrongFunctions: {
      MAX: 'MAX mencari stok terbanyak, yaitu barang yang paling aman. Pengurus justru mencari barang yang hampir habis.',
      SUM: 'SUM menghasilkan jumlah seluruh stok. Angka itu tidak menunjukkan barang mana yang menipis.',
    },
    hints: [
      'Pengurus ingin tahu barang mana yang harus segera dibeli. Barang seperti apa yang paling perlu dibeli: yang stoknya banyak atau sedikit?',
      'Kamu perlu membandingkan seluruh angka pada kolom stok dan mengambil salah satu ujungnya, bukan menjumlahkan atau menghitung.',
      'Strategi: pilih C2 sampai C9, lalu ambil angka terkecilnya. Di Excel: =MIN(C2:C9). Hasilnya cocokkan dengan nama barang di baris yang sama. Untuk dua rentang: =MIN(C2:C5;C6:C9).',
    ],
    solution: {
      formula: '=MIN(C2:C9)',
      result: 7,
      resultText: '7 (Spidol)',
      breakdown: [['MIN', 'fungsi pencari nilai terkecil'], ['C2:C9', 'rentang kolom Stok']],
      summary: 'Dari seluruh angka pada kolom Stok (C2 sampai C9), nilai terkecil adalah 7, yaitu stok Spidol. Barang itu paling perlu dibeli.',
    },
    reflection: {
      clean: [
        'Jika pengurus ingin tahu barang dengan stok terbanyak, bagian mana pada langkah logikamu yang berubah?',
        'Setelah mengetahui stok terkecil, bagaimana kamu menemukan nama barangnya di tabel?',
      ],
      byMisconception: {
        tertukar_min_max: 'Kamu sempat memilih MAX. Kapan stok terbanyak menjadi informasi penting, dan kapan stok tersedikit lebih penting?',
        tertukar_min_sum: 'Kamu sempat memilih SUM. Informasi apa yang hilang jika pengurus hanya mengetahui jumlah seluruh stok?',
      },
    },
  },

  /* ===================== KASUS 3 — MAX ===================== */
  {
    id: 'kasus-3',
    fn: 'MAX',
    title: 'Rekap Nilai Praktikum Informatika',
    goal: 'satu angka terbesar dari sekumpulan angka',
    scenario:
      'Kelas IX mengerjakan proyek pengolahan data pada mata pelajaran Informatika. Pak Dimas ingin memberi penghargaan kepada siswa dengan nilai proyek terbaik.',
    question: 'Berapa nilai proyek tertinggi di kelas ini?',
    table: {
      columns: ['A', 'B', 'C'],
      types: ['nomor', 'teks', 'angka'],
      formats: [null, null, null],
      rows: [
        ['No', 'Nama Siswa', 'Nilai Proyek'],
        [1, 'Adi', 78],
        [2, 'Bunga', 85],
        [3, 'Candra', 92],
        [4, 'Dewi', 67],
        [5, 'Eko', 88],
        [6, 'Fajar', 95],
        [7, 'Gita', 73],
        [8, 'Hana', 90],
      ],
    },
    selection: {
      target: { col: 'C', startRow: 2, endRow: 9 },
      feedback: {
        correct: 'Tepat. Kolom C berisi nilai proyek semua siswa, dari C2 sampai C9.',
      },
    },
    logicSteps: [
      { id: 's1', text: 'Tentukan tujuan: menemukan nilai proyek yang paling tinggi.', why: 'Tujuan menentukan arah pencarian: terbesar, bukan terkecil.' },
      { id: 's2', text: 'Temukan kolom yang menyimpan nilai proyek.', why: 'Pencarian dilakukan pada kolom angka yang relevan.' },
      { id: 's3', text: 'Bandingkan semua nilai, lalu ambil yang paling besar.', why: 'Seluruh nilai dibandingkan agar tidak ada yang terlewat.' },
      { id: 's4', text: 'Periksa hasil: nilai itu harus ada di daftar dan tidak melebihi 100.', why: 'Hasil dicek dengan data asli untuk menangkap kesalahan.' },
    ],
    initialOrder: ['s2', 's4', 's1', 's3'],
    reasons: [
      { id: 'a', text: 'Saya perlu menemukan angka paling besar dari seluruh daftar nilai.', concept: 'MAX' },
      { id: 'b', text: 'Saya perlu menjumlahkan semua nilai siswa.', concept: 'SUM' },
      { id: 'c', text: 'Saya perlu menemukan nilai paling rendah untuk remedial.', concept: 'MIN' },
      { id: 'd', text: 'Saya perlu menentukan siswa mana yang lulus dan tidak lulus.', concept: 'IF' },
    ],
    wrongFunctions: {
      SUM: 'SUM menggabungkan semua nilai sehingga hasilnya sangat besar dan bukan milik satu siswa. Yang dicari adalah satu nilai tertinggi.',
      MIN: 'MIN mengambil nilai terendah. Soal ini meminta kebalikannya, yaitu nilai tertinggi.',
    },
    hints: [
      'Pak Dimas mencari siswa terbaik. Nilai seperti apa yang menunjukkan siswa terbaik: yang paling besar atau paling kecil?',
      'Kamu perlu membandingkan seluruh angka pada kolom nilai dan mengambil satu angka di ujung atas. Hasilnya satu angka saja.',
      'Strategi: pilih C2 sampai C9, lalu ambil angka terbesarnya. Di Excel: =MAX(C2:C9). Nama siswanya dicari dari baris yang sama. Untuk dua rentang: =MAX(C2:C5;C6:C9).',
    ],
    solution: {
      formula: '=MAX(C2:C9)',
      result: 95,
      resultText: '95 (Fajar)',
      breakdown: [['MAX', 'fungsi pencari nilai terbesar'], ['C2:C9', 'rentang kolom Nilai Proyek']],
      summary: 'Dari seluruh angka pada kolom Nilai Proyek (C2 sampai C9), nilai terbesar adalah 95, milik Fajar.',
    },
    reflection: {
      clean: [
        'Jika guru ingin tahu nilai terendah untuk remedial, fungsi apa yang cocok dan mengapa?',
        'Apa yang terjadi pada hasil MAX jika satu nilai salah ketik menjadi 950? Bagaimana kamu menyadarinya?',
      ],
      byMisconception: {
        tertukar_max_sum: 'Kamu sempat memilih SUM. Jelaskan beda "jumlah semua nilai" dan "nilai tertinggi". Hasil mana yang masuk akal sebagai nilai seorang siswa?',
        tertukar_max_min: 'Kamu sempat memilih MIN. Bagaimana kamu memastikan arah "terbesar" atau "terkecil" sebelum memilih fungsi?',
      },
    },
  },

  /* ===================== KASUS 4 — COUNT ===================== */
  {
    id: 'kasus-4',
    fn: 'COUNT',
    title: 'Data Peminjaman Buku Perpustakaan',
    goal: 'banyaknya sel yang berisi angka',
    scenario:
      'Petugas perpustakaan menyalin catatan peminjaman buku minggu ini. Siswa yang tidak meminjam ditandai dengan strip atau dibiarkan kosong. Data berisi nama, judul, dan jumlah buku.',
    question: 'Berapa siswa yang sudah memiliki catatan jumlah buku yang dipinjam?',
    table: {
      columns: ['A', 'B', 'C', 'D'],
      types: ['nomor', 'teks', 'teks', 'angka'],
      formats: [null, null, null, null],
      rows: [
        ['No', 'Nama Siswa', 'Judul Buku', 'Jumlah Buku Dipinjam'],
        [1, 'Adi', 'Laskar Pelangi', 2],
        [2, 'Bunga', 'Bumi', 1],
        [3, 'Candra', '-', '-'],
        [4, 'Dewi', 'Si Kancil', 3],
        [5, 'Eko', null, null],
        [6, 'Fajar', 'Koding Itu Asyik', 1],
        [7, 'Gita', '-', '-'],
        [8, 'Hana', 'Atlas Dunia', 2],
      ],
    },
    selection: {
      target: { col: 'D', startRow: 2, endRow: 9 },
      feedback: {
        correct: 'Tepat. Kolom D memuat catatan jumlah buku, termasuk sel yang kosong atau berisi strip, dan semua barisnya (D2 sampai D9) sudah kamu pilih.',
        wrongColumns: {
          B: { id: 'pilih_nama_bukan_catatan', text: 'Semua siswa tercatat namanya, tetapi pertanyaannya tentang siswa yang sudah punya catatan jumlah buku. Data apa yang menunjukkan hal itu?' },
        },
      },
    },
    logicSteps: [
      { id: 's1', text: 'Tentukan tujuan: menghitung berapa siswa yang sudah tercatat jumlah bukunya.', why: 'Tujuannya menghitung banyaknya data, bukan menjumlahkan isinya.' },
      { id: 's2', text: 'Temukan kolom Jumlah Buku Dipinjam.', why: 'Hitungan dilakukan pada kolom yang memuat catatan itu.' },
      { id: 's3', text: 'Tandai setiap sel yang berisi angka; abaikan sel kosong dan strip.', why: 'Hanya sel berisi angka yang dianggap sebagai catatan jumlah buku.' },
      { id: 's4', text: 'Hitung banyaknya sel yang bertanda; itu banyaknya siswa, bukan banyaknya buku.', why: 'Hasilnya berupa banyaknya data, bukan jumlah nilai.' },
    ],
    initialOrder: ['s3', 's1', 's4', 's2'],
    reasons: [
      { id: 'a', text: 'Saya ingin mengetahui total seluruh buku yang dipinjam.', concept: 'SUM' },
      { id: 'b', text: 'Saya ingin menghitung semua sel yang terisi, termasuk yang berisi strip atau teks.', concept: 'COUNT_TEKS', feedback: 'COUNT hanya menghitung sel berisi angka. Sel berisi teks (seperti nama atau tanda strip) dan sel kosong tidak ikut terhitung.' },
      { id: 'c', text: 'Saya ingin menghitung banyaknya sel yang berisi angka pada catatan jumlah buku.', concept: 'COUNT' },
      { id: 'd', text: 'Saya ingin mencari siswa yang meminjam buku paling banyak.', concept: 'MAX' },
    ],
    wrongFunctions: {
      SUM: 'SUM menjumlahkan isi angkanya, yaitu total buku yang dipinjam. Soal menanyakan banyaknya siswa yang tercatat, bukan banyaknya buku.',
    },
    hints: [
      'Perhatikan isi kolom jumlah buku: ada angka, strip, dan sel kosong. Soal menanyakan banyaknya siswa, bukan banyaknya buku. Sel seperti apa yang menandakan siswa itu tercatat?',
      'Kamu perlu menghitung ada berapa sel yang memenuhi satu ciri: berisi angka. Isi angkanya tidak perlu ditambahkan.',
      'Strategi: pilih D2 sampai D9, lalu hitung sel yang berisi angka. Di Excel: =COUNT(D2:D9). Teks dan sel kosong tidak dihitung. Untuk dua rentang: =COUNT(D2:D5;D6:D9).',
    ],
    solution: {
      formula: '=COUNT(D2:D9)',
      result: 5,
      resultText: '5 siswa',
      breakdown: [['COUNT', 'fungsi penghitung sel berisi angka'], ['D2:D9', 'rentang kolom Jumlah Buku Dipinjam']],
      summary: 'Pada D2 sampai D9 terdapat 5 sel berisi angka. Strip dan sel kosong tidak dihitung, sehingga 5 siswa memiliki catatan peminjaman.',
    },
    reflection: {
      clean: [
        'Jika kolom Jumlah Buku diisi 0 untuk siswa yang belum meminjam, apakah hasil COUNT berubah? Mengapa?',
        'Bagaimana kamu membedakan pertanyaan "berapa siswa" dari "berapa buku" saat membaca soal?',
      ],
      byMisconception: {
        tertukar_count_sum: 'Kamu sempat memilih SUM. Berapa hasil SUM pada kolom Jumlah Buku dan berapa hasil COUNT? Apa arti masing-masing angka itu?',
        alasan_count_teks: 'Kamu sempat mengira COUNT ikut menghitung teks. Pada kolom Jumlah Buku, sel mana yang dihitung dan sel mana yang diabaikan? Mengapa?',
      },
    },
  },

  /* ===================== KASUS 5 — IF ===================== */
  {
    id: 'kasus-5',
    fn: 'IF',
    title: 'Status Kelayakan Stok Koperasi',
    goal: 'memilih satu dari dua hasil berdasarkan sebuah syarat',
    scenario:
      'Pengurus koperasi memberi status pada setiap barang. Barang dengan stok kurang dari 10 harus ditandai "Perlu Ditambah", sedangkan barang lainnya "Cukup".',
    question: 'Bagaimana menentukan status Spidol (baris 2) agar aturan yang sama dapat dipakai untuk barang lain?',
    table: {
      columns: ['A', 'B', 'C', 'D'],
      types: ['nomor', 'teks', 'angka', 'kosong'],
      formats: [null, null, null, null],
      rows: [
        ['No', 'Nama Barang', 'Stok', 'Status'],
        [1, 'Spidol', 7, null],
        [2, 'Pensil', 60, null],
        [3, 'Penghapus', 12, null],
        [4, 'Penggaris', 9, null],
        [5, 'Buku Tulis', 45, null],
      ],
    },
    selection: {
      target: { col: 'C', startRow: 2, endRow: 2 },
      feedback: {
        correct: 'Tepat. Syarat diperiksa pada sel stok barang pertama, yaitu C2. Aturan yang sama nanti dapat disalin ke baris lain.',
        extraRows: { id: 'rentang_melebihi', text: 'Status ditentukan satu barang pada satu waktu. Mulailah dari satu sel saja, yaitu stok barang pertama.' },
        wrongColumns: {
          D: { id: 'pilih_kolom_hasil', text: 'Kolom Status adalah tempat hasil nanti ditulis dan belum berisi data. Yang diperiksa adalah data yang sudah ada. Sel mana yang menjadi dasar penentuan status?' },
        },
      },
    },
    logicSteps: [
      { id: 's1', text: 'Periksa kondisi: apakah stok pada sel target kurang dari 10?', why: 'Syarat diperiksa lebih dulu karena hasil bergantung padanya.' },
      { id: 's2', text: 'Jika kondisi terpenuhi (benar), hasilnya "Perlu Ditambah".', why: 'Ini hasil yang berlaku ketika syarat benar.' },
      { id: 's3', text: 'Jika kondisi tidak terpenuhi (salah), hasilnya "Cukup".', why: 'Ini hasil yang berlaku ketika syarat salah.' },
    ],
    initialOrder: ['s3', 's1', 's2'],
    reasons: [
      { id: 'a', text: 'Saya perlu menjumlahkan semua stok barang.', concept: 'SUM' },
      { id: 'b', text: 'Saya perlu menampilkan "Cukup" jika stok kurang dari 10.', concept: 'IF_TERBALIK', feedback: 'Periksa arah syaratnya: stok kurang dari 10 berarti barang hampir habis, sehingga hasilnya "Perlu Ditambah", bukan "Cukup".' },
      { id: 'c', text: 'Saya perlu mencari stok terkecil di antara semua barang.', concept: 'MIN' },
      { id: 'd', text: 'Saya perlu menampilkan hasil yang berbeda sesuai syarat: stok kurang dari 10 atau tidak.', concept: 'IF' },
    ],
    wrongFunctions: {
      MIN: 'MIN hanya menemukan satu angka terkecil. Soal ini meminta status untuk setiap barang berdasarkan sebuah syarat.',
    },
    hints: [
      'Status setiap barang bergantung pada satu pertanyaan ya atau tidak. Pertanyaan apa yang harus dijawab lebih dulu tentang stok barang?',
      'Kamu butuh syarat, lalu dua hasil: satu untuk kondisi yang terpenuhi dan satu untuk kondisi yang tidak terpenuhi. Perhatikan arah tanda perbandingannya.',
      'Strategi: tulis rumus di D2 yang memeriksa C2. Di Excel: =IF(C2<10;"Perlu Ditambah";"Cukup"). Argumen dipisah titik koma: syarat; hasil jika benar; hasil jika salah.',
    ],
    solution: {
      formula: '=IF(C2<10;"Perlu Ditambah";"Cukup")',
      result: 'Perlu Ditambah',
      resultText: 'Perlu Ditambah (stok Spidol = 7)',
      breakdown: [['C2<10', 'syarat yang diperiksa'], ['"Perlu Ditambah"', 'hasil jika syarat benar'], ['"Cukup"', 'hasil jika syarat salah']],
      summary: 'Sel C2 diperiksa: stok 7 kurang dari 10, sehingga status Spidol adalah "Perlu Ditambah". Rumus yang sama dapat disalin ke baris lain.',
    },
    reflection: {
      clean: [
        'Jika batas stok diubah menjadi kurang dari 15, bagian mana pada rumus yang berubah?',
        'Bagaimana jika ada tiga status: "Habis", "Perlu Ditambah", dan "Cukup"? Apa yang perlu kamu pikirkan lebih dulu?',
      ],
      byMisconception: {
        alasan_if_terbalik: 'Hasil IF sempat tertukar. Tulis dengan kata-katamu: kondisi apa yang membuat hasilnya "Perlu Ditambah", dan kapan hasilnya "Cukup"?',
        tertukar_if_min: 'Kamu sempat memilih MIN. MIN menemukan satu angka terkecil, sedangkan IF memberi status untuk setiap barang. Kapan kamu membutuhkan status per barang?',
      },
    },
  },
];

/* ===================== Fungsi bantu (mesin aturan) ===================== */

export const getCase = (id) => cases.find((c) => c.id === id);

export function getMisconceptionLabel(id) {
  if (MISCONCEPTION_LABELS[id]) return MISCONCEPTION_LABELS[id];
  const [kind, a, b] = id.split('_');
  if (kind === 'tertukar') return `Memilih ${b.toUpperCase()} padahal yang tepat ${a.toUpperCase()}`;
  if (kind === 'alasan') return `Alasan yang dipilih sesuai fungsi ${a.toUpperCase()}, bukan fungsi yang tepat`;
  return id;
}

/** cells: [{ col: 'D', row: 2 }, ...] (nomor baris Excel; baris 1 = judul). */
export function evaluateSelection(c, cells) {
  const { target: t, feedback: own = {} } = c.selection;
  const fb = { ...SELECTION_FALLBACK, ...own };
  const res = (correct, id, text) => ({ correct, id, text });
  if (!cells.length) return res(false, null, fb.empty);

  const cols = [...new Set(cells.map((x) => x.col))];
  const size = t.endRow - t.startRow + 1;
  const inTarget = cells.filter((x) => x.col === t.col && x.row >= t.startRow && x.row <= t.endRow);

  if (cols.length === 1 && cols[0] === t.col && cells.length === size && inTarget.length === size) {
    return res(true, null, fb.correct);
  }
  if (!cols.includes(t.col)) {
    const wrong = cols[0];
    const own = fb.wrongColumns?.[wrong];
    if (own) return res(false, own.id, own.text);
    const type = c.table.types[c.table.columns.indexOf(wrong)];
    const m = { teks: fb.textColumn, nomor: fb.nomorColumn }[type] || fb.otherColumn;
    return res(false, m.id, m.text);
  }
  if (cols.length > 1) return res(false, fb.mixedColumns.id, fb.mixedColumns.text);
  if (cells.some((x) => x.row === 1)) return res(false, fb.header.id, fb.header.text);
  if (cells.length > size) return res(false, fb.extraRows.id, fb.extraRows.text);
  return res(false, fb.partial.id, fb.partial.text);
}

/** order: array id langkah sesuai susunan siswa. matches[i] = true bila posisi i sudah tepat. */
export function evaluateOrder(c, order) {
  const matches = c.logicSteps.map((s, i) => s.id === order[i]);
  const correct = matches.every(Boolean);
  return { correct, matches, misconception: correct ? null : 'urutan_langkah_salah' };
}

/** Memeriksa pilihan fungsi DAN alasan; mengembalikan daftar miskonsepsi + pesan penjelasan. */
export function evaluateChoice(c, fnId, reasonId) {
  const misconceptions = [];
  const notes = [];
  const fnOk = fnId === c.fn;
  if (!fnOk) {
    const f = FUNCTIONS.find((x) => x.id === fnId);
    misconceptions.push(`tertukar_${c.fn.toLowerCase()}_${fnId.toLowerCase()}`);
    notes.push(
      c.wrongFunctions?.[fnId] ??
        `${fnId} berfungsi ${f.does}, sedangkan kasus ini membutuhkan ${c.goal}. Bandingkan keduanya dengan tujuan soal.`
    );
  }
  const r = c.reasons.find((x) => x.id === reasonId);
  const reasonOk = r.concept === c.fn;
  if (!reasonOk) {
    misconceptions.push(`alasan_${r.concept.toLowerCase()}`);
    notes.push(r.feedback ?? `Alasan itu cocok untuk fungsi ${r.concept}, bukan untuk tujuan kasus ini, yaitu ${c.goal}.`);
  }
  return { correct: fnOk && reasonOk, fnOk, reasonOk, misconceptions, notes };
}

/** Maksimal 2 pertanyaan refleksi yang menyesuaikan riwayat kesalahan siswa pada kasus ini. */
export function getReflectionPrompts(c, misconceptionIds = []) {
  const kindMap = { tertukar: 'tertukar', alasan: 'alasan', pilih: 'selection', ikut: 'selection', rentang: 'selection', urutan: 'urutan' };
  const out = [];
  for (const id of [...new Set(misconceptionIds)]) {
    const [kind, a, b] = id.split('_');
    let text = c.reflection.byMisconception?.[id];
    if (!text && GENERIC_REFLECTION[kindMap[kind]]) {
      text = GENERIC_REFLECTION[kindMap[kind]]
        .replaceAll('{benar}', (a ?? '').toUpperCase())
        .replaceAll('{pilih}', (b ?? '').toUpperCase());
    }
    if (text && !out.includes(text)) out.push(text);
    if (out.length === 2) break;
  }
  return out.length ? out : c.reflection.clean.slice(0, 2);
}
