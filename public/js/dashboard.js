const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Fetch all dashboard data
  fetchDashboardData();
});

// Helper to format numbers with commas (e.g. 1.234.567)
function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}

async function fetchDashboardData() {
  try {
    const resKec = await fetch(`${API_BASE}/api/kecamatan`);
    const kecamatanList = await resKec.json();

    const resSurvei = await fetch(`${API_BASE}/api/survei/statistik`);
    const surveiStats = await resSurvei.json();

    if (!kecamatanList || kecamatanList.length === 0) {
      console.warn("No kecamatan data returned.");
      return;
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

      // Sum age brackets
      ageSums.Balita += k.usia_balita;
      ageSums.Anak += k.usia_anak;
      ageSums.Remaja += k.usia_remaja;
      ageSums.Dewasa += k.usia_dewasa;
      ageSums.Lansia += k.usia_lansia;
    });

    // Sex Ratio calculation: (L/P) * 100
    const sexRatio = ((totalLaki / totalPerempuan) * 100).toFixed(1);

    // Update Widgets
    document.getElementById('stat-total-penduduk').innerText = formatNumber(totalPenduduk);
    document.getElementById('stat-total-kk').innerText = formatNumber(totalKK);
    document.getElementById('stat-sex-ratio').innerText = sexRatio;
    document.getElementById('stat-sex-ratio-meta').innerText = `${formatNumber(totalLaki)} L / ${formatNumber(totalPerempuan)} P`;

    document.getElementById('stat-dense-kec').innerText = denseKec;
    document.getElementById('stat-dense-val').innerText = `${formatNumber(maxPenduduk)} jiwa`;
    document.getElementById('stat-sparse-kec').innerText = sparseKec;
    document.getElementById('stat-sparse-val').innerText = `${formatNumber(minPenduduk)} jiwa`;

    // Survey metrics update
    if (surveiStats) {
      document.getElementById('stat-ikm-score').innerText = `${surveiStats.averageIKM || '0'}/5`;
      document.getElementById('stat-ikm-quality').innerText = `Mutu: ${surveiStats.mutuPelayanan || 'N/A'}`;
    }

    // 2. Render Charts
    renderPopulationChart(labelsKec, dataPendudukKec);
    renderEducationChart(educationSums);
    renderAgeChart(ageSums);

  } catch (error) {
    console.error("Error fetching or parsing dashboard data:", error);
  }
}

// Chart 1: Population Distribution Bar Chart
function renderPopulationChart(labels, data) {
  const ctx = document.getElementById('chart-penduduk').getContext('2d');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Jumlah Penduduk (Jiwa)',
        data: data,
        backgroundColor: 'rgba(57, 113, 184, 0.75)', // Celtic Blue
        borderColor: '#3971b8',
        borderWidth: 1.5,
        borderRadius: 8,
        hoverBackgroundColor: 'rgba(200, 214, 155, 0.95)', // Tea Green hover
        hoverBorderColor: '#c8d69b'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(52, 59, 27, 0.9)',
          titleFont: { family: 'Outfit', size: 14, weight: 'bold' },
          bodyFont: { family: 'Outfit', size: 13 },
          padding: 12,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return `Penduduk: ${formatNumber(context.raw)} jiwa`;
            }
          }
        }
      },
      scales: {
        y: {
          grid: {
            color: 'rgba(52, 59, 27, 0.05)'
          },
          ticks: {
            font: { family: 'Outfit', size: 12, weight: 500 },
            color: '#343b1b'
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: { family: 'Outfit', size: 12, weight: 600 },
            color: '#343b1b'
          }
        }
      }
    }
  });
}

// Chart 2: Education Doughnut Chart
function renderEducationChart(educationObj) {
  const ctx = document.getElementById('chart-pendidikan').getContext('2d');
  
  const labels = Object.keys(educationObj);
  const data = Object.values(educationObj);

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          '#343b1b', // Drab Dark Brown
          '#3971b8', // Celtic Blue
          '#c8d69b', // Tea Green
          '#f6e6a5', // Vanilla
          '#7b8e39', // Accent Green
          '#4facfe'  // Sky Blue
        ],
        borderWidth: 2,
        borderColor: '#fbfcee'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            font: { family: 'Outfit', size: 11, weight: 600 },
            color: '#343b1b',
            boxWidth: 12,
            padding: 12
          }
        },
        tooltip: {
          backgroundColor: 'rgba(52, 59, 27, 0.9)',
          titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
          bodyFont: { family: 'Outfit', size: 12 },
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.raw / total) * 100).toFixed(1);
              return `${context.label}: ${formatNumber(context.raw)} (${percentage}%)`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
}

// Chart 3: Age Category Line Chart
function renderAgeChart(ageObj) {
  const ctx = document.getElementById('chart-usia').getContext('2d');
  
  const labels = Object.keys(ageObj);
  const data = Object.values(ageObj);

  // Gradient background for Line Chart
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(57, 113, 184, 0.45)'); // Celtic Blue opacity
  gradient.addColorStop(1, 'rgba(57, 113, 184, 0.00)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: 'Jumlah Jiwa',
        data: data,
        backgroundColor: gradient,
        borderColor: '#3971b8',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#343b1b',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(52, 59, 27, 0.9)',
          titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
          bodyFont: { family: 'Outfit', size: 12 },
          padding: 12,
          cornerRadius: 8
        }
      },
      scales: {
        y: {
          grid: {
            color: 'rgba(52, 59, 27, 0.05)'
          },
          ticks: {
            font: { family: 'Outfit', size: 12 },
            color: '#343b1b'
          }
        },
        x: {
          grid: {
            color: 'rgba(52, 59, 27, 0.05)'
          },
          ticks: {
            font: { family: 'Outfit', size: 12, weight: 600 },
            color: '#343b1b'
          }
        }
      }
    }
  });
}
