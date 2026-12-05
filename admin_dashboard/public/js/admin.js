const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:8000' : '';

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Bind Sidebar Navigation Tab Toggles
  setupAdminNavigation();

  // Load Period Selector & Data Tables initially
  initPeriodSelectorAdmin();
  loadPelayananData();
  loadSurveiData();

  // Bind Modals Close buttons
  setupModals();

  // Bind Kecamatan Add and Form submit
  document.getElementById('btn-add-kec').addEventListener('click', openKecamatanAddModal);
  document.getElementById('form-kecamatan').addEventListener('submit', handleKecamatanSubmit);

  // Bind Excel Import Add and Form submit
  const btnImportExcel = document.getElementById('btn-import-excel');
  if (btnImportExcel) {
    btnImportExcel.addEventListener('click', openImportExcelModal);
  }
  const formImportExcel = document.getElementById('form-import-excel');
  if (formImportExcel) {
    formImportExcel.addEventListener('submit', handleImportExcelSubmit);
  }

  // Bind Pelayanan Add and Form submit
  document.getElementById('btn-add-srv').addEventListener('click', openPelayananAddModal);
  document.getElementById('form-pelayanan').addEventListener('submit', handlePelayananSubmit);

  // Bind Export CSV Button
  document.getElementById('btn-export-csv').addEventListener('click', exportSurveiAsCSV);

  // Bind Logout Button
  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', handleLogout);
  }
});

async function handleLogout(e) {
  e.preventDefault();
  if (confirm("Apakah Anda yakin ingin keluar dari panel admin?")) {
    try {
      const res = await fetch(`${API_BASE}/api/logout`, { method: 'POST' });
      if (res.ok) {
        window.location.href = 'login.html';
      } else {
        alert("Gagal logout.");
      }
    } catch (err) {
      alert("Koneksi error.");
    }
  }
}

// State storage
let listKecamatan = [];
let listPelayanan = [];
let listSurvei = [];
let currentAdminTahun = 2025;
let currentAdminSemester = 2;

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

// 1. Sidebar tab switching engine
function setupAdminNavigation() {
  const tabs = document.querySelectorAll('.admin-nav-item');
  const sections = document.querySelectorAll('.admin-content-section');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      sections.forEach(sec => sec.classList.remove('active'));
      const targetId = tab.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
    });
  });
}

// 2. Modal toggling handlers
function setupModals() {
  const modals = document.querySelectorAll('.modal');
  const closeButtons = document.querySelectorAll('.modal-close-btn');

  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modals.forEach(m => m.style.display = 'none');
    });
  });

  window.addEventListener('click', (e) => {
    modals.forEach(m => {
      if (e.target === m) {
        m.style.display = 'none';
      }
    });
  });
}

// 3. --- KECAMATAN MANAGEMENT (CRUD PERIODE & EXCEL IMPORT) ---

async function initPeriodSelectorAdmin() {
  const selectPeriode = document.getElementById('select-periode-admin');
  if (!selectPeriode) {
    loadKecamatanData();
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/periode`);
    const periods = await res.json();

    if (periods && periods.length > 0) {
      selectPeriode.innerHTML = periods.map(p => 
        `<option value="${p.tahun}-${p.semester}">${p.label}</option>`
      ).join('');

      currentAdminTahun = periods[0].tahun;
      currentAdminSemester = periods[0].semester;
      loadKecamatanData(currentAdminTahun, currentAdminSemester);

      selectPeriode.addEventListener('change', (e) => {
        const [tahun, semester] = e.target.value.split('-');
        currentAdminTahun = parseInt(tahun);
        currentAdminSemester = parseInt(semester);
        loadKecamatanData(currentAdminTahun, currentAdminSemester);
      });
    } else {
      selectPeriode.innerHTML = `<option value="2025-2">DKB Tahun 2025 Semester 02</option>`;
      loadKecamatanData(2025, 2);
    }
  } catch (err) {
    console.error("Error loading periods for admin:", err);
    loadKecamatanData(2025, 2);
  }
}

async function loadKecamatanData(tahun, semester) {
  const tblBody = document.getElementById('tbl-kec-body');
  tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Memuat data wilayah...</td></tr>';
  
  try {
    const t = tahun || currentAdminTahun;
    const s = semester || currentAdminSemester;

    const res = await fetch(`${API_BASE}/api/kecamatan?tahun=${t}&semester=${s}`);
    listKecamatan = await res.json();

    if (listKecamatan.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data kecamatan untuk periode ini.</td></tr>';
      return;
    }

    tblBody.innerHTML = '';
    listKecamatan.forEach(k => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-weight: 700; color: var(--celtic-blue);">Kec. ${k.nama}</td>
        <td style="text-align: right;">${formatNumber(k.jumlah_penduduk)}</td>
        <td style="text-align: right;">${formatNumber(k.jumlah_kk)}</td>
        <td style="text-align: right;">${k.luas_wilayah}</td>
        <td style="font-size: 0.85rem; font-family: monospace;">${k.latitude}, ${k.longitude}</td>
        <td style="text-align: center;">
          <div class="action-buttons" style="justify-content: center;">
            <button onclick="openKecamatanEditModal(${k.id})" class="btn btn-secondary btn-sm" style="padding: 6px 12px; color: var(--celtic-blue);"><i data-lucide="edit-3" style="width:12px; height:12px;"></i> Edit</button>
            <button onclick="deleteKecamatan(${k.id}, '${k.nama}')" class="btn btn-danger btn-sm" style="padding: 6px 12px;"><i data-lucide="trash-2" style="width:12px; height:12px;"></i> Hapus</button>
          </div>
        </td>
      `;
      tblBody.appendChild(row);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    console.error("Error loading kecamatan admin list:", error);
    tblBody.innerHTML = '<tr><td colspan="6" class="text-center" style="color:#d93838;">Gagal memuat data.</td></tr>';
  }
}

function openKecamatanAddModal() {
  document.getElementById('form-kecamatan').reset();
  document.getElementById('kec-id').value = '';
  document.getElementById('kec-tahun').value = currentAdminTahun;
  document.getElementById('kec-semester').value = currentAdminSemester;
  document.getElementById('modal-kec-title').innerText = `Tambah Data Wilayah (DKB ${currentAdminTahun} Sem 0${currentAdminSemester})`;
  document.getElementById('modal-kecamatan').style.display = 'flex';
  
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function openImportExcelModal() {
  document.getElementById('form-import-excel').reset();
  document.getElementById('import-tahun').value = 2026;
  document.getElementById('import-semester').value = 1;
  document.getElementById('modal-import-excel').style.display = 'flex';
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function handleImportExcelSubmit(e) {
  e.preventDefault();
  const fileInput = document.getElementById('file-excel-input');
  if (!fileInput.files || fileInput.files.length === 0) {
    alert("Silakan pilih berkas Excel atau CSV terlebih dahulu.");
    return;
  }

  const file = fileInput.files[0];
  const tahun = document.getElementById('import-tahun').value;
  const semester = document.getElementById('import-semester').value;

  const formData = new FormData();
  formData.append('excel_file', file);
  formData.append('tahun', tahun);
  formData.append('semester', semester);

  try {
    const res = await fetch(`${API_BASE}/api/kecamatan/import`, {
      method: 'POST',
      body: formData
    });

    const result = await res.json();
    if (res.ok && result.success) {
      alert(result.message);
      document.getElementById('modal-import-excel').style.display = 'none';

      // Refresh periods dropdown and load the imported period
      await initPeriodSelectorAdmin();
      const selectPeriode = document.getElementById('select-periode-admin');
      if (selectPeriode) {
        selectPeriode.value = `${tahun}-${semester}`;
        currentAdminTahun = parseInt(tahun);
        currentAdminSemester = parseInt(semester);
        loadKecamatanData(currentAdminTahun, currentAdminSemester);
      }
    } else {
      alert(`Gagal mengimpor: ${result.error || 'Format berkas tidak sesuai.'}`);
    }
  } catch (err) {
    console.error("Error importing Excel:", err);
    alert("Terjadi kesalahan koneksi saat mengunggah berkas Excel.");
  }
}

async function openKecamatanEditModal(id) {
  try {
    const res = await fetch(`${API_BASE}/api/kecamatan/${id}`);
    const k = await res.json();

    document.getElementById('kec-id').value = k.id;
    document.getElementById('kec-nama').value = k.nama;
    document.getElementById('kec-tahun').value = k.tahun || currentAdminTahun;
    document.getElementById('kec-semester').value = k.semester || currentAdminSemester;
    document.getElementById('kec-lat').value = k.latitude;
    document.getElementById('kec-lng').value = k.longitude;
    document.getElementById('kec-luas').value = k.luas_wilayah;
    document.getElementById('kec-penduduk').value = k.jumlah_penduduk;
    document.getElementById('kec-kk').value = k.jumlah_kk;
    document.getElementById('kec-laki').value = k.laki_laki;
    document.getElementById('kec-perempuan').value = k.perempuan;
    document.getElementById('kec-wajib-ktp').value = k.wajib_ktp;
    document.getElementById('kec-kia').value = k.kia_pemilik;
    
    // Edu levels
    document.getElementById('kec-edu-sd').value = k.pendidikan_sd;
    document.getElementById('kec-edu-smp').value = k.pendidikan_smp;
    document.getElementById('kec-edu-sma').value = k.pendidikan_sma;
    document.getElementById('kec-edu-dip').value = k.pendidikan_diploma;
    document.getElementById('kec-edu-s1').value = k.pendidikan_sarjana;
    document.getElementById('kec-edu-s2').value = k.pendidikan_pascasarjana;

    // Age groups
    document.getElementById('kec-usia-balita').value = k.usia_balita;
    document.getElementById('kec-usia-anak').value = k.usia_anak;
    document.getElementById('kec-usia-remaja').value = k.usia_remaja;
    document.getElementById('kec-usia-dewasa').value = k.usia_dewasa;
    document.getElementById('kec-usia-lansia').value = k.usia_lansia;

    document.getElementById('modal-kec-title').innerText = `Edit Data Kecamatan: ${k.nama} (DKB ${k.tahun} Sem 0${k.semester})`;
    document.getElementById('modal-kecamatan').style.display = 'flex';

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    alert("Gagal memuat rincian data wilayah.");
  }
}

async function handleKecamatanSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('kec-id').value;
  const payload = {
    nama: document.getElementById('kec-nama').value,
    tahun: parseInt(document.getElementById('kec-tahun').value),
    semester: parseInt(document.getElementById('kec-semester').value),
    latitude: parseFloat(document.getElementById('kec-lat').value),
    longitude: parseFloat(document.getElementById('kec-lng').value),
    luas_wilayah: parseFloat(document.getElementById('kec-luas').value),
    jumlah_penduduk: parseInt(document.getElementById('kec-penduduk').value),
    jumlah_kk: parseInt(document.getElementById('kec-kk').value),
    laki_laki: parseInt(document.getElementById('kec-laki').value),
    perempuan: parseInt(document.getElementById('kec-perempuan').value),
    wajib_ktp: parseInt(document.getElementById('kec-wajib-ktp').value),
    kia_pemilik: parseInt(document.getElementById('kec-kia').value),

    pendidikan_sd: parseInt(document.getElementById('kec-edu-sd').value),
    pendidikan_smp: parseInt(document.getElementById('kec-edu-smp').value),
    pendidikan_sma: parseInt(document.getElementById('kec-edu-sma').value),
    pendidikan_diploma: parseInt(document.getElementById('kec-edu-dip').value),
    pendidikan_sarjana: parseInt(document.getElementById('kec-edu-s1').value),
    pendidikan_pascasarjana: parseInt(document.getElementById('kec-edu-s2').value),

    usia_balita: parseInt(document.getElementById('kec-usia-balita').value),
    usia_anak: parseInt(document.getElementById('kec-usia-anak').value),
    usia_remaja: parseInt(document.getElementById('kec-usia-remaja').value),
    usia_dewasa: parseInt(document.getElementById('kec-usia-dewasa').value),
    usia_lansia: parseInt(document.getElementById('kec-usia-lansia').value)
  };

  const url = id ? `${API_BASE}/api/kecamatan/${id}` : `${API_BASE}/api/kecamatan`;
  const method = id ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert(id ? 'Data kecamatan berhasil diperbarui!' : 'Data kecamatan baru berhasil ditambahkan!');
      document.getElementById('modal-kecamatan').style.display = 'none';
      await initPeriodSelectorAdmin();
      loadKecamatanData(payload.tahun, payload.semester);
    } else {
      const err = await res.json();
      alert(`Gagal menyimpan: ${err.error || 'Terjadi kesalahan'}`);
    }
  } catch (error) {
    alert("Terjadi kesalahan koneksi server.");
  }
}

async function deleteKecamatan(id, nama) {
  if (confirm(`Apakah Anda yakin ingin menghapus data wilayah Kec. ${nama}?`)) {
    try {
      const res = await fetch(`${API_BASE}/api/kecamatan/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert(`Data Kec. ${nama} berhasil dihapus.`);
        loadKecamatanData(currentAdminTahun, currentAdminSemester);
      } else {
        alert("Gagal menghapus data kecamatan.");
      }
    } catch (error) {
      alert("Error koneksi server.");
    }
  }
}


// 4. --- SERVICES CONFIGURATION (CRUD) ---

async function loadPelayananData() {
  const tblBody = document.getElementById('tbl-srv-body');
  tblBody.innerHTML = '<tr><td colspan="5" class="text-center">Memuat data pelayanan...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/api/pelayanan`);
    listPelayanan = await res.json();

    if (listPelayanan.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada data panduan pelayanan.</td></tr>';
      return;
    }

    tblBody.innerHTML = '';
    listPelayanan.forEach(p => {
      const reqCount = Array.isArray(p.persyaratan) ? p.persyaratan.length : 0;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-weight: 700; color: var(--dark-brown);">${p.nama_layanan}</td>
        <td>${p.estimasi_waktu}</td>
        <td><span class="badge" style="background: rgba(46, 204, 113, 0.15); color: #27ae60; padding: 4px 8px; border-radius: 4px; font-weight: 700;">${p.biaya}</span></td>
        <td>${reqCount} Dokumen Persyaratan</td>
        <td style="text-align: center;">
          <div class="action-buttons" style="justify-content: center;">
            <button onclick="openPelayananEditModal(${p.id})" class="btn btn-secondary btn-sm" style="padding: 6px 12px; color: var(--celtic-blue);"><i data-lucide="edit-3" style="width:12px; height:12px;"></i> Edit</button>
            <button onclick="deletePelayanan(${p.id}, '${p.nama_layanan}')" class="btn btn-danger btn-sm" style="padding: 6px 12px;"><i data-lucide="trash-2" style="width:12px; height:12px;"></i> Hapus</button>
          </div>
        </td>
      `;
      tblBody.appendChild(row);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    console.error("Error loading pelayanan admin list:", error);
    tblBody.innerHTML = '<tr><td colspan="5" class="text-center" style="color:#d93838;">Gagal memuat data.</td></tr>';
  }
}

function openPelayananAddModal() {
  document.getElementById('form-pelayanan').reset();
  document.getElementById('srv-id').value = '';
  document.getElementById('modal-srv-title').innerText = 'Tambah Panduan Layanan Publik';
  document.getElementById('modal-pelayanan').style.display = 'flex';

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function openPelayananEditModal(id) {
  try {
    const res = await fetch(`${API_BASE}/api/pelayanan/${id}`);
    const p = await res.json();

    document.getElementById('srv-id').value = p.id;
    document.getElementById('srv-nama').value = p.nama_layanan;
    document.getElementById('srv-waktu').value = p.estimasi_waktu;
    document.getElementById('srv-lokasi').value = p.lokasi;
    document.getElementById('srv-biaya').value = p.biaya;

    document.getElementById('srv-persyaratan').value = Array.isArray(p.persyaratan) ? p.persyaratan.join('\n') : '';
    document.getElementById('srv-alur').value = Array.isArray(p.alur_proses) ? p.alur_proses.join('\n') : '';

    document.getElementById('modal-srv-title').innerText = `Edit Layanan: ${p.nama_layanan}`;
    document.getElementById('modal-pelayanan').style.display = 'flex';

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    alert("Gagal memuat rincian pelayanan.");
  }
}

async function handlePelayananSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('srv-id').value;
  const persyaratanText = document.getElementById('srv-persyaratan').value;
  const alurText = document.getElementById('srv-alur').value;

  const payload = {
    nama_layanan: document.getElementById('srv-nama').value,
    estimasi_waktu: document.getElementById('srv-waktu').value,
    lokasi: document.getElementById('srv-lokasi').value,
    biaya: document.getElementById('srv-biaya').value,
    persyaratan: persyaratanText.split('\n').map(s => s.trim()).filter(s => s.length > 0),
    alur_proses: alurText.split('\n').map(s => s.trim()).filter(s => s.length > 0)
  };

  const url = id ? `${API_BASE}/api/pelayanan/${id}` : `${API_BASE}/api/pelayanan`;
  const method = id ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert(id ? 'Panduan pelayanan berhasil diperbarui!' : 'Panduan pelayanan baru berhasil ditambahkan!');
      document.getElementById('modal-pelayanan').style.display = 'none';
      loadPelayananData();
    } else {
      const err = await res.json();
      alert(`Gagal menyimpan: ${err.error || 'Terjadi kesalahan'}`);
    }
  } catch (error) {
    alert("Terjadi kesalahan koneksi server.");
  }
}

async function deletePelayanan(id, nama) {
  if (confirm(`Apakah Anda yakin ingin menghapus layanan "${nama}"?`)) {
    try {
      const res = await fetch(`${API_BASE}/api/pelayanan/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert(`Layanan "${nama}" berhasil dihapus.`);
        loadPelayananData();
      } else {
        alert("Gagal menghapus layanan.");
      }
    } catch (error) {
      alert("Error koneksi server.");
    }
  }
}


// 5. --- SURVEY LOGS & CSV EXPORT ---

async function loadSurveiData() {
  const tblBody = document.getElementById('tbl-survei-body');
  tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Memuat data kuesioner survei...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/api/survei`);
    listSurvei = await res.json();

    if (listSurvei.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada kuesioner survei masuk.</td></tr>';
      return;
    }

    tblBody.innerHTML = '';
    listSurvei.forEach((s, idx) => {
      const tglFormatted = s.tanggal ? new Date(s.tanggal).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }) : '-';

      const stars = '★'.repeat(s.nilai_kepuasan) + '☆'.repeat(5 - s.nilai_kepuasan);

      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-size: 0.85rem;">${tglFormatted}</td>
        <td style="font-weight: 700; color: var(--dark-brown);">${s.nama_responden || 'Anonim'}</td>
        <td style="font-size: 0.85rem; font-family: monospace;">${s.nik || '-'}</td>
        <td style="font-weight: 600; color: var(--celtic-blue);">${s.nama_layanan || 'Layanan Umum'}</td>
        <td style="color: #f39c12; font-weight: 700; font-size: 1.05rem;">${stars} (${s.nilai_kepuasan})</td>
        <td style="font-size: 0.85rem; max-width: 250px;">"${s.saran || '-'}"</td>
      `;
      tblBody.appendChild(row);
    });

  } catch (error) {
    console.error("Error loading survei logs:", error);
    tblBody.innerHTML = '<tr><td colspan="6" class="text-center" style="color:#d93838;">Gagal memuat kuesioner.</td></tr>';
  }
}

function exportSurveiAsCSV() {
  if (!listSurvei || listSurvei.length === 0) {
    alert("Tidak ada data survei untuk diekspor!");
    return;
  }

  const headers = ["ID", "Tanggal", "Nama Responden", "NIK", "Email", "Layanan", "Nilai Skor (1-5)", "Saran / Masukan"];
  const rows = listSurvei.map(s => [
    s.id,
    `"${s.tanggal || ''}"`,
    `"${s.nama_responden || ''}"`,
    `"${s.nik || ''}"`,
    `"${s.email || ''}"`,
    `"${s.nama_layanan || ''}"`,
    s.nilai_kepuasan,
    `"${(s.saran || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
    + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Laporan_Survei_IKM_Disdukcapil_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
