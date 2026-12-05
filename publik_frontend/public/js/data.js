const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

let kecamatanData = [];
let filteredData = [];
let viewMode = 'grid'; // 'grid' or 'table'
let selectedCategory = 'semua';
let selectedKecamatanFilter = 'semua';
let searchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Fetch initial data & periods
  initPeriodSelectorData();

  // Setup event listeners
  document.getElementById('search-kecamatan').addEventListener('input', handleSearch);
  document.getElementById('filter-kategori').addEventListener('change', handleCategoryChange);
  
  const gridBtn = document.getElementById('view-grid-btn');
  const tableBtn = document.getElementById('view-table-btn');
  
  gridBtn.addEventListener('click', () => setViewMode('grid'));
  tableBtn.addEventListener('click', () => setViewMode('table'));

  document.getElementById('export-json-btn').addEventListener('click', exportDataAsJSON);
});

async function initPeriodSelectorData() {
  const selectPeriode = document.getElementById('select-periode');
  if (!selectPeriode) {
    fetchKecamatanData();
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/periode`);
    const periods = await res.json();

    if (periods && periods.length > 0) {
      selectPeriode.innerHTML = periods.map(p => 
        `<option value="${p.tahun}-${p.semester}">${p.label}</option>`
      ).join('');

      const [initTahun, initSem] = [periods[0].tahun, periods[0].semester];
      fetchKecamatanData(initTahun, initSem);

      selectPeriode.addEventListener('change', (e) => {
        const [tahun, semester] = e.target.value.split('-');
        fetchKecamatanData(tahun, semester);
      });
    } else {
      selectPeriode.innerHTML = `<option value="2025-2">DKB Tahun 2025 Semester 02</option>`;
      fetchKecamatanData(2025, 2);
    }
  } catch (err) {
    console.error("Error loading periods for data page:", err);
    fetchKecamatanData(2025, 2);
  }
}

async function fetchKecamatanData(tahun, semester) {
  try {
    let url = `${API_BASE}/api/kecamatan`;
    if (tahun && semester) {
      url += `?tahun=${tahun}&semester=${semester}`;
    }

    const res = await fetch(url);
    kecamatanData = await res.json();
    
    // Populate kecamatan dropdown selector options
    populateKecamatanDropdown(kecamatanData);

    filteredData = [...kecamatanData];
    applyFilters();
    render();
  } catch (error) {
    console.error("Error fetching kecamatan data directory:", error);
  }
}

function populateKecamatanDropdown(data) {
  const select = document.getElementById('select-kecamatan');
  select.innerHTML = '<option value="semua">Semua Kecamatan</option>';
  data.forEach(k => {
    const option = document.createElement('option');
    option.value = k.nama.toLowerCase();
    option.innerText = `Kecamatan ${k.nama}`;
    select.appendChild(option);
  });
  
  select.addEventListener('change', handleKecamatanSelectChange);
}

function handleKecamatanSelectChange(e) {
  selectedKecamatanFilter = e.target.value;
  applyFilters();
}

function handleSearch(e) {
  searchQuery = e.target.value.toLowerCase().trim();
  applyFilters();
}

function handleCategoryChange(e) {
  selectedCategory = e.target.value;
  render();
}

function setViewMode(mode) {
  viewMode = mode;
  const gridBtn = document.getElementById('view-grid-btn');
  const tableBtn = document.getElementById('view-table-btn');
  
  if (mode === 'grid') {
    gridBtn.className = 'btn btn-primary';
    tableBtn.className = 'btn btn-secondary';
    document.getElementById('data-grid-container').style.display = 'grid';
    document.getElementById('data-table-container').style.display = 'none';
  } else {
    gridBtn.className = 'btn btn-secondary';
    tableBtn.className = 'btn btn-primary';
    document.getElementById('data-grid-container').style.display = 'none';
    document.getElementById('data-table-container').style.display = 'block';
  }
  render();
}

function applyFilters() {
  filteredData = kecamatanData.filter(k => {
    const matchesSearch = k.nama.toLowerCase().includes(searchQuery);
    const matchesSelect = selectedKecamatanFilter === 'semua' || k.nama.toLowerCase() === selectedKecamatanFilter;
    return matchesSearch && matchesSelect;
  });
  render();
}

function render() {
  const gridContainer = document.getElementById('data-grid-container');
  const tableContainer = document.getElementById('data-table-container');
  const emptyState = document.getElementById('data-empty-state');

  if (filteredData.length === 0) {
    gridContainer.style.display = 'none';
    tableContainer.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  if (viewMode === 'grid') {
    gridContainer.style.display = 'grid';
    tableContainer.style.display = 'none';
    renderGridView();
  } else {
    gridContainer.style.display = 'none';
    tableContainer.style.display = 'block';
    renderTableView();
  }

  // Rerun lucide icons loader
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

// 1. Render Grid View Cards
function renderGridView() {
  const container = document.getElementById('data-grid-container');
  container.innerHTML = '';

  filteredData.forEach(k => {
    const density = Math.round(k.jumlah_penduduk / k.luas_wilayah);
    
    // Percentage variables
    const malePct = ((k.laki_laki / k.jumlah_penduduk) * 100).toFixed(1);
    const femalePct = ((k.perempuan / k.jumlah_penduduk) * 100).toFixed(1);
    const sexRatio = ((k.laki_laki / k.perempuan) * 100).toFixed(1);
    
    const ktpPct = ((k.wajib_ktp / k.jumlah_penduduk) * 100).toFixed(1);
    const kidsCount = k.usia_balita + k.usia_anak;
    const kiaPct = kidsCount > 0 ? ((k.kia_pemilik / kidsCount) * 100).toFixed(1) : 0;

    let detailsHTML = '';

    if (selectedCategory === 'semua' || selectedCategory === 'gender') {
      detailsHTML += `
        <div style="margin-top: 16px; border-top: 1px solid rgba(52, 59, 27, 0.08); padding-top: 16px;">
          <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">
            <span>Rasio Gender (${sexRatio})</span>
            <span>L: ${malePct}% | P: ${femalePct}%</span>
          </div>
          <div style="height: 8px; background: rgba(57, 113, 184, 0.2); border-radius: 4px; overflow: hidden; display: flex;">
            <div style="width: ${malePct}%; background: var(--celtic-blue); height: 100%;"></div>
            <div style="width: ${femalePct}%; background: var(--tea-green); height: 100%;"></div>
          </div>
        </div>
      `;
    }

    if (selectedCategory === 'semua' || selectedCategory === 'pendidikan') {
      const eduList = [
        { label: 'SD/MI', val: k.pendidikan_sd },
        { label: 'SMP/MTs', val: k.pendidikan_smp },
        { label: 'SMA/MA', val: k.pendidikan_sma },
        { label: 'Diploma', val: k.pendidikan_diploma },
        { label: 'Sarjana (S1)', val: k.pendidikan_sarjana },
        { label: 'Pascasarjana (S2/S3)', val: k.pendidikan_pascasarjana }
      ];

      detailsHTML += `
        <div style="margin-top: 16px; border-top: 1px solid rgba(52, 59, 27, 0.08); padding-top: 16px;">
          <h4 style="font-size: 0.8rem; font-weight: 800; margin-bottom: 10px; text-transform: uppercase; color: rgba(52, 59, 27, 0.5); letter-spacing: 0.5px;">Tingkat Pendidikan</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px;">
            ${eduList.map(edu => {
              const pct = ((edu.val / k.jumlah_penduduk) * 100).toFixed(1);
              return `
                <div style="font-size: 0.85rem;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
                    <span style="font-weight: 500; color: rgba(52, 59, 27, 0.8);">${edu.label}</span>
                    <span style="font-weight: 700;">${pct}%</span>
                  </div>
                  <div style="font-size: 0.75rem; color: rgba(52, 59, 27, 0.5);">${formatNumber(edu.val)} jiwa</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (selectedCategory === 'semua' || selectedCategory === 'usia') {
      const ageList = [
        { label: 'Balita (0-4)', val: k.usia_balita },
        { label: 'Anak (5-14)', val: k.usia_anak },
        { label: 'Remaja (15-19)', val: k.usia_remaja },
        { label: 'Dewasa (20-59)', val: k.usia_dewasa },
        { label: 'Lansia (60+)', val: k.usia_lansia }
      ];

      detailsHTML += `
        <div style="margin-top: 16px; border-top: 1px solid rgba(52, 59, 27, 0.08); padding-top: 16px;">
          <h4 style="font-size: 0.8rem; font-weight: 800; margin-bottom: 10px; text-transform: uppercase; color: rgba(52, 59, 27, 0.5); letter-spacing: 0.5px;">Kelompok Usia</h4>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${ageList.map(age => {
              const pct = ((age.val / k.jumlah_penduduk) * 100).toFixed(1);
              const barColor = age.label.startsWith('Balita') ? 'var(--vanilla)' : 
                               age.label.startsWith('Anak') ? 'var(--tea-green)' : 
                               age.label.startsWith('Dewasa') ? 'var(--celtic-blue)' : 'var(--dark-brown)';
              return `
                <div>
                  <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 2px;">
                    <span>${age.label}</span>
                    <span>${formatNumber(age.val)} (${pct}%)</span>
                  </div>
                  <div style="height: 6px; background: rgba(52, 59, 27, 0.08); border-radius: 3px; overflow: hidden;">
                    <div style="width: ${pct}%; background: ${barColor}; height: 100%;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (selectedCategory === 'semua' || selectedCategory === 'administrasi') {
      detailsHTML += `
        <div style="margin-top: 16px; border-top: 1px solid rgba(52, 59, 27, 0.08); padding-top: 16px;">
          <h4 style="font-size: 0.8rem; font-weight: 800; margin-bottom: 10px; text-transform: uppercase; color: rgba(52, 59, 27, 0.5); letter-spacing: 0.5px;">Kepatuhan Dokumen</h4>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 2px;">
                <span>KTP-el (${formatNumber(k.wajib_ktp)} Wajib)</span>
                <span>${ktpPct}%</span>
              </div>
              <div style="height: 6px; background: rgba(52, 59, 27, 0.08); border-radius: 3px; overflow: hidden;">
                <div style="width: ${ktpPct}%; background: var(--celtic-blue); height: 100%;"></div>
              </div>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; font-size: 0.8rem; font-weight: 600; margin-bottom: 2px;">
                <span>Kepemilikan KIA (${formatNumber(k.kia_pemilik)} Anak)</span>
                <span>${kiaPct}%</span>
              </div>
              <div style="height: 6px; background: rgba(52, 59, 27, 0.08); border-radius: 3px; overflow: hidden;">
                <div style="width: ${kiaPct}%; background: var(--tea-green); height: 100%;"></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const card = `
      <div class="glass-panel animate-fade-in">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
          <div>
            <span class="badge badge-info">Tasikmalaya</span>
            <h3 style="font-weight: 800; font-size: 1.5rem; margin-top: 4px; line-height: 1.2;">Kec. ${k.nama}</h3>
          </div>
          <div style="background: rgba(52, 59, 27, 0.05); padding: 6px 12px; border-radius: 8px; font-weight: 700; font-size: 0.8rem; text-align: right;">
            <div>${k.luas_wilayah} km²</div>
            <div style="font-size: 0.7rem; color: rgba(52, 59, 27, 0.5); font-weight: 600;">LUAS WILAYAH</div>
          </div>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div style="background: rgba(255,255,255,0.4); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(52, 59, 27, 0.05);">
            <div style="font-size: 0.75rem; color: rgba(52, 59, 27, 0.5); font-weight: 700; text-transform: uppercase;">Total Penduduk</div>
            <div style="font-size: 1.2rem; font-weight: 800; color: var(--celtic-blue);">${formatNumber(k.jumlah_penduduk)}</div>
            <div style="font-size: 0.7rem; color: rgba(52, 59, 27, 0.6); font-weight: 600;">${formatNumber(density)} jiwa/km²</div>
          </div>
          <div style="background: rgba(255,255,255,0.4); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(52, 59, 27, 0.05);">
            <div style="font-size: 0.75rem; color: rgba(52, 59, 27, 0.5); font-weight: 700; text-transform: uppercase;">Jumlah KK</div>
            <div style="font-size: 1.2rem; font-weight: 800; color: var(--dark-brown);">${formatNumber(k.jumlah_kk)}</div>
            <div style="font-size: 0.7rem; color: rgba(52, 59, 27, 0.6); font-weight: 600;">KK Terdaftar</div>
          </div>
        </div>

        ${detailsHTML}
      </div>
    `;
    container.innerHTML += card;
  });
}

// 2. Render Table View Rows
function renderTableView() {
  const headers = document.getElementById('table-headers');
  const body = document.getElementById('table-body');
  
  headers.innerHTML = '';
  body.innerHTML = '';

  let cols = [];

  // Define columns based on selected filter
  if (selectedCategory === 'semua') {
    cols = [
      { name: 'Kecamatan', field: 'nama' },
      { name: 'Luas (km²)', field: 'luas_wilayah' },
      { name: 'Penduduk', field: 'jumlah_penduduk', num: true },
      { name: 'Jumlah KK', field: 'jumlah_kk', num: true },
      { name: 'Kepadatan (/km²)', calc: k => Math.round(k.jumlah_penduduk / k.luas_wilayah), num: true },
      { name: 'Wajib KTP', field: 'wajib_ktp', num: true },
      { name: 'Pemilik KIA', field: 'kia_pemilik', num: true }
    ];
  } else if (selectedCategory === 'gender') {
    cols = [
      { name: 'Kecamatan', field: 'nama' },
      { name: 'Total Penduduk', field: 'jumlah_penduduk', num: true },
      { name: 'Laki-Laki', field: 'laki_laki', num: true },
      { name: 'Perempuan', field: 'perempuan', num: true },
      { name: 'Persentase L', calc: k => ((k.laki_laki / k.jumlah_penduduk) * 100).toFixed(1) + '%', num: true },
      { name: 'Persentase P', calc: k => ((k.perempuan / k.jumlah_penduduk) * 100).toFixed(1) + '%', num: true },
      { name: 'Sex Ratio', calc: k => ((k.laki_laki / k.perempuan) * 100).toFixed(1), num: true }
    ];
  } else if (selectedCategory === 'pendidikan') {
    cols = [
      { name: 'Kecamatan', field: 'nama' },
      { name: 'Total Penduduk', field: 'jumlah_penduduk', num: true },
      { name: 'SD/MI', field: 'pendidikan_sd', num: true },
      { name: 'SMP/MTs', field: 'pendidikan_smp', num: true },
      { name: 'SMA/MA', field: 'pendidikan_sma', num: true },
      { name: 'Diploma', field: 'pendidikan_diploma', num: true },
      { name: 'Sarjana', field: 'pendidikan_sarjana', num: true },
      { name: 'Pascasarjana', field: 'pendidikan_pascasarjana', num: true }
    ];
  } else if (selectedCategory === 'usia') {
    cols = [
      { name: 'Kecamatan', field: 'nama' },
      { name: 'Total Penduduk', field: 'jumlah_penduduk', num: true },
      { name: 'Balita (0-4)', field: 'usia_balita', num: true },
      { name: 'Anak (5-14)', field: 'usia_anak', num: true },
      { name: 'Remaja (15-19)', field: 'usia_remaja', num: true },
      { name: 'Dewasa (20-59)', field: 'usia_dewasa', num: true },
      { name: 'Lansia (60+)', field: 'usia_lansia', num: true }
    ];
  } else if (selectedCategory === 'administrasi') {
    cols = [
      { name: 'Kecamatan', field: 'nama' },
      { name: 'Total Penduduk', field: 'jumlah_penduduk', num: true },
      { name: 'Wajib KTP', field: 'wajib_ktp', num: true },
      { name: 'Kepatuhan KTP (%)', calc: k => ((k.wajib_ktp / k.jumlah_penduduk) * 100).toFixed(1) + '%', num: true },
      { name: 'Pemilik KIA', field: 'kia_pemilik', num: true },
      { name: 'Anak (Balita+Anak)', calc: k => k.usia_balita + k.usia_anak, num: true },
      { name: 'Kepatuhan KIA (%)', calc: k => {
        const kids = k.usia_balita + k.usia_anak;
        return kids > 0 ? ((k.kia_pemilik / kids) * 100).toFixed(1) + '%' : '0%';
      }, num: true }
    ];
  }

  // Insert headers
  cols.forEach(c => {
    const th = document.createElement('th');
    th.innerText = c.name;
    if (c.num) th.style.textAlign = 'right';
    headers.appendChild(th);
  });

  // Insert rows
  filteredData.forEach(k => {
    const tr = document.createElement('tr');
    
    cols.forEach(c => {
      const td = document.createElement('td');
      
      let val = '';
      if (c.calc) {
        val = c.calc(k);
      } else {
        val = k[c.field];
      }

      if (c.num && typeof val === 'number') {
        td.innerText = formatNumber(val);
        td.style.textAlign = 'right';
      } else {
        td.innerText = val;
        if (c.num) td.style.textAlign = 'right';
      }

      tr.appendChild(td);
    });

    body.appendChild(tr);
  });
}

// 3. Export utility
function exportDataAsJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredData, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Data_Kependudukan_Tasikmalaya_2025_Filtered_${selectedCategory}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
