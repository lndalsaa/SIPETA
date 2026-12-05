const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

let chartPenduduk = null;
let chartPendidikan = null;
let chartUsia = null;

document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Load available periods and initial data
  initPeriodSelector();
});

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

async function initPeriodSelector() {
  const selectPeriode = document.getElementById('select-periode');
  if (!selectPeriode) {
    fetchDashboardData();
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
      fetchDashboardData(initTahun, initSem);

      selectPeriode.addEventListener('change', (e) => {
        const [tahun, semester] = e.target.value.split('-');
        fetchDashboardData(tahun, semester);
      });
    } else {
      selectPeriode.innerHTML = `<option value="2025-2">DKB Tahun 2025 Semester 02</option>`;
      fetchDashboardData(2025, 2);
    }
  } catch (err) {
    console.error("Error loading periods:", err);
    fetchDashboardData(2025, 2);
  }
}

async function fetchDashboardData(tahun, semester) {
  try {
    let url = `${API_BASE}/api/kecamatan`;
    if (tahun && semester) {
      url += `?tahun=${tahun}&semester=${semester}`;
    }

    const resKec = await fetch(url);
    const kecamatanList = await resKec.json();

    const resSurvei = await fetch(`${API_BASE}/api/survei/statistik`);
    const surveiStats = await resSurvei.json();

    if (!kecamatanList || kecamatanList.length === 0) {
      console.warn("No kecamatan data returned.");
      return;
    }

    // Update Hero Badge text
    const heroBadge = document.getElementById('hero-badge-periode');
    if (heroBadge && tahun && semester) {
      heroBadge.innerHTML = `<i data-lucide="sparkles"></i> Data Agregat DKB ${tahun} Semester 0${semester}`;
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    // 1. Calculate Aggregates
    let totalPenduduk = 0;
    let totalKK = 0;
    let totalLaki = 0;
    let totalPerempuan = 0;

    let denseKec = "";
    let maxPenduduk = -1;

    let sparseKec = "";
    let minPenduduk = Infinity;

    // Charts arrays
    const labelsKec = [];
    const dataPendudukKec = [];
    const educationSums = {
      SD: 0, SMP: 0, SMA: 0, Diploma: 0, Sarjana: 0, Pascasarjana: 0
    };
    const ageSums = {
      Balita: 0, Anak: 0, Remaja: 0, Dewasa: 0, Lansia: 0
    };

    kecamatanList.forEach(k => {
      totalPenduduk += k.jumlah_penduduk;
      totalKK += k.jumlah_kk;
      totalLaki += k.laki_laki;
      totalPerempuan += k.perempuan;

      // Find max and min
      if (k.jumlah_penduduk > maxPenduduk) {
        maxPenduduk = k.jumlah_penduduk;
        denseKec = k.nama;
      }
      if (k.jumlah_penduduk < minPenduduk) {
        minPenduduk = k.jumlah_penduduk;
        sparseKec = k.nama;
      }

      // Chart lists
      labelsKec.push(k.nama);
      dataPendudukKec.push(k.jumlah_penduduk);

      // Sum education levels
      educationSums.SD += k.pendidikan_sd;
      educationSums.SMP += k.pendidikan_smp;
      educationSums.SMA += k.pendidikan_sma;
      educationSums.Diploma += k.pendidikan_diploma;
      educationSums.Sarjana += k.pendidikan_sarjana;
      educationSums.Pascasarjana += k.pendidikan_pascasarjana;

      // Sum age groups
      ageSums.Balita += k.usia_balita;
      ageSums.Anak += k.usia_anak;
      ageSums.Remaja += k.usia_remaja;
      ageSums.Dewasa += k.usia_dewasa;
      ageSums.Lansia += k.usia_lansia;
    });

    // 2. Render Cards & Text
    const elTotPend = document.getElementById('stat-total-penduduk');
    if (elTotPend) elTotPend.innerText = formatNumber(totalPenduduk);

    const elTotKK = document.getElementById('stat-total-kk');
    if (elTotKK) elTotKK.innerText = formatNumber(totalKK);

    const sexRatio = totalPerempuan > 0 ? (totalLaki / totalPerempuan * 100).toFixed(1) : 0;
    const elSexRatio = document.getElementById('stat-sex-ratio');
    if (elSexRatio) elSexRatio.innerText = `${sexRatio}`;

    const elSexMeta = document.getElementById('stat-sex-ratio-meta');
    if (elSexMeta) elSexMeta.innerText = `L: ${formatNumber(totalLaki)} | P: ${formatNumber(totalPerempuan)}`;

    const elIkmScore = document.getElementById('stat-ikm-score');
    if (elIkmScore) elIkmScore.innerText = `${surveiStats.averageIKM} / 5.0`;

    const elIkmQual = document.getElementById('stat-ikm-quality');
    if (elIkmQual) elIkmQual.innerText = `${surveiStats.mutuPelayanan} (${surveiStats.totalRespondents} Responden)`;

    const elDenseKec = document.getElementById('stat-dense-kec');
    if (elDenseKec) elDenseKec.innerText = `Kec. ${denseKec}`;

    const elDenseVal = document.getElementById('stat-dense-val');
    if (elDenseVal) elDenseVal.innerText = `${formatNumber(maxPenduduk)} Jiwa`;

    const elSparseKec = document.getElementById('stat-sparse-kec');
    if (elSparseKec) elSparseKec.innerText = `Kec. ${sparseKec}`;

    const elSparseVal = document.getElementById('stat-sparse-val');
    if (elSparseVal) elSparseVal.innerText = `${formatNumber(minPenduduk)} Jiwa`;

    // 3. Render All 3 Charts
    renderChartPenduduk(labelsKec, dataPendudukKec);
    renderChartPendidikan(educationSums);
    renderChartUsia(ageSums);

  } catch (err) {
    console.error("Error fetching dashboard data:", err);
  }
}

function renderChartPenduduk(labels, data) {
  const canvas = document.getElementById('chart-penduduk');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (chartPenduduk) chartPenduduk.destroy();

  chartPenduduk = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Jumlah Penduduk (Jiwa)',
        data: data,
        backgroundColor: 'rgba(57, 113, 184, 0.75)',
        borderColor: 'rgba(57, 113, 184, 1)',
        borderWidth: 1.5,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(0, 0, 0, 0.05)' }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}

function renderChartPendidikan(educationSums) {
  const canvas = document.getElementById('chart-pendidikan');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (chartPendidikan) chartPendidikan.destroy();

  chartPendidikan = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['SD/Sederajat', 'SMP/Sederajat', 'SMA/Sederajat', 'Diploma', 'Sarjana (S1)', 'Pascasarjana (S2/S3)'],
      datasets: [{
        data: [
          educationSums.SD,
          educationSums.SMP,
          educationSums.SMA,
          educationSums.Diploma,
          educationSums.Sarjana,
          educationSums.Pascasarjana
        ],
        backgroundColor: [
          '#f1c40f',
          '#e67e22',
          '#3498db',
          '#9b59b6',
          '#2ecc71',
          '#e74c3c'
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { font: { size: 11 } }
        }
      }
    }
  });
}

function renderChartUsia(ageSums) {
  const canvas = document.getElementById('chart-usia');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (chartUsia) chartUsia.destroy();

  chartUsia = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Balita (0-4 thn)', 'Anak (5-14 thn)', 'Remaja (15-24 thn)', 'Dewasa (25-59 thn)', 'Lansia (60+ thn)'],
      datasets: [{
        label: 'Jumlah Jiwa',
        data: [
          ageSums.Balita,
          ageSums.Anak,
          ageSums.Remaja,
          ageSums.Dewasa,
          ageSums.Lansia
        ],
        backgroundColor: 'rgba(200, 214, 155, 0.85)',
        borderColor: 'rgba(100, 123, 25, 1)',
        borderWidth: 1.5,
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: 'rgba(0, 0, 0, 0.05)' }
        },
        y: {
          grid: { display: false }
        }
      }
    }
  });
}
