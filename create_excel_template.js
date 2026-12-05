const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const sampleData = [
  {
    nama: "Cihideung", tahun: 2026, semester: 1, latitude: -7.3323, longitude: 108.2142, luas_wilayah: 5.45,
    jumlah_penduduk: 75790, jumlah_kk: 26140, laki_laki: 38280, perempuan: 37510, wajib_ktp: 56480, kia_pemilik: 9290,
    pendidikan_sd: 32850, pendidikan_smp: 13460, pendidikan_sma: 23070, pendidikan_diploma: 1550, pendidikan_sarjana: 4575, pendidikan_pascasarjana: 285,
    usia_balita: 4550, usia_anak: 12160, usia_remaja: 6390, usia_dewasa: 42770, usia_lansia: 9920
  },
  {
    nama: "Cipedes", tahun: 2026, semester: 1, latitude: -7.3168, longitude: 108.2145, luas_wilayah: 9.04,
    jumlah_penduduk: 86470, jumlah_kk: 29510, laki_laki: 43990, perempuan: 42480, wajib_ktp: 63990, kia_pemilik: 10700,
    pendidikan_sd: 38790, pendidikan_smp: 14590, pendidikan_sma: 24460, pendidikan_diploma: 2080, pendidikan_sarjana: 6020, pendidikan_pascasarjana: 530,
    usia_balita: 5520, usia_anak: 14070, usia_remaja: 7050, usia_dewasa: 48770, usia_lansia: 11060
  },
  {
    nama: "Tawang", tahun: 2026, semester: 1, latitude: -7.3329, longitude: 108.2285, luas_wilayah: 6.90,
    jumlah_penduduk: 65770, jumlah_kk: 23285, laki_laki: 32890, perempuan: 32880, wajib_ktp: 49645, kia_pemilik: 8240,
    pendidikan_sd: 24920, pendidikan_smp: 10340, pendidikan_sma: 20600, pendidikan_diploma: 2250, pendidikan_sarjana: 6860, pendidikan_pascasarjana: 800,
    usia_balita: 3755, usia_anak: 10090, usia_remaja: 5520, usia_dewasa: 36915, usia_lansia: 9490
  },
  {
    nama: "Indihiang", tahun: 2026, semester: 1, latitude: -7.3015, longitude: 108.1985, luas_wilayah: 10.89,
    jumlah_penduduk: 63620, jumlah_kk: 21310, laki_laki: 32120, perempuan: 31500, wajib_ktp: 46270, kia_pemilik: 9980,
    pendidikan_sd: 28480, pendidikan_smp: 10640, pendidikan_sma: 17740, pendidikan_diploma: 1720, pendidikan_sarjana: 4630, pendidikan_pascasarjana: 410,
    usia_balita: 4340, usia_anak: 10870, usia_remaja: 5245, usia_dewasa: 35920, usia_lansia: 7245
  },
  {
    nama: "Kawalu", tahun: 2026, semester: 1, latitude: -7.3804, longitude: 108.2045, luas_wilayah: 41.59,
    jumlah_penduduk: 106230, jumlah_kk: 35030, laki_laki: 54650, perempuan: 51580, wajib_ktp: 77580, kia_pemilik: 13180,
    pendidikan_sd: 59255, pendidikan_smp: 20760, pendidikan_sma: 20235, pendidikan_diploma: 1445, pendidikan_sarjana: 4195, pendidikan_pascasarjana: 340,
    usia_balita: 7430, usia_anak: 17690, usia_remaja: 8680, usia_dewasa: 60495, usia_lansia: 11935
  },
  {
    nama: "Cibeureum", tahun: 2026, semester: 1, latitude: -7.3512, longitude: 108.2562, luas_wilayah: 18.61,
    jumlah_penduduk: 75350, jumlah_kk: 25650, laki_laki: 38140, perempuan: 37210, wajib_ktp: 55570, kia_pemilik: 10095,
    pendidikan_sd: 38115, pendidikan_smp: 13745, pendidikan_sma: 17120, pendidikan_diploma: 1400, pendidikan_sarjana: 4575, pendidikan_pascasarjana: 395,
    usia_balita: 5180, usia_anak: 12165, usia_remaja: 5845, usia_dewasa: 42200, usia_lansia: 9960
  },
  {
    nama: "Tamansari", tahun: 2026, semester: 1, latitude: -7.3828, longitude: 108.2435, luas_wilayah: 36.76,
    jumlah_penduduk: 86700, jumlah_kk: 28010, laki_laki: 44290, perempuan: 42410, wajib_ktp: 62275, kia_pemilik: 13590,
    pendidikan_sd: 50480, pendidikan_smp: 15920, pendidikan_sma: 15515, pendidikan_diploma: 1015, pendidikan_sarjana: 3500, pendidikan_pascasarjana: 270,
    usia_balita: 6775, usia_anak: 14775, usia_remaja: 7005, usia_dewasa: 49155, usia_lansia: 8990
  },
  {
    nama: "Mangkubumi", tahun: 2026, semester: 1, latitude: -7.3485, longitude: 108.1885, luas_wilayah: 24.17,
    jumlah_penduduk: 105410, jumlah_kk: 35180, laki_laki: 53425, perempuan: 51985, wajib_ktp: 77225, kia_pemilik: 15360,
    pendidikan_sd: 53545, pendidikan_smp: 19075, pendidikan_sma: 24650, pendidikan_diploma: 2000, pendidikan_sarjana: 5690, pendidikan_pascasarjana: 450,
    usia_balita: 7170, usia_anak: 17510, usia_remaja: 8775, usia_dewasa: 59760, usia_lansia: 12195
  },
  {
    nama: "Bungursari", tahun: 2026, semester: 1, latitude: -7.2995, longitude: 108.1785, luas_wilayah: 17.57,
    jumlah_penduduk: 67220, jumlah_kk: 22000, laki_laki: 34180, perempuan: 33040, wajib_ktp: 48020, kia_pemilik: 10280,
    pendidikan_sd: 36095, pendidikan_smp: 11165, pendidikan_sma: 15165, pendidikan_diploma: 1175, pendidikan_sarjana: 3355, pendidikan_pascasarjana: 265,
    usia_balita: 5040, usia_anak: 11835, usia_remaja: 5475, usia_dewasa: 37810, usia_lansia: 7060
  },
  {
    nama: "Purbaratu", tahun: 2026, semester: 1, latitude: -7.3225, longitude: 108.2485, luas_wilayah: 12.16,
    jumlah_penduduk: 48050, jumlah_kk: 16440, laki_laki: 24490, perempuan: 23560, wajib_ktp: 35360, kia_pemilik: 7410,
    pendidikan_sd: 25935, pendidikan_smp: 8105, pendidikan_sma: 11190, pendidikan_diploma: 680, pendidikan_sarjana: 1998, pendidikan_pascasarjana: 142,
    usia_balita: 3314, usia_anak: 7828, usia_remaja: 3750, usia_dewasa: 26700, usia_lansia: 6458
  }
];

const worksheet = XLSX.utils.json_to_sheet(sampleData);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "DKB_2026_S1");

const targetDir = path.join(__dirname, 'admin_dashboard', 'public');

// 1. Save .xlsx template
const xlsxPath = path.join(targetDir, 'Template_Impor_DKB_Tasikmalaya.xlsx');
XLSX.writeFile(workbook, xlsxPath);
console.log('Generated:', xlsxPath);

// 2. Save .csv template
const csvContent = XLSX.utils.sheet_to_csv(worksheet);
const csvPath = path.join(targetDir, 'Template_Impor_DKB_Tasikmalaya.csv');
fs.writeFileSync(csvPath, csvContent, 'utf8');
console.log('Generated:', csvPath);
