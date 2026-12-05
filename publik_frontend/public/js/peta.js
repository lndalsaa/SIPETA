const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

let map;
let markers = [];
let infoWindow;
let kecamatanData = [];
let selectedKecamatan = null;
let sidebarChartInstance = null;
let currentChartType = 'education'; // 'education' or 'age'

// Google Maps initialization callback (bound to window so script tag can trigger it)
window.initMap = function() {
  const centerLat = -7.3382;
  const centerLng = 108.2245;
  const defaultZoom = 12.5;

  infoWindow = new google.maps.InfoWindow();

  // Create Google Map instance
  map = new google.maps.Map(document.getElementById('map'), {
    center: { lat: centerLat, lng: centerLng },
    zoom: defaultZoom,
    mapTypeControl: false,
    fullscreenControl: false,
    streetViewControl: false,
    zoomControl: true,
    zoomControlOptions: {
      position: google.maps.ControlPosition.RIGHT_TOP
    },
    // Elegant custom map styles matching our colors
    styles: [
      {
        "featureType": "administrative",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#343b1b" }]
      },
      {
        "featureType": "landscape",
        "elementType": "all",
        "stylers": [{ "color": "#fbfcee" }]
      },
      {
        "featureType": "poi",
        "elementType": "all",
        "stylers": [{ "visibility": "off" }]
      },
      {
        "featureType": "road",
        "elementType": "all",
        "stylers": [{ "saturation": -100 }, { "lightness": 45 }]
      },
      {
        "featureType": "road.highway",
        "elementType": "all",
        "stylers": [{ "visibility": "simplified" }]
      },
      {
        "featureType": "water",
        "elementType": "all",
        "stylers": [{ "color": "#c8d69b" }, { "lightness": 20 }] // Muted tea-green tint for water bodies
      }
    ]
  });

  // Load data and plot markers
  initPeriodSelectorMap();
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Bind close and chart buttons
  document.getElementById('btn-close-detail').addEventListener('click', closeSidebarDetails);
  document.getElementById('btn-chart-edu').addEventListener('click', () => switchSidebarChart('education'));
  document.getElementById('btn-chart-age').addEventListener('click', () => switchSidebarChart('age'));
});

async function initPeriodSelectorMap() {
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
    console.error("Error loading periods for map:", err);
    fetchKecamatanData(2025, 2);
  }
}

// Fetch kecamatan list from backend by period
async function fetchKecamatanData(tahun, semester) {
  try {
    let url = `${API_BASE}/api/kecamatan`;
    if (tahun && semester) {
      url += `?tahun=${tahun}&semester=${semester}`;
    }

    const res = await fetch(url);
    kecamatanData = await res.json();

    // Populate dropdown search options and plot pins
    populateDropdown(kecamatanData);
    plotMarkers(kecamatanData);
  } catch (error) {
    console.error("Error fetching GIS kecamatan data:", error);
  }
}

// Populate the select dropdown selector at the top of the sidebar panel
function populateDropdown(data) {
  const select = document.getElementById('select-kecamatan-map');
  select.innerHTML = '<option value="">-- Cari & Pilih Kecamatan --</option>';

  data.forEach(k => {
    const option = document.createElement('option');
    option.value = k.id;
    option.innerText = `Kecamatan ${k.nama}`;
    select.appendChild(option);
  });

  // Handle dropdown choice
  select.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val) {
      selectKecamatanById(parseInt(val));
    } else {
      closeSidebarDetails();
    }
  });
}

// Plot marker pins for each subdistrict on Google Maps
function plotMarkers(data) {
  // Clear any existing markers
  markers.forEach(m => m.markerObj.setMap(null));
  markers = [];

  data.forEach(k => {
    const marker = new google.maps.Marker({
      position: { lat: k.latitude, lng: k.longitude },
      map: map,
      title: k.nama,
      label: {
        text: k.nama,
        color: "#343b1b",
        fontWeight: "700",
        fontSize: "12px"
      },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: '#3971b8', // Celtic Blue center
        fillOpacity: 0.95,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        labelOrigin: new google.maps.Point(0, -2) // Label offsets above marker
      }
    });

    // Handle marker click
    marker.addListener("click", () => {
      selectKecamatanById(k.id);
    });

    markers.push({ id: k.id, markerObj: marker });
  });
}

// Selection engine triggered by clicking markers or choosing from dropdown
window.selectKecamatanById = function(id) {
  const selected = kecamatanData.find(k => k.id === id);
  if (!selected) return;

  selectedKecamatan = selected;

  // Sync select dropdown value
  document.getElementById('select-kecamatan-map').value = id;

  // Toggle detail visibility
  document.getElementById('sidebar-default').style.display = 'none';
  const detailsPanel = document.getElementById('sidebar-details');
  detailsPanel.style.display = 'block';

  // Fill details text
  document.getElementById('detail-nama').innerText = `Kec. ${selected.nama}`;
  document.getElementById('detail-luas').innerText = `${selected.luas_wilayah} km²`;
  document.getElementById('detail-penduduk').innerText = `${formatNumber(selected.jumlah_penduduk)} jiwa`;
  document.getElementById('detail-kk').innerText = `${formatNumber(selected.jumlah_kk)} KK`;

  const density = Math.round(selected.jumlah_penduduk / selected.luas_wilayah);
  document.getElementById('detail-kepadatan').innerText = `${formatNumber(density)} jiwa/km²`;

  // Sex ratio calculations
  const totalG = selected.laki_laki + selected.perempuan;
  const malePct = ((selected.laki_laki / totalG) * 100).toFixed(1);
  const femalePct = ((selected.perempuan / totalG) * 100).toFixed(1);
  const ratioVal = ((selected.laki_laki / selected.perempuan) * 100).toFixed(1);

  document.getElementById('detail-sex-ratio').innerText = `Rasio: ${ratioVal}`;
  document.getElementById('detail-laki-bar').style.width = `${malePct}%`;
  document.getElementById('detail-perempuan-bar').style.width = `${femalePct}%`;
  document.getElementById('detail-laki-count').innerText = `${formatNumber(selected.laki_laki)} L (${malePct}%)`;
  document.getElementById('detail-perempuan-count').innerText = `${formatNumber(selected.perempuan)} P (${femalePct}%)`;

  // Document compliance progress
  const ktpPct = ((selected.wajib_ktp / selected.jumlah_penduduk) * 100).toFixed(1);
  const kidsCount = selected.usia_balita + selected.usia_anak;
  const kiaPct = kidsCount > 0 ? ((selected.kia_pemilik / kidsCount) * 100).toFixed(1) : 0;

  document.getElementById('detail-ktp-pct').innerText = `${ktpPct}%`;
  document.getElementById('detail-ktp-bar').style.width = `${ktpPct}%`;

  document.getElementById('detail-kia-pct').innerText = `${kiaPct}%`;
  document.getElementById('detail-kia-bar').style.width = `${kiaPct}%`;

  // Pan Google Maps to focus on selected subdistrict coordinates
  map.panTo({ lat: selected.latitude, lng: selected.longitude });
  map.setZoom(13.5);

  // Show InfoWindow popup above marker
  const matchedMarker = markers.find(m => m.id === id);
  if (matchedMarker) {
    infoWindow.setContent(`
      <div class="map-info-window" style="padding: 4px;">
        <div class="map-info-title">Kecamatan ${selected.nama}</div>
        <div class="map-info-item">Total Penduduk: <span class="map-info-val">${formatNumber(selected.jumlah_penduduk)} jiwa</span></div>
        <div class="map-info-item">Luas Wilayah: <span class="map-info-val">${selected.luas_wilayah} km²</span></div>
      </div>
    `);
    infoWindow.open(map, matchedMarker.markerObj);
  }

  // Render subdistrict sidebar demographics chart
  renderSidebarChart();
};

function closeSidebarDetails() {
  selectedKecamatan = null;
  document.getElementById('select-kecamatan-map').value = '';
  document.getElementById('sidebar-details').style.display = 'none';
  document.getElementById('sidebar-default').style.display = 'flex';
  
  if (infoWindow) {
    infoWindow.close();
  }
}

function switchSidebarChart(type) {
  if (!selectedKecamatan || currentChartType === type) return;
  currentChartType = type;

  const btnEdu = document.getElementById('btn-chart-edu');
  const btnAge = document.getElementById('btn-chart-age');
  if (type === 'education') {
    btnEdu.className = 'btn btn-primary btn-sm';
    btnAge.className = 'btn btn-secondary btn-sm';
  } else {
    btnEdu.className = 'btn btn-secondary btn-sm';
    btnAge.className = 'btn btn-primary btn-sm';
  }

  renderSidebarChart();
}

function renderSidebarChart() {
  const ctx = document.getElementById('sidebar-chart').getContext('2d');

  if (sidebarChartInstance) {
    sidebarChartInstance.destroy();
  }

  let chartLabels = [];
  let chartData = [];
  let datasetLabel = '';
  let chartColors = [];

  if (currentChartType === 'education') {
    chartLabels = ['SD', 'SMP', 'SMA', 'Diploma', 'Sarjana', 'Pasca.'];
    chartData = [
      selectedKecamatan.pendidikan_sd,
      selectedKecamatan.pendidikan_smp,
      selectedKecamatan.pendidikan_sma,
      selectedKecamatan.pendidikan_diploma,
      selectedKecamatan.pendidikan_sarjana,
      selectedKecamatan.pendidikan_pascasarjana
    ];
    datasetLabel = 'Pendidikan';
    chartColors = 'rgba(57, 113, 184, 0.85)';
  } else {
    chartLabels = ['Balita', 'Anak', 'Remaja', 'Dewasa', 'Lansia'];
    chartData = [
      selectedKecamatan.usia_balita,
      selectedKecamatan.usia_anak,
      selectedKecamatan.usia_remaja,
      selectedKecamatan.usia_dewasa,
      selectedKecamatan.usia_lansia
    ];
    datasetLabel = 'Kelompok Usia';
    chartColors = 'rgba(200, 214, 155, 0.95)';
  }

  sidebarChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartLabels,
      datasets: [{
        label: datasetLabel,
        data: chartData,
        backgroundColor: chartColors,
        borderWidth: 0,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(52, 59, 27, 0.9)',
          bodyFont: { family: 'Outfit', size: 11 },
          titleFont: { family: 'Outfit', size: 12, weight: 'bold' }
        }
      },
      scales: {
        y: {
          grid: { color: 'rgba(52, 59, 27, 0.05)' },
          ticks: { font: { family: 'Outfit', size: 9 }, color: '#343b1b' }
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Outfit', size: 10, weight: 600 }, color: '#343b1b' }
        }
      }
    }
  });
}

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(num);
}
