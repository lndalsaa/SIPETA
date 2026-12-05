const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const multer = require('multer');
const XLSX = require('xlsx');

const app = express();
const PORT = process.env.PORT || 8000;

// Configure multer memory storage for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Enable CORS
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

// Helper to parse cookies manually
function getCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  const cookies = header.split(';').reduce((acc, c) => {
    const parts = c.trim().split('=');
    const key = parts.shift();
    const val = parts.join('=');
    acc[key] = val;
    return acc;
  }, {});
  return cookies[name] || null;
}

// Authentication Middleware to protect Admin files and endpoints
function requireAuth(req, res, next) {
  // Allow login endpoint, login page, public CSS/JS assets
  if (
    req.path === '/login.html' ||
    req.path === '/js/login.js' ||
    req.path === '/style.css' ||
    req.path === '/api/login'
  ) {
    return next();
  }

  const session = getCookie(req, 'admin_session');
  if (session === 'authenticated') {
    return next();
  }

  // Unauthorized API requests get 401 JSON
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'Unauthorized. Silakan login terlebih dahulu.' });
  }

  // Otherwise, redirect to login page
  res.redirect('/login.html');
}

// Apply auth protection to all routes except allowed ones
app.use(requireAuth);

// Serve static admin files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Root Redirect depending on login status
app.get('/', (req, res) => {
  const session = getCookie(req, 'admin_session');
  if (session === 'authenticated') {
    res.redirect('/admin.html');
  } else {
    res.redirect('/login.html');
  }
});

// Database setup
const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Admin Dashboard connected to SQLite database at:', dbPath);
    initializeDatabase();
  }
});

// Initialize Database Tables and Seed Data
function initializeDatabase() {
  db.serialize(() => {
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='kecamatan'", (err, row) => {
      if (row) {
        db.get("SELECT COUNT(*) AS count FROM kecamatan", (err2, row2) => {
          if (!err2 && row2 && row2.count < 120) {
            console.log("Updating database to Multi-Period DKB Data (2020 - 2025)...");
            db.run("DROP TABLE IF EXISTS kecamatan");
            db.run("DROP TABLE IF EXISTS pelayanan");
            db.run("DROP TABLE IF EXISTS survei_kepuasan");
            createTablesAndSeed();
          } else {
            createTablesAndSeed();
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
    // 1. Table kecamatan with multi-period support (tahun & semester)
    db.run(`
      CREATE TABLE IF NOT EXISTS kecamatan (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT,
        tahun INTEGER DEFAULT 2025,
        semester INTEGER DEFAULT 2,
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
        usia_lansia INTEGER,
        UNIQUE(nama, tahun, semester)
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
  });
}

// --- AUTHENTICATION ENDPOINTS ---

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    res.setHeader('Set-Cookie', 'admin_session=authenticated; Path=/; HttpOnly');
    res.json({ success: true, message: 'Login sukses!' });
  } else {
    res.status(400).json({ error: 'Username atau password salah!' });
  }
});

app.post('/api/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly');
  res.json({ success: true, message: 'Logout sukses!' });
});


// --- ADMIN REST API ROUTES (CRUD & EXCEL IMPORT) ---

// Get list of available DKB periods
app.get('/api/periode', (req, res) => {
  const query = `
    SELECT DISTINCT tahun, semester 
    FROM kecamatan 
    ORDER BY tahun DESC, semester DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const list = rows.map(r => ({
      tahun: r.tahun,
      semester: r.semester,
      label: `DKB Tahun ${r.tahun} Semester 0${r.semester}`
    }));
    res.json(list);
  });
});

// Get kecamatan by period
app.get('/api/kecamatan', (req, res) => {
  let { tahun, semester } = req.query;

  if (!tahun || !semester) {
    const latestQuery = `SELECT tahun, semester FROM kecamatan ORDER BY tahun DESC, semester DESC LIMIT 1`;
    db.get(latestQuery, [], (err, latest) => {
      if (err || !latest) {
        tahun = 2025;
        semester = 2;
      } else {
        tahun = latest.tahun;
        semester = latest.semester;
      }
      fetchKecamatanByPeriod(tahun, semester, res);
    });
  } else {
    fetchKecamatanByPeriod(tahun, semester, res);
  }
});

function fetchKecamatanByPeriod(tahun, semester, res) {
  db.all(
    'SELECT * FROM kecamatan WHERE tahun = ? AND semester = ? ORDER BY nama ASC',
    [tahun, semester],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
}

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

app.post('/api/kecamatan', (req, res) => {
  const {
    nama, tahun, semester, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
    laki_laki, perempuan, wajib_ktp, kia_pemilik,
    pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
    usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
  } = req.body;

  if (!nama) {
    return res.status(400).json({ error: 'Nama kecamatan wajib diisi' });
  }

  const query = `
    INSERT INTO kecamatan (
      nama, tahun, semester, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
      laki_laki, perempuan, wajib_ktp, kia_pemilik,
      pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
      usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.run(query, [
    nama, tahun || 2025, semester || 2, latitude || 0, longitude || 0, luas_wilayah || 0, jumlah_penduduk || 0, jumlah_kk || 0,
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

app.put('/api/kecamatan/:id', (req, res) => {
  const {
    nama, tahun, semester, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
    laki_laki, perempuan, wajib_ktp, kia_pemilik,
    pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
    usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
  } = req.body;

  const query = `
    UPDATE kecamatan SET
      nama = ?, tahun = ?, semester = ?, latitude = ?, longitude = ?, luas_wilayah = ?, jumlah_penduduk = ?, jumlah_kk = ?,
      laki_laki = ?, perempuan = ?, wajib_ktp = ?, kia_pemilik = ?,
      pendidikan_sd = ?, pendidikan_smp = ?, pendidikan_sma = ?, pendidikan_diploma = ?, pendidikan_sarjana = ?, pendidikan_pascasarjana = ?,
      usia_balita = ?, usia_anak = ?, usia_remaja = ?, usia_dewasa = ?, usia_lansia = ?
    WHERE id = ?
  `;

  db.run(query, [
    nama, tahun, semester, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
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


// EXCEL / CSV IMPORT ENDPOINT FOR PERIODIC POPULATION DATA
app.post('/api/kecamatan/import', upload.single('excel_file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Tidak ada berkas Excel/CSV yang diunggah.' });
  }

  try {
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows || rows.length === 0) {
      return res.status(400).json({ error: 'Berkas Excel kosong atau format tidak sesuai.' });
    }

    const targetTahun = parseInt(req.body.tahun) || 2026;
    const targetSemester = parseInt(req.body.semester) || 1;

    let successCount = 0;
    const stmt = db.prepare(`
      INSERT INTO kecamatan (
        nama, tahun, semester, latitude, longitude, luas_wilayah, jumlah_penduduk, jumlah_kk,
        laki_laki, perempuan, wajib_ktp, kia_pemilik,
        pendidikan_sd, pendidikan_smp, pendidikan_sma, pendidikan_diploma, pendidikan_sarjana, pendidikan_pascasarjana,
        usia_balita, usia_anak, usia_remaja, usia_dewasa, usia_lansia
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(nama, tahun, semester) DO UPDATE SET
        latitude=excluded.latitude, longitude=excluded.longitude, luas_wilayah=excluded.luas_wilayah,
        jumlah_penduduk=excluded.jumlah_penduduk, jumlah_kk=excluded.jumlah_kk,
        laki_laki=excluded.laki_laki, perempuan=excluded.perempuan,
        wajib_ktp=excluded.wajib_ktp, kia_pemilik=excluded.kia_pemilik,
        pendidikan_sd=excluded.pendidikan_sd, pendidikan_smp=excluded.pendidikan_smp,
        pendidikan_sma=excluded.pendidikan_sma, pendidikan_diploma=excluded.pendidikan_diploma,
        pendidikan_sarjana=excluded.pendidikan_sarjana, pendidikan_pascasarjana=excluded.pendidikan_pascasarjana,
        usia_balita=excluded.usia_balita, usia_anak=excluded.usia_anak,
        usia_remaja=excluded.usia_remaja, usia_dewasa=excluded.usia_dewasa, usia_lansia=excluded.usia_lansia
    `);

    db.serialize(() => {
      db.run("BEGIN TRANSACTION");
      rows.forEach(r => {
        const nama = r.nama || r.Nama || r.kecamatan || r.Kecamatan;
        if (!nama) return;

        const thn = parseInt(r.tahun || r.Tahun) || targetTahun;
        const sem = parseInt(r.semester || r.Semester) || targetSemester;

        stmt.run([
          nama, thn, sem,
          parseFloat(r.latitude || r.Latitude) || -7.33,
          parseFloat(r.longitude || r.Longitude) || 108.22,
          parseFloat(r.luas_wilayah || r.Luas) || 10.0,
          parseInt(r.jumlah_penduduk || r.Penduduk) || 0,
          parseInt(r.jumlah_kk || r.KK) || 0,
          parseInt(r.laki_laki || r.Laki) || 0,
          parseInt(r.perempuan || r.Perempuan) || 0,
          parseInt(r.wajib_ktp || r.WajibKTP) || 0,
          parseInt(r.kia_pemilik || r.KIA) || 0,
          parseInt(r.pendidikan_sd || r.SD) || 0,
          parseInt(r.pendidikan_smp || r.SMP) || 0,
          parseInt(r.pendidikan_sma || r.SMA) || 0,
          parseInt(r.pendidikan_diploma || r.Diploma) || 0,
          parseInt(r.pendidikan_sarjana || r.Sarjana) || 0,
          parseInt(r.pendidikan_pascasarjana || r.Pascasarjana) || 0,
          parseInt(r.usia_balita || r.Balita) || 0,
          parseInt(r.usia_anak || r.Anak) || 0,
          parseInt(r.usia_remaja || r.Remaja) || 0,
          parseInt(r.usia_dewasa || r.Dewasa) || 0,
          parseInt(r.usia_lansia || r.Lansia) || 0
        ]);
        successCount++;
      });

      db.run("COMMIT", (err) => {
        stmt.finalize();
        if (err) {
          return res.status(500).json({ error: "Gagal menyimpan data impor ke basis data." });
        }
        res.json({
          success: true,
          count: successCount,
          tahun: targetTahun,
          semester: targetSemester,
          message: `Berhasil mengimpor ${successCount} data wilayah kecamatan untuk DKB Tahun ${targetTahun} Semester 0${targetSemester}!`
        });
      });
    });

  } catch (err) {
    console.error("Error parsing Excel upload:", err);
    res.status(500).json({ error: "Gagal membaca berkas Excel. Pastikan format berkas valid." });
  }
});


// --- PELAYANAN ENDPOINTS ---
app.get('/api/pelayanan', (req, res) => {
  db.all('SELECT * FROM pelayanan ORDER BY id ASC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const parsedRows = rows.map(r => ({
      ...r,
      persyaratan: JSON.parse(r.persyaratan || '[]'),
      alur_proses: JSON.parse(r.alur_proses || '[]')
    }));
    res.json(parsedRows);
  });
});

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
  console.log(`Dashboard Admin is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
