import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

output_dir = r"C:\Users\Lindaa\.gemini\antigravity\brain\13101412-9b9d-4f81-83b5-c39caee395dc"

plt.rcParams['font.family'] = 'DejaVu Sans'
plt.rcParams['font.size'] = 9

def draw_activity_diagram(title, steps, filename):
    fig, ax = plt.subplots(figsize=(7, max(6, len(steps) * 1.1)), dpi=200)
    ax.set_facecolor('white')
    ax.set_xlim(0, 10)
    
    n = len(steps)
    y_positions = [10 - (i * (9 / max(n, 1))) for i in range(n)]
    ax.set_ylim(min(y_positions) - 1, 11)
    ax.axis('off')
    
    # Title
    ax.text(5, 10.6, f"Activity Diagram: {title}", ha='center', va='center', fontsize=12, fontweight='bold', color='black')
    
    for i, step in enumerate(steps):
        y = y_positions[i]
        kind = step.get('kind', 'process')
        text = step.get('text', '')
        
        if kind == 'start':
            # Initial state: solid black circle
            circle = plt.Circle((5, y), 0.2, color='black')
            ax.add_patch(circle)
        elif kind == 'end':
            # Final state: double circle
            circle_out = plt.Circle((5, y), 0.25, fill=False, color='black', linewidth=1.5)
            circle_in = plt.Circle((5, y), 0.15, color='black')
            ax.add_patch(circle_out)
            ax.add_patch(circle_in)
        elif kind == 'decision':
            # Diamond shape
            diamond = patches.Polygon([[5, y+0.45], [6.5, y], [5, y-0.45], [3.5, y]], 
                                      closed=True, facecolor='white', edgecolor='black', linewidth=1.5)
            ax.add_patch(diamond)
            ax.text(5, y, text, ha='center', va='center', fontsize=8.5, fontweight='bold', color='black', wrap=True)
        else: # process
            # Rounded rectangle
            bbox_props = dict(boxstyle="round,pad=0.5,rounding_size=0.3", fc="white", ec="black", lw=1.5)
            ax.text(5, y, text, ha='center', va='center', fontsize=8.5, bbox=bbox_props, color='black')
            
        # Draw Arrow to next step if not last
        if i < n - 1:
            next_y = y_positions[i+1]
            arrow_label = step.get('arrow_label', '')
            
            # Arrow connection
            if kind == 'decision' and 'branches' in step:
                # Handled separately if custom branching
                pass
            else:
                ax.annotate('', xy=(5, next_y + 0.4), xytext=(5, y - 0.45),
                            arrowprops=dict(arrowstyle="->", color="black", lw=1.5))
                if arrow_label:
                    ax.text(5.2, (y + next_y)/2, arrow_label, ha='left', va='center', fontsize=8, color='black')
                    
    plt.tight_layout()
    filepath = os.path.join(output_dir, filename)
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Saved: {filename}")


def draw_sequence_diagram(title, lifelines, messages, filename):
    num_lifelines = len(lifelines)
    fig_width = max(8, num_lifelines * 2.2)
    fig_height = max(6, len(messages) * 0.7 + 2)
    
    fig, ax = plt.subplots(figsize=(fig_width, fig_height), dpi=200)
    ax.set_facecolor('white')
    
    x_coords = [1 + i * (8 / max(num_lifelines - 1, 1)) for i in range(num_lifelines)]
    y_top = 10
    y_bottom = 1
    
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 11)
    ax.axis('off')
    
    # Title
    ax.text(5, 10.6, f"Sequence Diagram: {title}", ha='center', va='center', fontsize=12, fontweight='bold', color='black')
    
    # Draw Lifelines Header & Line
    for idx, name in enumerate(lifelines):
        x = x_coords[idx]
        # Header Box
        bbox_props = dict(boxstyle="square,pad=0.5", fc="white", ec="black", lw=1.5)
        ax.text(x, y_top, name, ha='center', va='center', fontsize=9, fontweight='bold', bbox=bbox_props, color='black')
        # Dashed Lifeline
        ax.plot([x, x], [y_top - 0.4, y_bottom], color='black', linestyle='--', linewidth=1.2, zorder=1)
        
    num_msgs = len(messages)
    step_y = (y_top - 0.8 - (y_bottom + 0.3)) / max(num_msgs, 1)
    
    for i, msg in enumerate(messages):
        y = (y_top - 0.8) - (i * step_y)
        from_idx = msg[0]
        to_idx = msg[1]
        label = msg[2]
        is_return = msg[3] if len(msg) > 3 else False
        
        x_from = x_coords[from_idx]
        x_to = x_coords[to_idx]
        
        # Draw Activation Boxes on target/source if needed
        # Draw Arrow
        ls = '--' if is_return else '-'
        ax.annotate('', xy=(x_to, y), xytext=(x_from, y),
                    arrowprops=dict(arrowstyle="->", color="black", lw=1.3, linestyle=ls))
        
        # Message Label
        mid_x = (x_from + x_to) / 2
        ax.text(mid_x, y + 0.15, f"{i+1}. {label}", ha='center', va='bottom', fontsize=8, color='black',
                bbox=dict(boxstyle="square,pad=0.1", fc="white", ec="none"))
                
    plt.tight_layout()
    filepath = os.path.join(output_dir, filename)
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Saved: {filename}")


# --- 1. USE CASE DIAGRAM (B&W) ---
def draw_use_case_diagram():
    fig, ax = plt.subplots(figsize=(10, 7), dpi=200)
    ax.set_facecolor('white')
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.axis('off')
    
    ax.text(5, 9.5, "Use Case Diagram: Sistem Kependudukan Tasikmalaya", ha='center', va='center', fontsize=12, fontweight='bold', color='black')
    
    # Boundary Box
    rect = patches.Rectangle((2.2, 0.5), 5.6, 8.3, fill=False, edgecolor='black', linewidth=1.5)
    ax.add_patch(rect)
    ax.text(5, 8.5, "Sistem Kependudukan", ha='center', va='center', fontsize=10, fontweight='bold', color='black')
    
    # Actors (Stick Figures representation)
    def draw_actor(x, y, label):
        # Head
        circle = plt.Circle((x, y+0.4), 0.18, fill=False, color='black', lw=1.5)
        ax.add_patch(circle)
        # Body
        ax.plot([x, x], [y+0.22, y-0.2], color='black', lw=1.5)
        # Arms
        ax.plot([x-0.25, x+0.25], [y+0.1, y+0.1], color='black', lw=1.5)
        # Legs
        ax.plot([x, x-0.2], [y-0.2, y-0.55], color='black', lw=1.5)
        ax.plot([x, x+0.2], [y-0.2, y-0.55], color='black', lw=1.5)
        # Label
        ax.text(x, y-0.75, label, ha='center', va='top', fontsize=9, fontweight='bold', color='black')

    draw_actor(1.0, 4.5, "Masyarakat / Publik")
    draw_actor(9.0, 4.5, "Administrator")
    
    # Public Use Cases
    pub_cases = [
        (3.6, 7.5, "Lihat Dashboard\nStatistik"),
        (3.6, 6.2, "Lihat Peta GIS\nGeospasial"),
        (3.6, 4.9, "Lihat & Filter\nProfil Kecamatan"),
        (3.6, 3.6, "Lihat Panduan\nPelayanan SOP"),
        (3.6, 2.3, "Mengisi Survei\nKepuasan IKM")
    ]
    
    # Admin Use Cases
    adm_cases = [
        (6.4, 7.5, "Login Admin"),
        (6.4, 6.2, "Kelola Data\nKecamatan (CRUD)"),
        (6.4, 4.9, "Kelola Panduan\nPelayanan (CRUD)"),
        (6.4, 3.6, "Audit Survei\nKepuasan IKM"),
        (6.4, 2.3, "Ekspor Laporan\nCSV"),
        (6.4, 1.2, "Logout Sesi")
    ]
    
    bbox_ellipse = dict(boxstyle="ellipse,pad=0.4", fc="white", ec="black", lw=1.5)
    
    for x, y, label in pub_cases:
        ax.text(x, y, label, ha='center', va='center', fontsize=8, bbox=bbox_ellipse, color='black')
        ax.plot([1.2, x-0.8], [4.5, y], color='black', lw=1.2)
        
    for x, y, label in adm_cases:
        ax.text(x, y, label, ha='center', va='center', fontsize=8, bbox=bbox_ellipse, color='black')
        ax.plot([8.8, x+0.8], [4.5, y], color='black', lw=1.2)
        
    plt.tight_layout()
    filepath = os.path.join(output_dir, "use_case_diagram_bw.png")
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print("Saved: use_case_diagram_bw.png")

draw_use_case_diagram()


# ==========================================
# 2. ACTIVITY DIAGRAMS (PER FEATURE - B&W)
# ==========================================

# PUBLIC FEATURES (Port 3000)
draw_activity_diagram("Lihat Dashboard & Statistik (Publik)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/index.html'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan & GET /api/survei/statistik'},
    {'kind': 'process', 'text': 'Server Mengambil Data Agregat dari SQLite'},
    {'kind': 'process', 'text': 'Render Widget Statistik (Total Penduduk, KK, Sex Ratio, IKM)'},
    {'kind': 'process', 'text': 'Render Visualisasi Grafik Chart.js (Penduduk, Pendidikan, Usia)'},
    {'kind': 'end'}
], "activity_pub_dashboard_bw.png")

draw_activity_diagram("Lihat Peta GIS Geospasial (Publik)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/peta.html'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan'},
    {'kind': 'process', 'text': 'Server Mengembalikan Koordinat Latitude & Longitude'},
    {'kind': 'process', 'text': 'Inisialisasi GIS Map Engine & Marker per Kecamatan'},
    {'kind': 'process', 'text': 'Klik Marker Kecamatan'},
    {'kind': 'process', 'text': 'Tampilkan Pop-up InfoWindow Detail Demografi'},
    {'kind': 'end'}
], "activity_pub_peta_bw.png")

draw_activity_diagram("Lihat & Filter Profil Kecamatan (Publik)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/data.html'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan'},
    {'kind': 'process', 'text': 'Render Tabel Komparatif Seluruh Kecamatan'},
    {'kind': 'process', 'text': 'Pilih Kecamatan pada Dropdown Filter'},
    {'kind': 'process', 'text': 'Filter & Tampilkan Rincian Pendidikan & Kelompok Usia'},
    {'kind': 'end'}
], "activity_pub_profil_bw.png")

draw_activity_diagram("Lihat Panduan Pelayanan SOP (Publik)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/pelayanan.html'},
    {'kind': 'process', 'text': 'Kirim GET /api/pelayanan'},
    {'kind': 'process', 'text': 'Server Membaca Tabel Pelayanan dari SQLite'},
    {'kind': 'process', 'text': 'Render Kartu Panduan SOP (Persyaratan, Waktu, Lokasi, Biaya Rp 0)'},
    {'kind': 'end'}
], "activity_pub_pelayanan_bw.png")

draw_activity_diagram("Mengisi Kuesioner Survei IKM (Publik)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Scroll ke Formulir Survei IKM pada pelayanan.html'},
    {'kind': 'process', 'text': 'Isi Nama, NIK, Email, Jenis Layanan, Skor Bintang 1-5, & Saran'},
    {'kind': 'process', 'text': 'Klik Tombol Kirim Kuesioner'},
    {'kind': 'decision', 'text': 'Input Wajib\nLengkap?'},
    {'kind': 'process', 'text': 'Kirim POST /api/survei ke Server Publik'},
    {'kind': 'process', 'text': 'Simpan Record Baru ke Tabel survei_kepuasan'},
    {'kind': 'process', 'text': 'Tampilkan Notifikasi Alert "Survei berhasil dikirim!"'},
    {'kind': 'end'}
], "activity_pub_survei_bw.png")


# ADMIN FEATURES (Port 8000)
draw_activity_diagram("Autentikasi Login Admin (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:8000/'},
    {'kind': 'process', 'text': 'Middleware Cek Cookie admin_session'},
    {'kind': 'decision', 'text': 'Sesi\nValid?'},
    {'kind': 'process', 'text': 'Redirect ke /login.html & Input Username + Password'},
    {'kind': 'process', 'text': 'Kirim POST /api/login'},
    {'kind': 'decision', 'text': 'Kredensial\nBenar?'},
    {'kind': 'process', 'text': 'Set Cookie admin_session=authenticated'},
    {'kind': 'process', 'text': 'Redirect ke admin.html (Panel Control Admin)'},
    {'kind': 'end'}
], "activity_adm_login_bw.png")

draw_activity_diagram("Kelola Data Kecamatan CRUD (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka Tab "Data Wilayah" di admin.html'},
    {'kind': 'process', 'text': 'Pilih Aksi: Tambah / Edit / Hapus Kecamatan'},
    {'kind': 'process', 'text': 'Isi Modal Form Demografi (Koordinat, Penduduk, KK, Usia, Pendidikan)'},
    {'kind': 'process', 'text': 'Kirim POST / PUT / DELETE /api/kecamatan/:id'},
    {'kind': 'process', 'text': 'Server Melakukan Mutasi Data pada SQLite'},
    {'kind': 'process', 'text': 'Refresh Tabel Data Kecamatan di Admin & Port 3000'},
    {'kind': 'end'}
], "activity_adm_kecamatan_bw.png")

draw_activity_diagram("Kelola Panduan Pelayanan CRUD (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka Tab "Konfig Pelayanan" di admin.html'},
    {'kind': 'process', 'text': 'Pilih Aksi: Tambah / Edit / Hapus SOP Pelayanan'},
    {'kind': 'process', 'text': 'Isi Modal Form (Nama Layanan, Persyaratan, Waktu, Lokasi, Biaya)'},
    {'kind': 'process', 'text': 'Kirim POST / PUT / DELETE /api/pelayanan/:id'},
    {'kind': 'process', 'text': 'Server Meng-update Tabel pelayanan pada SQLite'},
    {'kind': 'process', 'text': 'Refresh Tabel Panduan Pelayanan'},
    {'kind': 'end'}
], "activity_adm_pelayanan_bw.png")

draw_activity_diagram("Audit Survei IKM & Ekspor CSV (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka Tab "Hasil Survei IKM" di admin.html'},
    {'kind': 'process', 'text': 'Kirim GET /api/survei'},
    {'kind': 'process', 'text': 'Render Log Respons Masyarakat & Emotikon Skor'},
    {'kind': 'process', 'text': 'Klik Tombol "Ekspor Laporan CSV"'},
    {'kind': 'process', 'text': 'JavaScript Mengonversi Data Log ke String CSV'},
    {'kind': 'process', 'text': 'Trigger Auto-Download Berkas Laporan CSV'},
    {'kind': 'end'}
], "activity_adm_survei_csv_bw.png")

draw_activity_diagram("Logout Sesi Admin (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Klik Tombol "Keluar" pada Navigasi admin.html'},
    {'kind': 'process', 'text': 'Tampilkan Prompt Konfirmasi Logout'},
    {'kind': 'process', 'text': 'Kirim POST /api/logout'},
    {'kind': 'process', 'text': 'Server Menghapus Cookie admin_session (Set Expired)'},
    {'kind': 'process', 'text': 'Redirect Browser ke login.html'},
    {'kind': 'end'}
], "activity_adm_logout_bw.png")


# ==========================================
# 3. SEQUENCE DIAGRAMS (PER FEATURE - B&W)
# ==========================================

# PUBLIC FEATURES (Port 3000)
draw_sequence_diagram("Lihat Dashboard & Grafik Statistik (Publik)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/index.html"),
        (1, 2, "GET /api/kecamatan & /api/survei/statistik"),
        (2, 3, "SELECT * FROM kecamatan & survei_kepuasan"),
        (3, 2, "Return Recordsets Data"),
        (2, 1, "Response JSON Data Agregat"),
        (1, 0, "Render Widgets & Chart.js Visualizations")
    ], "sequence_pub_dashboard_bw.png")

draw_sequence_diagram("Lihat Peta GIS Geospasial (Publik)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/peta.html"),
        (1, 2, "GET /api/kecamatan"),
        (2, 3, "SELECT id, nama, latitude, longitude, jumlah_penduduk FROM kecamatan"),
        (3, 2, "Return List Koordinat"),
        (2, 1, "Response JSON List Wilayah"),
        (1, 0, "Render GIS Map & Markers per Kecamatan")
    ], "sequence_pub_peta_bw.png")

draw_sequence_diagram("Lihat & Filter Profil Kecamatan (Publik)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/data.html"),
        (1, 2, "GET /api/kecamatan"),
        (2, 3, "SELECT * FROM kecamatan ORDER BY nama ASC"),
        (3, 2, "Return Recordset Kecamatan"),
        (2, 1, "Response JSON List Data"),
        (0, 1, "Pilih Kecamatan pada Dropdown Filter"),
        (1, 0, "Filter & Tampilkan Detail Pendidikan & Usia")
    ], "sequence_pub_profil_bw.png")

draw_sequence_diagram("Lihat Panduan Pelayanan SOP (Publik)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/pelayanan.html"),
        (1, 2, "GET /api/pelayanan"),
        (2, 3, "SELECT * FROM pelayanan ORDER BY id ASC"),
        (3, 2, "Return Recordset Pelayanan"),
        (2, 1, "Response JSON Array Pelayanan"),
        (1, 0, "Render SOP Cards (Persyaratan, Waktu, Lokasi, Biaya Rp 0)")
    ], "sequence_pub_pelayanan_bw.png")

draw_sequence_diagram("Mengisi Kuesioner Survei IKM (Publik)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Isi Form Survei (Nama, NIK, Layanan, Skor 1-5, Saran)"),
        (1, 1, "Validasi Input Wajib Sisi Client"),
        (1, 2, "POST /api/survei (JSON Payload)"),
        (2, 3, "INSERT INTO survei_kepuasan (nama, nik, email, ...) VALUES (...)"),
        (3, 2, "Callback Success (lastID)"),
        (2, 1, "Response 201 Created (Success Msg)"),
        (1, 0, "Tampilkan Alert 'Survei berhasil dikirim!'")
    ], "sequence_pub_survei_bw.png")


# ADMIN FEATURES (Port 8000)
draw_sequence_diagram("Autentikasi Login Admin (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)"],
    [
        (0, 1, "Akses http://localhost:8000/"),
        (1, 2, "GET / (Cek Cookie admin_session)"),
        (2, 1, "Redirect /login.html (Cookie Kosong)"),
        (0, 1, "Input Username & Password (admin / admin123)"),
        (1, 2, "POST /api/login (Payload Kredensial)"),
        (2, 2, "Verifikasi Kredensial Admin"),
        (2, 1, "Set-Cookie: admin_session=authenticated & 200 OK"),
        (1, 2, "GET /admin.html (Cookie Disertakan)"),
        (2, 1, "200 OK (Kirim file admin.html)"),
        (1, 0, "Tampilkan Panel Control Admin")
    ], "sequence_adm_login_bw.png")

draw_sequence_diagram("Kelola Data Kecamatan CRUD (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Input Form Modal (Koordinat, Penduduk, KK, Usia)"),
        (1, 2, "POST / PUT / DELETE /api/kecamatan/:id (+ Cookie)"),
        (2, 2, "Middleware requireAuth (Cookie Valid)"),
        (2, 3, "INSERT / UPDATE / DELETE FROM kecamatan"),
        (3, 2, "DB Query Callback Success"),
        (2, 1, "Response 201 Created / 200 OK"),
        (1, 0, "Refresh Tabel Data Kecamatan")
    ], "sequence_adm_kecamatan_bw.png")

draw_sequence_diagram("Kelola Panduan Pelayanan CRUD (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Input Form Modal (Nama Layanan, Persyaratan, SOP)"),
        (1, 2, "POST / PUT / DELETE /api/pelayanan/:id (+ Cookie)"),
        (2, 2, "Middleware requireAuth (Cookie Valid)"),
        (2, 3, "INSERT / UPDATE / DELETE FROM pelayanan"),
        (3, 2, "DB Query Callback Success"),
        (2, 1, "Response 201 Created / 200 OK"),
        (1, 0, "Refresh Tabel Panduan Pelayanan")
    ], "sequence_adm_pelayanan_bw.png")

draw_sequence_diagram("Audit Survei IKM & Ekspor CSV (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Buka Tab Hasil Survei IKM"),
        (1, 2, "GET /api/survei (+ Cookie)"),
        (2, 3, "SELECT s.*, p.nama_layanan FROM survei_kepuasan s LEFT JOIN pelayanan p"),
        (3, 2, "Return Recordset Survei Log"),
        (2, 1, "Response JSON Log Survei"),
        (1, 0, "Render Tabel Audit Survei"),
        (0, 1, "Klik Tombol 'Ekspor Laporan CSV'"),
        (1, 1, "Konversi Array JSON ke Format String CSV"),
        (1, 0, "Trigger Auto-Download Berkas .csv")
    ], "sequence_adm_survei_csv_bw.png")

draw_sequence_diagram("Logout Sesi Admin (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)"],
    [
        (0, 1, "Klik Tombol 'Keluar'"),
        (1, 0, "Tampilkan Confirm Modal Logout"),
        (0, 1, "Konfirmasi 'Ya' Logout"),
        (1, 2, "POST /api/logout"),
        (2, 1, "Set-Cookie: admin_session=; Expires=1970 (Cookie Cleared)"),
        (1, 0, "Redirect ke /login.html")
    ], "sequence_adm_logout_bw.png")

print("All 21 B&W UML Diagrams generated successfully!")
