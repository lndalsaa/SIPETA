const express = require('express');

const app = express();

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- IN-MEMORY SEED DATA (DKB 2020 - 2025, Kota Tasikmalaya) ---
const baseKecamatan = [
  {
    nama: "Cihideung", latitude: -7.3323, longitude: 108.2142, luas_wilayah: 5.45,
    jumlah_penduduk: 75415, jumlah_kk: 26010, laki_laki: 38090, perempuan: 37325,
    wajib_ktp: 56205, kia_pemilik: 9248,
    pendidikan_sd: 32687, pendidikan_smp: 13396, pendidikan_sma: 22955, pendidikan_diploma: 1544, pendidikan_sarjana: 4552, pendidikan_pascasarjana: 281,
    usia_balita: 4527, usia_anak: 12107, usia_remaja: 6362, usia_dewasa: 42562, usia_lansia: 9857
  },
  {
    nama: "Cipedes", latitude: -7.3168, longitude: 108.2145, luas_wilayah: 9.04,
    jumlah_penduduk: 86040, jumlah_kk: 29363, laki_laki: 43778, perempuan: 42262,
    wajib_ktp: 63671, kia_pemilik: 10647,
    pendidikan_sd: 38603, pendidikan_smp: 14516, pendidikan_sma: 24341, pendidikan_diploma: 2068, pendidikan_sarjana: 5993, pendidikan_pascasarjana: 519,
    usia_balita: 5498, usia_anak: 14005, usia_remaja: 7013, usia_dewasa: 48526, usia_lansia: 11008
  },
  {
    nama: "Tawang", latitude: -7.3329, longitude: 108.2285, luas_wilayah: 6.90,
    jumlah_penduduk: 65441, jumlah_kk: 23170, laki_laki: 32724, perempuan: 32717,
    wajib_ktp: 49398, kia_pemilik: 8202,
    pendidikan_sd: 24794, pendidikan_smp: 10286, pendidikan_sma: 20502, pendidikan_diploma: 2238, pendidikan_sarjana: 6829, pendidikan_pascasarjana: 792,
    usia_balita: 3736, usia_anak: 10040, usia_remaja: 5496, usia_dewasa: 36733, usia_lansia: 9436
  },
  {
    nama: "Indihiang", latitude: -7.3015, longitude: 108.1985, luas_wilayah: 10.89,
    jumlah_penduduk: 63304, jumlah_kk: 21207, laki_laki: 31959, perempuan: 31345,
    wajib_ktp: 46038, kia_pemilik: 9929,
    pendidikan_sd: 28339, pendidikan_smp: 10586, pendidikan_sma: 17653, pendidikan_diploma: 1714, pendidikan_sarjana: 4608, pendidikan_pascasarjana: 404,
    usia_balita: 4321, usia_anak: 10815, usia_remaja: 5219, usia_dewasa: 35741, usia_lansia: 7208
  },
  {
    nama: "Kawalu", latitude: -7.3804, longitude: 108.2045, luas_wilayah: 41.59,
    jumlah_penduduk: 105705, jumlah_kk: 34858, laki_laki: 54378, perempuan: 51327,
    wajib_ktp: 77195, kia_pemilik: 13121,
    pendidikan_sd: 58963, pendidikan_smp: 20662, pendidikan_sma: 20137, pendidikan_diploma: 1436, pendidikan_sarjana: 4176, pendidikan_pascasarjana: 331,
    usia_balita: 7397, usia_anak: 17602, usia_remaja: 8636, usia_dewasa: 60196, usia_lansia: 11874
  },
  {
    nama: "Cibeureum", latitude: -7.3512, longitude: 108.2562, luas_wilayah: 18.61,
    jumlah_penduduk: 74976, jumlah_kk: 25523, laki_laki: 37953, perempuan: 37023,
    wajib_ktp: 55292, kia_pemilik: 10046,
    pendidikan_sd: 37927, pendidikan_smp: 13677, pendidikan_sma: 17036, pendidikan_diploma: 1391, pendidikan_sarjana: 4553, pendidikan_pascasarjana: 392,
    usia_balita: 5153, usia_anak: 12106, usia_remaja: 5815, usia_dewasa: 41989, usia_lansia: 9913
  },
  {
    nama: "Tamansari", latitude: -7.3828, longitude: 108.2435, luas_wilayah: 36.76,
    jumlah_penduduk: 86269, jumlah_kk: 27871, laki_laki: 44073, perempuan: 42196,
    wajib_ktp: 61968, kia_pemilik: 13525,
    pendidikan_sd: 50231, pendidikan_smp: 15841, pendidikan_sma: 15437, pendidikan_diploma: 1010, pendidikan_sarjana: 3484, pendidikan_pascasarjana: 266,
    usia_balita: 6743, usia_anak: 14702, usia_remaja: 6972, usia_dewasa: 48907, usia_lansia: 8945
  },
  {
    nama: "Mangkubumi", latitude: -7.3485, longitude: 108.1885, luas_wilayah: 24.17,
    jumlah_penduduk: 104888, jumlah_kk: 35008, laki_laki: 53161, perempuan: 51727,
    wajib_ktp: 76843, kia_pemilik: 15287,
    pendidikan_sd: 53282, pendidikan_smp: 18979, pendidikan_sma: 24528, pendidikan_diploma: 1992, pendidikan_sarjana: 5663, pendidikan_pascasarjana: 444,
    usia_balita: 7135, usia_anak: 17421, usia_remaja: 8733, usia_dewasa: 59464, usia_lansia: 12135
  },
  {
    nama: "Bungursari", latitude: -7.2995, longitude: 108.1785, luas_wilayah: 17.57,
    jumlah_penduduk: 66887, jumlah_kk: 21891, laki_laki: 34011, perempuan: 32876,
    wajib_ktp: 47783, kia_pemilik: 10230,
    pendidikan_sd: 35917, pendidikan_smp: 11110, pendidikan_sma: 15090, pendidikan_diploma: 1168, pendidikan_sarjana: 3339, pendidikan_pascasarjana: 263,
    usia_balita: 5013, usia_anak: 11775, usia_remaja: 5446, usia_dewasa: 37623, usia_lansia: 7030
  },
  {
    nama: "Purbaratu", latitude: -7.3225, longitude: 108.2485, luas_wilayah: 12.16,
    jumlah_penduduk: 47818, jumlah_kk: 16358, laki_laki: 24370, perempuan: 23448,
    wajib_ktp: 35189, kia_pemilik: 7373,
    pendidikan_sd: 25812, pendidikan_smp: 8065, pendidikan_sma: 11135, pendidikan_diploma: 676, pendidikan_sarjana: 1990, pendidikan_pascasarjana: 140,
    usia_balita: 3298, usia_anak: 7789, usia_remaja: 3732, usia_dewasa: 26569, usia_lansia: 6430
  }
];

const kecamatanRecords = [];
const years = [2025, 2024, 2023, 2022, 2021, 2020];
const semesters = [2, 1];
let kecIdCounter = 1;

years.forEach(y => {
  semesters.forEach(s => {
    const k_index = (2025 - y) * 2 + (2 - s);
    const factor = 1 / (1 + 0.005 * k_index);

    baseKecamatan.forEach(k => {
      const pend = Math.round(k.jumlah_penduduk * factor);
      const laki = Math.round(k.laki_laki * factor);
      const perp = pend - laki;

      kecamatanRecords.push({
        id: kecIdCounter++,
        nama: k.nama,
        tahun: y,
        semester: s,
        latitude: k.latitude,
        longitude: k.longitude,
        luas_wilayah: k.luas_wilayah,
        jumlah_penduduk: pend,
        jumlah_kk: Math.round(k.jumlah_kk * factor),
        laki_laki: laki,
        perempuan: perp,
        wajib_ktp: Math.round(k.wajib_ktp * factor),
        kia_pemilik: Math.round(k.kia_pemilik * factor),
        pendidikan_sd: Math.round(k.pendidikan_sd * factor),
        pendidikan_smp: Math.round(k.pendidikan_smp * factor),
        pendidikan_sma: Math.round(k.pendidikan_sma * factor),
        pendidikan_diploma: Math.round(k.pendidikan_diploma * factor),
        pendidikan_sarjana: Math.round(k.pendidikan_sarjana * factor),
        pendidikan_pascasarjana: Math.round(k.pendidikan_pascasarjana * factor),
        usia_balita: Math.round(k.usia_balita * factor),
        usia_anak: Math.round(k.usia_anak * factor),
        usia_remaja: Math.round(k.usia_remaja * factor),
        usia_dewasa: Math.round(k.usia_dewasa * factor),
        usia_lansia: Math.round(k.usia_lansia * factor)
      });
    });
  });
});

const pelayananRecords = [
  {
    id: 1,
    nama_layanan: "Perekaman & Pencetakan KTP-el",
    persyaratan: [
      "Telah berusia 17 tahun atau sudah menikah",
      "Kartu Keluarga (KK) asli",
      "Fotokopi Akta Kelahiran",
      "Surat Keterangan RT/RW (opsional)"
    ],
    estimasi_waktu: "1 Hari Kerja (setelah berkas dinyatakan lengkap)",
    lokasi: "Kantor Disdukcapil Kota Tasikmalaya / Kantor Kecamatan setempat",
    biaya: "Gratis (Rp 0)",
    alur_proses: [
      "Pemohon datang membawa berkas persyaratan ke loket pelayanan",
      "Petugas melakukan verifikasi berkas dan validasi data kependudukan",
      "Pemohon melakukan pengambilan biometrik (pasfoto, tanda tangan, retina, sidik jari)",
      "Proses pencetakan kartu fisik KTP-el",
      "Pemohon mengambil KTP-el di loket pengambilan"
    ]
  },
  {
    id: 2,
    nama_layanan: "Kartu Identitas Anak (KIA)",
    persyaratan: [
      "Kartu Keluarga (KK) orang tua asli",
      "KTP-el kedua orang tua",
      "Akta Kelahiran anak (asli dan fotokopi)",
      "Pasfoto anak ukuran 2x3 sebanyak 2 lembar (untuk anak usia 5-17 tahun kurang satu hari)"
    ],
    estimasi_waktu: "1 Hari Kerja",
    lokasi: "Kantor Disdukcapil / Kantor Kecamatan / Sekolah (Layanan Keliling)",
    biaya: "Gratis (Rp 0)",
    alur_proses: [
      "Pemohon mengisi formulir permohonan KIA",
      "Petugas memverifikasi kelengkapan berkas",
      "Data anak diinput dan diproses dalam Sistem Informasi Administrasi Kependudukan (SIAK)",
      "Proses pencetakan KIA",
      "Penyerahan dokumen KIA kepada orang tua/wali"
    ]
  },
  {
    id: 3,
    nama_layanan: "Penerbitan Kartu Keluarga (KK)",
    persyaratan: [
      "Surat Pengantar RT/RW",
      "Kartu Keluarga (KK) lama (untuk kasus pecah KK atau hilang)",
      "Surat Keterangan Kehilangan dari Kepolisian (jika KK hilang)",
      "Buku Nikah / Akta Perkawinan (bagi pasangan baru)",
      "Surat Keterangan Pindah (bagi penduduk pendatang)"
    ],
    estimasi_waktu: "2 Hari Kerja",
    lokasi: "Kantor Disdukcapil / Kantor Kecamatan setempat",
    biaya: "Gratis (Rp 0)",
    alur_proses: [
      "Pemohon menyerahkan berkas persyaratan di loket pelayanan",
      "Petugas melakukan pemeriksaan berkas dan entri data ke sistem SIAK",
      "Persetujuan (approval) oleh pejabat berwenang",
      "Pencetakan Kartu Keluarga baru dengan tanda tangan elektronik (barcode QR)",
      "Penyerahan KK baru kepada pemohon"
    ]
  },
  {
    id: 4,
    nama_layanan: "Akta Kelahiran",
    persyaratan: [
      "Surat Keterangan Lahir dari Bidan, Rumah Sakit, atau Penolong Kelahiran",
      "Buku Nikah / Akta Perkawinan orang tua",
      "KTP-el kedua orang tua dan 2 orang saksi",
      "Kartu Keluarga (KK) orang tua"
    ],
    estimasi_waktu: "3 Hari Kerja",
    lokasi: "Kantor Disdukcapil Kota Tasikmalaya",
    biaya: "Gratis (Rp 0)",
    alur_proses: [
      "Pemohon menyerahkan berkas persyaratan lengkap",
      "Petugas memvalidasi berkas dan mencatat kelahiran pada Register Akta Kelahiran",
      "Pejabat Pencatatan Sipil menandatangani akta secara elektronik",
      "Penerbitan kutipan Akta Kelahiran dan update KK secara otomatis untuk penambahan anggota keluarga",
      "Pengambilan Akta Kelahiran oleh pemohon atau dikirim dalam bentuk PDF"
    ]
  },
  {
    id: 5,
    nama_layanan: "Akta Kematian",
    persyaratan: [
      "Surat Keterangan Kematian dari Dokter/Rumah Sakit/Kepala Desa/Lurah",
      "KK asli almarhum/almarhumah",
      "KTP-el asli yang meninggal (untuk ditarik)",
      "KTP-el Pelapor dan 2 orang saksi kependudukan"
    ],
    estimasi_waktu: "2 Hari Kerja",
    lokasi: "Kantor Disdukcapil Kota Tasikmalaya",
    biaya: "Gratis (Rp 0)",
    alur_proses: [
      "Pemohon membawa dokumen persyaratan kependudukan kematian",
      "Pemeriksaan berkas dan verifikasi data kematian pada sistem SIAK",
      "Pejabat menandatangani akta kematian secara elektronik",
      "Pencetakan Akta Kematian sekaligus menerbitkan KK baru dan KTP-el pasangan yang ditinggalkan (perubahan status)",
      "Penyerahan Akta Kematian beserta dokumen pendukung"
    ]
  }
];

const surveiRecords = [
  { id: 1, nama_responden: "Rian Hendrayana", email: "rian@gmail.com", nik: "3278011210920002", layanan_id: 1, nilai_kepuasan: 5, saran: "Pelayanannya cepat sekali! Sekarang KTP langsung jadi hari itu juga.", tanggal: "2025-02-14T08:30:00Z" },
  { id: 2, nama_responden: "Siti Rahmawati", email: "siti.rahma@yahoo.com", nik: "3278024408950001", layanan_id: 2, nilai_kepuasan: 4, saran: "Pembuatan KIA untuk anak saya sangat mudah, petugas ramah.", tanggal: "2025-02-15T09:45:00Z" },
  { id: 3, nama_responden: "Asep Setiawan", email: "asep88@gmail.com", nik: "3278030205800003", layanan_id: 3, nilai_kepuasan: 5, saran: "Pecah KK karena baru menikah, prosesnya 2 hari langsung beres.", tanggal: "2025-02-17T11:00:00Z" },
  { id: 4, nama_responden: "Dadan Ramdani", email: "dadan.r@gmail.com", nik: "3278051607870002", layanan_id: 4, nilai_kepuasan: 3, saran: "Akta kelahiran anak selesai tepat waktu, tapi antrean di kantor agak ramai.", tanggal: "2025-02-18T14:15:00Z" },
  { id: 5, nama_responden: "Hj. Neneng", email: "neneng.tasik@gmail.com", nik: "3278045512600004", layanan_id: 1, nilai_kepuasan: 4, saran: "Perekaman KTP-el lansia dilayani dengan baik, terima kasih Disdukcapil.", tanggal: "2025-02-20T10:00:00Z" },
  { id: 6, nama_responden: "Budi Utomo", email: "budi.utomo@outlook.com", nik: "3278062804790001", layanan_id: 5, nilai_kepuasan: 5, saran: "Pengurusan akta kematian orang tua sangat terbantu, sekalian dapat KK baru.", tanggal: "2025-02-21T09:10:00Z" },
  { id: 7, nama_responden: "Lina Marlina", email: "lina.m@gmail.com", nik: "3278025211900003", layanan_id: 2, nilai_kepuasan: 4, saran: "KIA jadi cepat, tidak dipungut biaya sepeser pun.", tanggal: "2025-02-22T13:40:00Z" },
  { id: 8, nama_responden: "Taufik Hidayat", email: "taufik.h@gmail.com", nik: "3278071903880005", layanan_id: 3, nilai_kepuasan: 4, saran: "Cetak ulang KK hilang dilayani dengan baik, persyaratan jelas.", tanggal: "2025-02-23T15:20:00Z" },
  { id: 9, nama_responden: "M. Irfan", email: "irfan.tasik@gmail.com", nik: "3278010507960004", layanan_id: 4, nilai_kepuasan: 5, saran: "Akta anak sekarang pakai TTE jadi bisa print sendiri di rumah, mantap!", tanggal: "2025-02-24T10:30:00Z" }
];

// --- PUBLIC API ROUTES ---

// Get list of available DKB periods
app.get('/api/periode', (req, res) => {
  const list = [];
  years.forEach(y => {
    semesters.forEach(s => {
      list.push({
        tahun: y,
        semester: s,
        label: `DKB Tahun ${y} Semester 0${s}`
      });
    });
  });
  res.json(list);
});

// Get kecamatan by period
app.get('/api/kecamatan', (req, res) => {
  const tahun = parseInt(req.query.tahun, 10) || 2025;
  const semester = parseInt(req.query.semester, 10) || 2;
  const rows = kecamatanRecords
    .filter(k => k.tahun === tahun && k.semester === semester)
    .sort((a, b) => a.nama.localeCompare(b.nama));
  res.json(rows);
});

// Get kecamatan by ID
app.get('/api/kecamatan/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const row = kecamatanRecords.find(k => k.id === id);
  if (!row) {
    return res.status(404).json({ message: 'Kecamatan tidak ditemukan' });
  }
  res.json(row);
});

// Get all pelayanan
app.get('/api/pelayanan', (req, res) => {
  res.json(pelayananRecords);
});

// Get pelayanan by ID
app.get('/api/pelayanan/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const row = pelayananRecords.find(p => p.id === id);
  if (!row) {
    return res.status(404).json({ message: 'Pelayanan tidak ditemukan' });
  }
  res.json(row);
});

// Get survey statistics
app.get('/api/survei/statistik', (req, res) => {
  const total = surveiRecords.length;
  if (total === 0) {
    return res.json({
      totalRespondents: 0,
      averageIKM: 0,
      indexIKMPercentage: 0,
      mutuPelayanan: 'Belum Ada Data',
      ratingsCount: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    });
  }

  let sum = 0;
  const ratingsCount = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  surveiRecords.forEach(r => {
    sum += r.nilai_kepuasan;
    if (ratingsCount[r.nilai_kepuasan] !== undefined) {
      ratingsCount[r.nilai_kepuasan]++;
    }
  });

  const average = parseFloat((sum / total).toFixed(2));
  const indexIKMPercentage = parseFloat(((average / 5) * 100).toFixed(1));

  let mutuPelayanan = 'C (Kurang Baik)';
  if (indexIKMPercentage >= 88.31) {
    mutuPelayanan = 'A (Sangat Baik)';
  } else if (indexIKMPercentage >= 76.61) {
    mutuPelayanan = 'B (Baik)';
  } else if (indexIKMPercentage >= 65.00) {
    mutuPelayanan = 'C (Kurang Baik)';
  } else {
    mutuPelayanan = 'D (Tidak Baik)';
  }

  res.json({
    totalRespondents: total,
    averageIKM: average,
    indexIKMPercentage: indexIKMPercentage,
    mutuPelayanan: mutuPelayanan,
    ratingsCount: ratingsCount
  });
});

// Submit a new survey (Public - in-memory for Vercel demo)
app.post('/api/survei', (req, res) => {
  const { nama_responden, email, nik, layanan_id, nilai_kepuasan, saran } = req.body;
  const parsedRating = parseInt(nilai_kepuasan, 10);

  if (!layanan_id || !parsedRating) {
    return res.status(400).json({ error: 'Layanan dan Nilai Kepuasan wajib diisi' });
  }

  const newEntry = {
    id: surveiRecords.length + 1,
    nama_responden: nama_responden || 'Anonim',
    email: email || '',
    nik: nik || '',
    layanan_id: parseInt(layanan_id, 10),
    nilai_kepuasan: parsedRating,
    saran: saran || '',
    tanggal: new Date().toISOString()
  };

  surveiRecords.push(newEntry);
  res.status(201).json({ id: newEntry.id, message: 'Survei berhasil dikirim!' });
});

module.exports = app;
