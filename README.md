# SIPETA – Sistem Informasi Peta dan Data Kependudukan

SIPETA merupakan aplikasi berbasis web yang dikembangkan untuk menyajikan informasi kependudukan Kota Tasikmalaya secara informatif dan interaktif. Aplikasi ini menyediakan visualisasi data demografi, pemetaan geografis persebaran penduduk, informasi pelayanan administrasi kependudukan, serta pengelolaan data melalui dashboard administrator.

## ✨ Fitur Utama

### 1. Dashboard Publik
- Menampilkan ringkasan informasi kependudukan Kota Tasikmalaya.
- Menyajikan statistik demografi dalam bentuk visualisasi.
- Memberikan akses ke berbagai informasi kependudukan.

### 2. Peta GIS
- Menampilkan persebaran geografis 10 kecamatan di Kota Tasikmalaya.
- Menampilkan lokasi kecamatan berdasarkan koordinat geografis.
- Menyediakan informasi demografi ketika pengguna memilih marker atau kecamatan pada peta.

### 3. Profil Demografi Kecamatan
- Menampilkan data jumlah penduduk dan kepala keluarga.
- Menyajikan komposisi penduduk berdasarkan jenis kelamin.
- Menampilkan data tingkat pendidikan.
- Menampilkan distribusi kelompok usia.
- Menyajikan informasi kepemilikan dokumen KTP dan KIA.
- Menyediakan filter data dan fitur ekspor JSON.

### 4. Informasi Pelayanan dan Survei IKM
- Menampilkan panduan persyaratan administrasi kependudukan.
- Menyediakan informasi estimasi waktu, lokasi, biaya, dan alur pelayanan.
- Memungkinkan masyarakat mengisi survei Indeks Kepuasan Masyarakat (IKM).
- Menampilkan statistik hasil survei dan tingkat kepuasan pelayanan.

### 5. Dashboard Administrator
- Mengelola data kependudukan kecamatan (Create, Read, Update, Delete).
- Mengelola informasi dan panduan pelayanan.
- Melihat hasil survei kepuasan masyarakat.
- Mengelola data melalui antarmuka administrator.

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| HTML5 | Struktur halaman web |
| CSS3 | Desain dan tata letak antarmuka |
| JavaScript | Interaksi dan pengolahan tampilan |
| Node.js | Runtime aplikasi |
| Express.js | Backend dan REST API |
| SQLite | Penyimpanan basis data |
| Chart.js | Visualisasi data statistik |
| Google Maps | Pemetaan geografis |
| SheetJS (xlsx) | Pengolahan file Excel |

## 📁 Struktur Repository

```text
SIPETA/
├── admin_dashboard/
│   ├── public/
│   └── server.js
├── api/
│   └── index.js
├── publik_frontend/
│   ├── public/
│   └── server.js
├── public/
│   ├── index.html
│   ├── peta.html
│   ├── data.html
│   ├── pelayanan.html
│   ├── admin.html
│   ├── style.css
│   └── js/
├── server.js
├── start_all.js
├── create_excel_template.js
├── generate_uml_pngs.py
├── generate_manual_crud_diagrams.py
├── generate_overall_admin_sequence.py
├── generate_uml_pngs.py
├── generate_updated_uml_pngs.py
├── package.json
├── package-lock.json
└── vercel.json
```

## 🚀 Instalasi dan Menjalankan Aplikasi

### Prasyarat
Pastikan perangkat telah memiliki:
- Node.js
- npm

### 1. Clone Repository

```bash
git clone https://github.com/lndalsaa/SIPETA.git
```

### 2. Masuk ke Direktori Proyek

```bash
cd SIPETA
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Jalankan Aplikasi

```bash
npm start
```

Perintah tersebut akan menjalankan frontend publik dan dashboard administrator secara bersamaan.

### 5. Akses Aplikasi

Setelah server berhasil dijalankan, aplikasi dapat diakses melalui:

| Layanan | URL |
|---|---|
| Frontend Publik | http://localhost:3000 |
| Dashboard Admin | http://localhost:8000 |

## 🗄️ Database

SIPETA menggunakan SQLite sebagai sistem penyimpanan data.

Database mencakup beberapa tabel utama:

- **kecamatan** – Menyimpan informasi wilayah dan statistik kependudukan.
- **pelayanan** – Menyimpan informasi persyaratan dan alur pelayanan administrasi.
- **survei_kepuasan** – Menyimpan data penilaian dan masukan masyarakat terhadap pelayanan.

Database beserta data awal akan diinisialisasi melalui proses startup aplikasi.

## 📊 Cakupan Data

Data kependudukan yang digunakan mencakup 10 kecamatan di Kota Tasikmalaya, yaitu:

1. Cihideung
2. Cipedes
3. Tawang
4. Indihiang
5. Kawalu
6. Cibeureum
7. Tamansari
8. Mangkubumi
9. Bungursari
10. Purbaratu

Aplikasi menyediakan data kependudukan berdasarkan periode semester tahun 2020–2025 pada frontend publik.

## 🌐 Deployment

Repository ini telah menyediakan konfigurasi deployment menggunakan Vercel melalui file `vercel.json`, dengan:
- Vercel Node.js Functions untuk API.
- Vercel Static untuk penyajian frontend publik.

## 👩‍💻 Developer

**Repository:** [lndalsaa/SIPETA](https://github.com/lndalsaa/SIPETA)

---

<p align="center">
  Developed for digital transformation of population information services in Tasikmalaya City.
</p>
