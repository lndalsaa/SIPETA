const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Load services list and survey widgets
  fetchServices();
  fetchSurveyStats();

  // Setup rating button click handlers
  setupRatingSelectors();

  // Form submit handler
  document.getElementById('survey-form').addEventListener('submit', handleSurveySubmit);
});

let servicesList = [];

// 1. Fetch and render services guide (accordion) and drop-down options
async function fetchServices() {
  const accordionContainer = document.getElementById('services-accordion');
  const serviceDropdown = document.getElementById('survey-layanan');
  
  try {
    const res = await fetch(`${API_BASE}/api/pelayanan`);
    servicesList = await res.json();

    if (servicesList.length === 0) {
      accordionContainer.innerHTML = `
        <div class="glass-panel text-center" style="padding: 20px;">
          <div style="color: rgba(52, 59, 27, 0.5);">Tidak ada panduan pelayanan saat ini.</div>
        </div>
      `;
      return;
    }

    // Populate dropdown and accordion
    serviceDropdown.innerHTML = '<option value="" disabled selected>-- Pilih Jenis Layanan --</option>';
    accordionContainer.innerHTML = '';

    servicesList.forEach(p => {
      // 1.1 Dropdown option
      const option = document.createElement('option');
      option.value = p.id;
      option.innerText = p.nama_layanan;
      serviceDropdown.appendChild(option);

      // 1.2 Accordion item HTML
      const accordionItem = document.createElement('div');
      accordionItem.className = 'accordion-item';
      accordionItem.innerHTML = `
        <div class="accordion-header" onclick="toggleAccordion(this)">
          <span>${p.nama_layanan}</span>
          <i data-lucide="chevron-down" class="accordion-icon"></i>
        </div>
        <div class="accordion-content">
          
          <!-- SOP Meta details -->
          <div class="service-meta-grid">
            <div class="service-meta-item">
              <div class="service-meta-label"><i data-lucide="clock" style="width:10px; height:10px; vertical-align:middle;"></i> Waktu Penyelesaian</div>
              <div class="service-meta-val">${p.estimasi_waktu}</div>
            </div>
            <div class="service-meta-item">
              <div class="service-meta-label"><i data-lucide="map-pin" style="width:10px; height:10px; vertical-align:middle;"></i> Lokasi Layanan</div>
              <div class="service-meta-val">${p.lokasi}</div>
            </div>
            <div class="service-meta-item">
              <div class="service-meta-label"><i data-lucide="banknote" style="width:10px; height:10px; vertical-align:middle;"></i> Biaya / Tarif</div>
              <div class="service-meta-val free">${p.biaya}</div>
            </div>
          </div>

          <!-- Requirements list -->
          <h4 style="font-weight: 800; font-size: 0.95rem; margin-bottom: 8px;">Persyaratan Dokumen</h4>
          <ul class="requirements-list">
            ${p.persyaratan.map(req => `<li>${req}</li>`).join('')}
          </ul>

          <!-- Flow of service -->
          <h4 style="font-weight: 800; font-size: 0.95rem; margin-bottom: 12px; border-top: 1px solid rgba(52, 59, 27, 0.05); padding-top: 12px;">Alur Pengurusan SOP</h4>
          <div class="flow-list">
            ${p.alur_proses.map((step, idx) => `
              <div class="flow-step">
                <div class="flow-step-num">${idx + 1}</div>
                <div class="flow-step-text">${step}</div>
              </div>
            `).join('')}
          </div>

        </div>
      `;
      accordionContainer.appendChild(accordionItem);
    });

    // Re-trigger Lucide icon renders
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

  } catch (error) {
    console.error("Error loading services directory:", error);
    accordionContainer.innerHTML = `
      <div class="glass-panel text-center" style="padding: 20px; border-color: #d93838;">
        <div style="color: #d93838; font-weight: 700;">Gagal memuat panduan pelayanan. Hubungi admin.</div>
      </div>
    `;
  }
}

// Accordion toggle helper
window.toggleAccordion = function(headerElement) {
  const item = headerElement.parentElement;
  const isActive = item.classList.contains('active');

  // Collapse all accordion items first for clean single-view
  document.querySelectorAll('.accordion-item').forEach(el => {
    el.classList.remove('active');
  });

  // If clicked item wasn't active, expand it
  if (!isActive) {
    item.classList.add('active');
  }
};

// 2. Fetch and update the public IKM widget metrics
async function fetchSurveyStats() {
  try {
    const res = await fetch(`${API_BASE}/api/survei/statistik`);
    const stats = await res.json();

    document.getElementById('live-ikm-avg').innerText = `${stats.averageIKM || '0'}/5.0`;
    document.getElementById('live-ikm-label').innerText = `Mutu Pelayanan: ${stats.mutuPelayanan || 'N/A'}`;
    document.getElementById('live-ikm-pct').innerText = `${stats.indexIKMPercentage || '0'}%`;
    document.getElementById('live-ikm-respondents').innerText = `${stats.totalRespondents || '0'} Responden`;

  } catch (error) {
    console.error("Error fetching survey widget statistics:", error);
  }
}

// 3. Setup smiley rating click listeners
function setupRatingSelectors() {
  const ratingButtons = document.querySelectorAll('.rating-btn');
  const hiddenInput = document.getElementById('survey-nilai');

  ratingButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all smileys
      ratingButtons.forEach(b => b.classList.remove('active'));

      // Set current smiley as active
      btn.classList.add('active');

      // Update hidden input value
      hiddenInput.value = btn.getAttribute('data-value');
    });
  });
}

// 4. Submit survey handler
async function handleSurveySubmit(e) {
  e.preventDefault();

  const name = document.getElementById('survey-nama').value;
  const nik = document.getElementById('survey-nik').value;
  const email = document.getElementById('survey-email').value;
  const serviceId = document.getElementById('survey-layanan').value;
  const score = document.getElementById('survey-nilai').value;
  const suggestions = document.getElementById('survey-saran').value;

  // Basic validation check
  if (!score) {
    alert("Harap berikan penilaian kepuasan Anda terlebih dahulu dengan mengklik salah satu emoji smiley.");
    return;
  }

  const payload = {
    nama_responden: name,
    email: email,
    nik: nik,
    layanan_id: parseInt(serviceId),
    nilai_kepuasan: parseInt(score),
    saran: suggestions
  };

  try {
    const res = await fetch(`${API_BASE}/api/survei`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      // Trigger dynamic toast notification
      showToastAlert();

      // Reset form
      document.getElementById('survey-form').reset();
      document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
      document.getElementById('survey-nilai').value = '';

      // Re-fetch survey stats to update widget in real-time
      fetchSurveyStats();
    } else {
      const errData = await res.json();
      alert(`Gagal mengirim survei: ${errData.error || 'Server error'}`);
    }
  } catch (error) {
    console.error("Network error during survey submission:", error);
    alert("Gagal terhubung ke server. Pastikan koneksi internet aktif dan server berjalan.");
  }
}

// Show success toast helper
function showToastAlert() {
  const toast = document.getElementById('survey-success-toast');
  toast.style.display = 'block';

  // Fade out and close after 4 seconds
  setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}
