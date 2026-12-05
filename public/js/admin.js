const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Bind Sidebar Navigation Tab Toggles
  setupAdminNavigation();

  // Load Data Tables initially
  loadKecamatanData();
  loadPelayananData();
  loadSurveiData();

  // Bind Modals Close buttons
  setupModals();

  // Bind Kecamatan Add and Form submit
  document.getElementById('btn-add-kec').addEventListener('click', openKecamatanAddModal);
  document.getElementById('form-kecamatan').addEventListener('submit', handleKecamatanSubmit);

  // Bind Pelayanan Add and Form submit
  document.getElementById('btn-add-srv').addEventListener('click', openPelayananAddModal);
  document.getElementById('form-pelayanan').addEventListener('submit', handlePelayananSubmit);

  // Bind Export CSV Button
  document.getElementById('btn-export-csv').addEventListener('click', exportSurveiAsCSV);
});

// State storage
let listKecamatan = [];
let listPelayanan = [];
let listSurvei = [];

// Helper to format numbers with commas
function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

// 1. Sidebar tab switching engine
function setupAdminNavigation() {
  const tabs = document.querySelectorAll('.admin-nav-item');
  const sections = document.querySelectorAll('.admin-content-section');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active from all tabs
      tabs.forEach(t => t.classList.remove('active'));
      // Add active to current tab
      tab.classList.add('active');

      // Hide all sections
      sections.forEach(sec => sec.classList.remove('active'));
      // Show targeted section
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

  // Close when clicking outside content area
  window.addEventListener('click', (e) => {
    modals.forEach(m => {
      if (e.target === m) {
        m.style.display = 'none';
      }
    });
  });
}

// 3. --- KECAMATAN MANAGEMENT (CRUD) ---

async function loadKecamatanData() {
  const tblBody = document.getElementById('tbl-kec-body');
  tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Memuat data wilayah...</td></tr>';
  
  try {
    const res = await fetch(`${API_BASE}/api/kecamatan`);
    listKecamatan = await res.json();

    if (listKecamatan.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Tidak ada data kecamatan.</td></tr>';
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
  document.getElementById('modal-kec-title').innerText = 'Tambah Data Wilayah Kecamatan';
  document.getElementById('modal-kecamatan').style.display = 'flex';
  
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function openKecamatanEditModal(id) {
  try {
    const res = await fetch(`${API_BASE}/api/kecamatan/${id}`);
    const k = await res.json();

    document.getElementById('kec-id').value = k.id;
    document.getElementById('kec-nama').value = k.nama;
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

    document.getElementById('modal-kec-title').innerText = `Edit Data Kecamatan: ${k.nama}`;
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

  const isUpdate = !!id;
  const url = isUpdate ? `${API_BASE}/api/kecamatan/${id}` : `${API_BASE}/api/kecamatan`;
  const method = isUpdate ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      document.getElementById('modal-kecamatan').style.display = 'none';
      loadKecamatanData();
    } else {
      const err = await res.json();
      alert(`Gagal menyimpan data wilayah: ${err.error || 'Server error'}`);
    }
  } catch (error) {
    alert("Koneksi gagal. Silakan coba lagi.");
  }
}

async function deleteKecamatan(id, name) {
  if (!confirm(`Apakah Anda yakin ingin menghapus seluruh data demografi wilayah Kecamatan ${name}?`)) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/kecamatan/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadKecamatanData();
    } else {
      alert("Gagal menghapus kecamatan.");
    }
  } catch (error) {
    alert("Koneksi error.");
  }
}

// 4. --- SERVICES MANAGEMENT (CRUD) ---

async function loadPelayananData() {
  const tblBody = document.getElementById('tbl-srv-body');
  tblBody.innerHTML = '<tr><td colspan="5" class="text-center">Memuat panduan layanan...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/api/pelayanan`);
    listPelayanan = await res.json();

    if (listPelayanan.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="5" class="text-center">Tidak ada panduan pelayanan dikonfigurasi.</td></tr>';
      return;
    }

    tblBody.innerHTML = '';
    listPelayanan.forEach(p => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-weight: 700; color: var(--dark-brown);">${p.nama_layanan}</td>
        <td>${p.estimasi_waktu}</td>
        <td style="color: #647b19; font-weight: 700;">${p.biaya}</td>
        <td style="font-size: 0.9rem;">${p.lokasi}</td>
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
    console.error("Error loading pelayanan list:", error);
    tblBody.innerHTML = '<tr><td colspan="5" class="text-center" style="color:#d93838;">Gagal memuat data pelayanan.</td></tr>';
  }
}

function openPelayananAddModal() {
  document.getElementById('form-pelayanan').reset();
  document.getElementById('srv-id').value = '';
  document.getElementById('modal-srv-title').innerText = 'Tambah Panduan Layanan';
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
    document.getElementById('srv-biaya').value = p.biaya;
    document.getElementById('srv-lokasi').value = p.lokasi;

    // Join arrays with newlines for textareas
    document.getElementById('srv-persyaratan').value = p.persyaratan.join('\n');
    document.getElementById('srv-alur').value = p.alur_proses.join('\n');

    document.getElementById('modal-srv-title').innerText = `Edit Panduan Layanan: ${p.nama_layanan}`;
    document.getElementById('modal-pelayanan').style.display = 'flex';

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    alert("Gagal memuat rincian panduan pelayanan.");
  }
}

async function handlePelayananSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('srv-id').value;

  // Split textareas by lines and filter empty elements
  const reqLines = document.getElementById('srv-persyaratan').value
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const alurLines = document.getElementById('srv-alur').value
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  const payload = {
    nama_layanan: document.getElementById('srv-nama').value,
    estimasi_waktu: document.getElementById('srv-waktu').value,
    biaya: document.getElementById('srv-biaya').value,
    lokasi: document.getElementById('srv-lokasi').value,
    persyaratan: reqLines,
    alur_proses: alurLines
  };

  const isUpdate = !!id;
  const url = isUpdate ? `${API_BASE}/api/pelayanan/${id}` : `${API_BASE}/api/pelayanan`;
  const method = isUpdate ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      document.getElementById('modal-pelayanan').style.display = 'none';
      loadPelayananData();
    } else {
      const err = await res.json();
      alert(`Gagal menyimpan panduan: ${err.error || 'Server error'}`);
    }
  } catch (error) {
    alert("Koneksi gagal.");
  }
}

async function deletePelayanan(id, name) {
  if (!confirm(`Apakah Anda yakin ingin menghapus seluruh panduan pelayanan "${name}"?`)) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/pelayanan/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadPelayananData();
    } else {
      alert("Gagal menghapus layanan.");
    }
  } catch (error) {
    alert("Koneksi error.");
  }
}

// 5. --- SURVEY RESPONDENTS MANAGEMENT ---

async function loadSurveiData() {
  const tblBody = document.getElementById('tbl-surv-body');
  tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Memuat laporan kuesioner...</td></tr>';

  try {
    const res = await fetch(`${API_BASE}/api/survei`);
    listSurvei = await res.json();

    if (listSurvei.length === 0) {
      tblBody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada survei yang masuk dari masyarakat.</td></tr>';
      return;
    }

    tblBody.innerHTML = '';
    listSurvei.forEach(s => {
      // Score representation
      let scoreHTML = '';
      const smileys = ['😠', '🙁', '😐', '🙂', '😀'];
      const scoreStr = smileys[s.nilai_kepuasan - 1] || '😐';
      scoreHTML = `<span style="font-size:1.15rem; cursor:help;" title="${s.nilai_kepuasan}/5">${scoreStr} <strong style="font-size:0.95rem;">${s.nilai_kepuasan}</strong></span>`;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-weight: 700; color: var(--dark-brown);">${s.nama_responden}</td>
        <td style="font-size:0.85rem; font-family: monospace;">${s.nik || '-'}</td>
        <td style="font-weight: 500;">${s.nama_layanan || 'Layanan Dihapus'}</td>
        <td style="text-align: center;">${scoreHTML}</td>
        <td style="font-size: 0.85rem; max-width: 250px; line-height: 1.3;">${s.saran || '<em style="color:#aaa;">Tidak ada saran</em>'}</td>
        <td style="text-align: center;">
          <button onclick="deleteSurvei(${s.id})" class="btn btn-danger btn-sm" style="padding: 6px 12px;"><i data-lucide="trash-2" style="width:12px; height:12px;"></i></button>
        </td>
      `;
      tblBody.appendChild(row);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

  } catch (error) {
    console.error("Error loading survey rows:", error);
    tblBody.innerHTML = '<tr><td colspan="6" class="text-center" style="color:#d93838;">Gagal memuat log kuesioner.</td></tr>';
  }
}

async function deleteSurvei(id) {
  if (!confirm("Apakah Anda yakin ingin menghapus data respons survei ini dari riwayat audit?")) {
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/survei/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadSurveiData();
    } else {
      alert("Gagal menghapus entri survei.");
    }
  } catch (error) {
    alert("Koneksi error.");
  }
}

// 6. CSV exporting logic
function exportSurveiAsCSV() {
  if (listSurvei.length === 0) {
    alert("Tidak ada rekaman survei untuk diekspor.");
    return;
  }

  // Define headers
  const csvHeaders = ["ID", "Nama Responden", "Email", "NIK", "Layanan Dinilai", "Skor Kepuasan", "Saran Masukan", "Tanggal Pengisian"];
  
  // Map rows
  const csvRows = listSurvei.map(s => {
    return [
      s.id,
      `"${s.nama_responden.replace(/"/g, '""')}"`,
      `"${s.email.replace(/"/g, '""')}"`,
      `"${s.nik.replace(/"/g, '""')}"`,
      `"${(s.nama_layanan || 'N/A').replace(/"/g, '""')}"`,
      s.nilai_kepuasan,
      `"${(s.saran || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${s.tanggal}"`
    ];
  });

  // Combine headers and rows
  const csvString = [csvHeaders.join(","), ...csvRows.map(row => row.join(","))].join("\n");
  
  // Trigger download
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", url);
  downloadAnchor.setAttribute("download", `Laporan_Survei_IKM_Disdukcapil_Tasikmalaya_2025.csv`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
