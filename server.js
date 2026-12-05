const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for testing from file:// protocol locally
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
    initializeDatabase();
  }
});

// Initialize Database Tables and Seed Data
function initializeDatabase() {
  db.serialize(() => {
    // Drop tables if old population data is detected to force update to official PDF data
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='kecamatan'", (err, row) => {
      if (row) {
        db.get("SELECT SUM(jumlah_penduduk) AS total FROM kecamatan", (err2, row2) => {
          if (!err2 && row2 && row2.total !== 776743) {
            console.log("Updating database to official Semester II 2025 PDF data...");
            db.run("DROP TABLE IF EXISTS kecamatan");
            db.run("DROP TABLE IF EXISTS pelayanan");
            db.run("DROP TABLE IF EXISTS survei_kepuasan");
            createTablesAndSeed();
          } else {
            createTablesAndSeed(); // ensure tables exist if anything missing
          }
        });
      } else {
        createTablesAndSeed();
      }
    });
  });
}

function createTablesAndSeed() {
  db.serialize(() => {
    // 1. Table kecamatan
    db.run(`
      CREATE TABLE IF NOT EXISTS kecamatan (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT UNIQUE,
        latitude REAL,
        longitude REAL,
        luas_wilayah REAL,
        jumlah_penduduk INTEGER,
        jumlah_kk INTEGER,
        laki_laki INTEGER,
        perempuan INTEGER,
        wajib_ktp INTEGER,
        kia_pemilik INTEGER,
        pendidikan_sd INTEGER,
        pendidikan_smp INTEGER,
        pendidikan_sma INTEGER,
        pendidikan_diploma INTEGER,
        pendidikan_sarjana INTEGER,
        pendidikan_pascasarjana INTEGER,
        usia_balita INTEGER,
        usia_anak INTEGER,
        usia_remaja INTEGER,
        usia_dewasa INTEGER,
        usia_lansia INTEGER
      )
    `);

    // 2. Table pelayanan
    db.run(`
      CREATE TABLE IF NOT EXISTS pelayanan (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama_layanan TEXT UNIQUE,
        persyaratan TEXT,
        estimasi_waktu TEXT,
        lokasi TEXT,
        biaya TEXT,
        alur_proses TEXT
      )
    `);

    // 3. Table survei_kepuasan
    db.run(`
      CREATE TABLE IF NOT EXISTS survei_kepuasan (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama_responden TEXT,
        email TEXT,
        nik TEXT,
        layanan_id INTEGER,
        nilai_kepuasan INTEGER,
        saran TEXT,
        tanggal TEXT,
        FOREIGN KEY(layanan_id) REFERENCES pelayanan(id)
      )
    `);

    // Seed official Kecamatan data from PDF
    db.get("SELECT COUNT(*) AS count FROM kecamatan", (err, row) => {
      if (err) return console.error("Error checking kecamatan table:", err);
      if (row.count === 0) {
        const seedKecamatan = [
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
            pendidikan_sd: 53282, pendidikan_smp: 18979, pendidikan_sma: 24528, pendidikan_diploma: 1.992, pendidikan_sarjana: 5663, pendidikan_pascasarjana: 444,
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

        const stmt = db.prepare(`
          INSERT INTO kecamatan (
            nama, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
            laki_laki, perempuan, wajib_ktp, kia_pemilik,
            pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
            usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        seedKecamatan.forEach(k => {
          stmt.run(
            k.nama, k.latitude, k.longitude, k.luas_wilayah, k.jumlah_penduduk, k.jumlah_kk,
            k.laki_laki, k.perempuan, k.wajib_ktp, k.kia_pemilik,
            k.pendidikan_sd, k.pendidikan_smp, k.pendidikan_sma, k.pendidikan_diploma, k.pendidikan_sarjana, k.pendidikan_pascasarjana,
            k.usia_balita, k.usia_anak, k.usia_remaja, k.usia_dewasa, k.usia_lansia
          );
        });
        stmt.finalize();
        console.log("Seeded kecamatan table with 10 official records from PDF.");
      }
    });

    // Seed Pelayanan Data if empty
    db.get("SELECT COUNT(*) AS count FROM pelayanan", (err, row) => {
      if (err) return console.error("Error checking pelayanan table:", err);
      if (row.count === 0) {
        const seedPelayanan = [
          {
            nama_layanan: "Perekaman & Pencetakan KTP-el",
            persyaratan: JSON.stringify([
              "Telah berusia 17 tahun atau sudah menikah",
              "Kartu Keluarga (KK) asli",
              "Fotokopi Akta Kelahiran",
              "Surat Keterangan RT/RW (opsional)"
            ]),
            estimasi_waktu: "1 Hari Kerja (setelah berkas dinyatakan lengkap)",
            lokasi: "Kantor Disdukcapil Kota Tasikmalaya / Kantor Kecamatan setempat",
            biaya: "Gratis (Rp 0)",
            alur_proses: JSON.stringify([
              "Pemohon datang membawa berkas persyaratan ke loket pelayanan",
              "Petugas melakukan verifikasi berkas dan validasi data kependudukan",
              "Pemohon melakukan pengambilan biometrik (pasfoto, tanda tangan, retina, sidik jari)",
              "Proses pencetakan kartu fisik KTP-el",
              "Pemohon mengambil KTP-el di loket pengambilan"
            ])
          },
          {
            nama_layanan: "Kartu Identitas Anak (KIA)",
            persyaratan: JSON.stringify([
              "Kartu Keluarga (KK) orang tua asli",
              "KTP-el kedua orang tua",
              "Akta Kelahiran anak (asli dan fotokopi)",
              "Pasfoto anak ukuran 2x3 sebanyak 2 lembar (untuk anak usia 5-17 tahun kurang satu hari)"
            ]),
            estimasi_waktu: "1 Hari Kerja",
            lokasi: "Kantor Disdukcapil / Kantor Kecamatan / Sekolah (Layanan Keliling)",
            biaya: "Gratis (Rp 0)",
            alur_proses: JSON.stringify([
              "Pemohon mengisi formulir permohonan KIA",
              "Petugas memverifikasi kelengkapan berkas",
              "Data anak diinput dan diproses dalam Sistem Informasi Administrasi Kependudukan (SIAK)",
              "Proses pencetakan KIA",
              "Penyerahan dokumen KIA kepada orang tua/wali"
            ])
          },
          {
            nama_layanan: "Penerbitan Kartu Keluarga (KK)",
            persyaratan: JSON.stringify([
              "Surat Pengantar RT/RW",
              "Kartu Keluarga (KK) lama (untuk kasus pecah KK atau hilang)",
              "Surat Keterangan Kehilangan dari Kepolisian (jika KK hilang)",
              "Buku Nikah / Akta Perkawinan (bagi pasangan baru)",
              "Surat Keterangan Pindah (bagi penduduk pendatang)"
            ]),
            estimasi_waktu: "2 Hari Kerja",
            lokasi: "Kantor Disdukcapil / Kantor Kecamatan setempat",
            biaya: "Gratis (Rp 0)",
            alur_proses: JSON.stringify([
              "Pemohon menyerahkan berkas persyaratan di loket pelayanan",
              "Petugas melakukan pemeriksaan berkas and entri data ke sistem SIAK",
              "Persetujuan (approval) oleh pejabat berwenang",
              "Pencetakan Kartu Keluarga baru dengan tanda tangan elektronik (barcode QR)",
              "Penyerahan KK baru kepada pemohon"
            ])
          },
          {
            nama_layanan: "Akta Kelahiran",
            persyaratan: JSON.stringify([
              "Surat Keterangan Lahir dari Bidan, Rumah Sakit, atau Penolong Kelahiran",
              "Buku Nikah / Akta Perkawinan orang tua",
              "KTP-el kedua orang tua dan 2 orang saksi",
              "Kartu Keluarga (KK) orang tua"
            ]),
            estimasi_waktu: "3 Hari Kerja",
            lokasi: "Kantor Disdukcapil Kota Tasikmalaya",
            biaya: "Gratis (Rp 0)",
            alur_proses: JSON.stringify([
              "Pemohon menyerahkan berkas persyaratan lengkap",
              "Petugas memvalidasi berkas dan mencatat kelahiran pada Register Akta Kelahiran",
              "Pejabat Pencatatan Sipil menandatangani akta secara elektronik",
              "Penerbitan kutipan Akta Kelahiran dan update KK secara otomatis untuk penambahan anggota keluarga",
              "Pengambilan Akta Kelahiran oleh pemohon atau dikirim dalam bentuk PDF"
            ])
          },
          {
            nama_layanan: "Akta Kematian",
            persyaratan: JSON.stringify([
              "Surat Keterangan Kematian dari Dokter/Rumah Sakit/Kepala Desa/Lurah",
              "KK asli almarhum/almarhumah",
              "KTP-el asli yang meninggal (untuk ditarik)",
              "KTP-el Pelapor dan 2 orang saksi kependudukan"
            ]),
            estimasi_waktu: "2 Hari Kerja",
            lokasi: "Kantor Disdukcapil Kota Tasikmalaya",
            biaya: "Gratis (Rp 0)",
            alur_proses: JSON.stringify([
              "Pemohon membawa dokumen persyaratan kependudukan kematian",
              "Pemeriksaan berkas dan verifikasi data kematian pada sistem SIAK",
              "Pejabat menandatangani akta kematian secara elektronik",
              "Pencetakan Akta Kematian sekaligus menerbitkan KK baru dan KTP-el pasangan yang ditinggalkan (perubahan status)",
              "Penyerahan Akta Kematian beserta dokumen pendukung"
            ])
          }
        ];

        const stmt = db.prepare(`
          INSERT INTO pelayanan (nama_layanan, persyaratan, estimasi_waktu, lokasi, biaya, alur_proses)
          VALUES (?, ?, ?, ?, ?, ?)
        `);

        seedPelayanan.forEach(p => {
          stmt.run(p.nama_layanan, p.persyaratan, p.estimasi_waktu, p.lokasi, p.biaya, p.alur_proses);
        });
        stmt.finalize();
        console.log("Seeded pelayanan table with 5 records.");

        // Insert initial surveys associated with these seeded services
        db.get("SELECT COUNT(*) AS count FROM survei_kepuasan", (err, sRow) => {
          if (err) return console.error("Error checking survei_kepuasan:", err);
          if (sRow.count === 0) {
            const initialSurveys = [
              { nama: "Rian Hendrayana", email: "rian@gmail.com", nik: "3278011210920002", layanan_id: 1, nilai: 5, saran: "Pelayanannya cepat sekali! Sekarang KTP langsung jadi hari itu juga.", tgl: "2025-02-14T08:30:00Z" },
              { nama: "Siti Rahmawati", email: "siti.rahma@yahoo.com", nik: "3278024408950001", layanan_id: 2, nilai: 4, saran: "Pembuatan KIA untuk anak saya sangat mudah, petugas ramah.", tgl: "2025-02-15T09:45:00Z" },
              { nama: "Asep Setiawan", email: "asep88@gmail.com", nik: "3278030205800003", layanan_id: 3, nilai: 5, saran: "Pecah KK karena baru menikah, prosesnya 2 hari langsung beres.", tgl: "2025-02-17T11:00:00Z" },
              { nama: "Dadan Ramdani", email: "dadan.r@gmail.com", nik: "3278051607870002", layanan_id: 4, nilai: 3, saran: "Akta kelahiran anak selesai tepat waktu, tapi antrean di kantor agak ramai.", tgl: "2025-02-18T14:15:00Z" },
              { nama: "Hj. Neneng", email: "neneng.tasik@gmail.com", nik: "3278045512600004", layanan_id: 1, nilai: 4, saran: "Perekaman KTP-el lansia dilayani dengan baik, terima kasih Disdukcapil.", tgl: "2025-02-20T10:00:00Z" },
              { nama: "Budi Utomo", email: "budi.utomo@outlook.com", nik: "3278062804790001", layanan_id: 5, nilai: 5, saran: "Pengurusan akta kematian orang tua sangat terbantu, sekalian dapat KK baru.", tgl: "2025-02-21T09:10:00Z" },
              { nama: "Lina Marlina", email: "lina.m@gmail.com", nik: "3278025211900003", layanan_id: 2, nilai: 4, saran: "KIA jadi cepat, tidak dipungut biaya sepeser pun.", tgl: "2025-02-22T13:40:00Z" },
              { nama: "Taufik Hidayat", email: "taufik.h@gmail.com", nik: "3278071903880005", layanan_id: 3, nilai: 4, saran: "Cetak ulang KK hilang dilayani dengan baik, persyaratan jelas.", tgl: "2025-02-23T15:20:00Z" },
              { nama: "M. Irfan", email: "irfan.tasik@gmail.com", nik: "3278010507960004", layanan_id: 4, nilai: 5, saran: "Akta anak sekarang pakai TTE jadi bisa print sendiri di rumah, mantap!", tgl: "2025-02-24T10:30:00Z" }
            ];

            const sStmt = db.prepare(`
              INSERT INTO survei_kepuasan (nama_responden, email, nik, layanan_id, nilai_kepuasan, saran, tanggal)
              VALUES (?, ?, ?, ?, ?, ?, ?)
            `);
            initialSurveys.forEach(s => {
              sStmt.run(s.nama, s.email, s.nik, s.layanan_id, s.nilai, s.saran, s.tgl);
            });
            sStmt.finalize();
            console.log("Seeded initial survei kuesioner records.");
          }
        });
      }
    });
  });
}

// REST API Routes

// --- KECAMATAN ENDPOINTS ---

// Get all kecamatan
app.get('/api/kecamatan', (req, res) => {
  db.all('SELECT * FROM kecamatan ORDER BY nama ASC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get kecamatan by ID
app.get('/api/kecamatan/:id', (req, res) => {
  db.get('SELECT * FROM kecamatan WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: 'Kecamatan tidak ditemukan' });
    }
    res.json(row);
  });
});

// Add new kecamatan
app.post('/api/kecamatan', (req, res) => {
  const {
    nama, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
    laki_laki, perempuan, wajib_ktp, kia_pemilik,
    pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
    usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
  } = req.body;

  if (!nama) {
    return res.status(400).json({ error: 'Nama kecamatan wajib diisi' });
  }

  const query = `
    INSERT INTO kecamatan (
      nama, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
      laki_laki, perempuan, wajib_ktp, kia_pemilik,
      pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
      usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [
    nama, latitude || 0, longitude || 0, luas_wilayah || 0, jumlah_penduduk || 0, jumlah_kk || 0,
    laki_laki || 0, perempuan || 0, wajib_ktp || 0, kia_pemilik || 0,
    pendidikan_sd || 0, pendidikan_smp || 0, pendidikan_sma || 0, pendidikan_diploma || 0, pendidikan_sarjana || 0, pendidikan_pascasarjana || 0,
    usia_balita || 0, usia_anak || 0, usia_remaja || 0, usia_dewasa || 0, usia_lansia || 0
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Data kecamatan berhasil ditambahkan' });
  });
});

// Update kecamatan
app.put('/api/kecamatan/:id', (req, res) => {
  const {
    nama, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
    laki_laki, perempuan, wajib_ktp, kia_pemilik,
    pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
    usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
  } = req.body;

  const query = `
    UPDATE kecamatan SET
      nama = ?, latitude = ?, longitude = ?, luas_wilayah = ?, jumlah_penduduk = ?, jumlah_kk = ?,
      laki_laki = ?, perempuan = ?, wajib_ktp = ?, kia_pemilik = ?,
      pendidikan_sd = ?, pendidikan_smp = ?, pendidikan_sma = ?, pendidikan_diploma = ?, pendidikan_sarjana = ?, pendidikan_pascasarjana = ?,
      usia_balita = ?, usia_anak = ?, usia_remaja = ?, usia_dewasa = ?, usia_lansia = ?
    WHERE id = ?
  `;

  db.run(query, [
    nama, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
    laki_laki, perempuan, wajib_ktp, kia_pemilik,
    pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
    usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia,
    req.params.id
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Kecamatan tidak ditemukan untuk diperbarui' });
    }
    res.json({ message: 'Data kecamatan berhasil diperbarui' });
  });
});

// Delete kecamatan
app.delete('/api/kecamatan/:id', (req, res) => {
  db.run('DELETE FROM kecamatan WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Kecamatan tidak ditemukan untuk dihapus' });
    }
    res.json({ message: 'Data kecamatan berhasil dihapus' });
  });
});

// --- PELAYANAN ENDPOINTS ---

// Get all pelayanan
app.get('/api/pelayanan', (req, res) => {
  db.all('SELECT * FROM pelayanan ORDER BY id ASC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    // Parse JSON strings back to arrays
    const parsedRows = rows.map(r => ({
      ...r,
      persyaratan: JSON.parse(r.persyaratan || '[]'),
      alur_proses: JSON.parse(r.alur_proses || '[]')
    }));
    res.json(parsedRows);
  });
});

// Get pelayanan by ID
app.get('/api/pelayanan/:id', (req, res) => {
  db.get('SELECT * FROM pelayanan WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: 'Pelayanan tidak ditemukan' });
    }
    res.json({
      ...row,
      persyaratan: JSON.parse(row.persyaratan || '[]'),
      alur_proses: JSON.parse(row.alur_proses || '[]')
    });
  });
});

// Add new pelayanan
app.post('/api/pelayanan', (req, res) => {
  const { nama_layanan, persyaratan, estimasi_waktu, lokasi, biaya, alur_proses } = req.body;

  if (!nama_layanan) {
    return res.status(400).json({ error: 'Nama layanan wajib diisi' });
  }

  const query = `
    INSERT INTO pelayanan (nama_layanan, persyaratan, estimasi_waktu, lokasi, biaya, alur_proses)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [
    nama_layanan,
    JSON.stringify(persyaratan || []),
    estimasi_waktu || '1 Hari Kerja',
    lokasi || 'Kantor Disdukcapil',
    biaya || 'Gratis (Rp 0)',
    JSON.stringify(alur_proses || [])
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Layanan baru berhasil ditambahkan' });
  });
});

// Update pelayanan
app.put('/api/pelayanan/:id', (req, res) => {
  const { nama_layanan, persyaratan, estimasi_waktu, lokasi, biaya, alur_proses } = req.body;

  const query = `
    UPDATE pelayanan SET
      nama_layanan = ?, persyaratan = ?, estimasi_waktu = ?, lokasi = ?, biaya = ?, alur_proses = ?
    WHERE id = ?
  `;

  db.run(query, [
    nama_layanan,
    JSON.stringify(persyaratan || []),
    estimasi_waktu,
    lokasi,
    biaya,
    JSON.stringify(alur_proses || []),
    req.params.id
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan untuk diperbarui' });
    }
    res.json({ message: 'Layanan berhasil diperbarui' });
  });
});

// Delete pelayanan
app.delete('/api/pelayanan/:id', (req, res) => {
  db.run('DELETE FROM pelayanan WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Layanan tidak ditemukan untuk dihapus' });
    }
    res.json({ message: 'Layanan berhasil dihapus' });
  });
});

// --- SURVEI ENDPOINTS ---

// Get all surveys
app.get('/api/survei', (req, res) => {
  const query = `
    SELECT s.*, p.nama_layanan 
    FROM survei_kepuasan s
    LEFT JOIN pelayanan p ON s.layanan_id = p.id
    ORDER BY s.id DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get survey statistics
app.get('/api/survei/statistik', (req, res) => {
  db.all('SELECT nilai_kepuasan, layanan_id FROM survei_kepuasan', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const total = rows.length;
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
    rows.forEach(r => {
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
});

// Submit a new survey
app.post('/api/survei', (req, res) => {
  const { nama_responden, email, nik, layanan_id, nilai_kepuasan, saran } = req.body;

  if (!layanan_id || !nilai_kepuasan) {
    return res.status(400).json({ error: 'Layanan dan Nilai Kepuasan wajib diisi' });
  }

  const query = `
    INSERT INTO survei_kepuasan (nama_responden, email, nik, layanan_id, nilai_kepuasan, saran, tanggal)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const tanggal = new Date().toISOString();

  db.run(query, [
    nama_responden || 'Anonim',
    email || '',
    nik || '',
    layanan_id,
    nilai_kepuasan,
    saran || '',
    tanggal
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID, message: 'Survei berhasil dikirim!' });
  });
});

// Delete survey entry
app.delete('/api/survei/:id', (req, res) => {
  db.run('DELETE FROM survei_kepuasan WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: 'Data survei tidak ditemukan' });
    }
    res.json({ message: 'Data survei berhasil dihapus' });
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running in environment on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
