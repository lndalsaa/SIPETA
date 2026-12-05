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
    ax.text(5, 10.6, f"Activity Diagram: {title}", ha='center', va='center', fontsize=11, fontweight='bold', color='black')
    
    for i, step in enumerate(steps):
        y = y_positions[i]
        kind = step.get('kind', 'process')
        text = step.get('text', '')
        
        if kind == 'start':
            circle = plt.Circle((5, y), 0.2, color='black')
            ax.add_patch(circle)
        elif kind == 'end':
            circle_out = plt.Circle((5, y), 0.25, fill=False, color='black', linewidth=1.5)
            circle_in = plt.Circle((5, y), 0.15, color='black')
            ax.add_patch(circle_out)
            ax.add_patch(circle_in)
        elif kind == 'decision':
            diamond = patches.Polygon([[5, y+0.45], [6.5, y], [5, y-0.45], [3.5, y]], 
                                      closed=True, facecolor='white', edgecolor='black', linewidth=1.5)
            ax.add_patch(diamond)
            ax.text(5, y, text, ha='center', va='center', fontsize=8, fontweight='bold', color='black', wrap=True)
        else: # process
            bbox_props = dict(boxstyle="round,pad=0.5,rounding_size=0.3", fc="white", ec="black", lw=1.5)
            ax.text(5, y, text, ha='center', va='center', fontsize=8.5, bbox=bbox_props, color='black')
            
        if i < n - 1:
            next_y = y_positions[i+1]
            arrow_label = step.get('arrow_label', '')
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
    
    ax.text(5, 10.6, f"Sequence Diagram: {title}", ha='center', va='center', fontsize=11, fontweight='bold', color='black')
    
    for idx, name in enumerate(lifelines):
        x = x_coords[idx]
        bbox_props = dict(boxstyle="square,pad=0.5", fc="white", ec="black", lw=1.5)
        ax.text(x, y_top, name, ha='center', va='center', fontsize=8.5, fontweight='bold', bbox=bbox_props, color='black')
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
        
        ls = '--' if is_return else '-'
        ax.annotate('', xy=(x_to, y), xytext=(x_from, y),
                    arrowprops=dict(arrowstyle="->", color="black", lw=1.3, linestyle=ls))
        
        mid_x = (x_from + x_to) / 2
        ax.text(mid_x, y + 0.15, f"{i+1}. {label}", ha='center', va='bottom', fontsize=8, color='black',
                bbox=dict(boxstyle="square,pad=0.1", fc="white", ec="none"))
                
    plt.tight_layout()
    filepath = os.path.join(output_dir, filename)
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print(f"Saved: {filename}")


# 1. USE CASE DIAGRAM (UPDATED B&W)
def draw_use_case_diagram():
    fig, ax = plt.subplots(figsize=(10, 7.5), dpi=200)
    ax.set_facecolor('white')
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.axis('off')
    
    ax.text(5, 9.6, "Use Case Diagram: Sistem Kependudukan Kota Tasikmalaya (Multi-Periode DKB)", ha='center', va='center', fontsize=11, fontweight='bold', color='black')
    
    rect = patches.Rectangle((2.2, 0.4), 5.6, 8.6, fill=False, edgecolor='black', linewidth=1.5)
    ax.add_patch(rect)
    ax.text(5, 8.6, "Sistem Kependudukan", ha='center', va='center', fontsize=10, fontweight='bold', color='black')
    
    def draw_actor(x, y, label):
        circle = plt.Circle((x, y+0.4), 0.18, fill=False, color='black', lw=1.5)
        ax.add_patch(circle)
        ax.plot([x, x], [y+0.22, y-0.2], color='black', lw=1.5)
        ax.plot([x-0.25, x+0.25], [y+0.1, y+0.1], color='black', lw=1.5)
        ax.plot([x, x-0.2], [y-0.2, y-0.55], color='black', lw=1.5)
        ax.plot([x, x+0.2], [y-0.2, y-0.55], color='black', lw=1.5)
        ax.text(x, y-0.75, label, ha='center', va='top', fontsize=9, fontweight='bold', color='black')

    draw_actor(1.0, 4.5, "Masyarakat / Publik")
    draw_actor(9.0, 4.5, "Administrator")
    
    pub_cases = [
        (3.6, 7.7, "Pilih Periode DKB\n(2020 - 2025)"),
        (3.6, 6.4, "Lihat Dashboard &\nGrafik Statistik"),
        (3.6, 5.1, "Lihat Peta GIS\nGeospasial Wilayah"),
        (3.6, 3.8, "Lihat & Filter\nProfil Kecamatan"),
        (3.6, 2.5, "Lihat Panduan\nPelayanan SOP"),
        (3.6, 1.2, "Mengisi Kuesioner\nSurvei Kepuasan IKM")
    ]
    
    adm_cases = [
        (6.4, 7.7, "Login Admin"),
        (6.4, 6.4, "Kelola Periode DKB &\nData Kecamatan (CRUD)"),
        (6.4, 5.1, "Kelola Panduan\nPelayanan (CRUD)"),
        (6.4, 3.8, "Audit Log Survei\nKepuasan IKM"),
        (6.4, 2.5, "Ekspor Laporan\nCSV"),
        (6.4, 1.2, "Logout Sesi")
    ]
    
    bbox_ellipse = dict(boxstyle="ellipse,pad=0.4", fc="white", ec="black", lw=1.5)
    
    for x, y, label in pub_cases:
        ax.text(x, y, label, ha='center', va='center', fontsize=7.5, bbox=bbox_ellipse, color='black')
        ax.plot([1.2, x-0.8], [4.5, y], color='black', lw=1.2)
        
    for x, y, label in adm_cases:
        ax.text(x, y, label, ha='center', va='center', fontsize=7.5, bbox=bbox_ellipse, color='black')
        ax.plot([8.8, x+0.8], [4.5, y], color='black', lw=1.2)
        
    plt.tight_layout()
    filepath = os.path.join(output_dir, "use_case_diagram_bw.png")
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print("Saved: use_case_diagram_bw.png")

draw_use_case_diagram()


# 2. ACTIVITY DIAGRAMS (UPDATED FOR MULTI-PERIOD DKB)

draw_activity_diagram("Lihat Dashboard Statistik (Multi-Periode DKB)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/index.html'},
    {'kind': 'process', 'text': 'Fetch GET /api/periode (Muat Daftar Tahun 2020-2025)'},
    {'kind': 'process', 'text': 'Pilih Periode DKB pada Dropdown (Default: 2025 S2)'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan?tahun=Y&semester=S'},
    {'kind': 'process', 'text': 'Server Mengambil Data Agregat Spesifik Periode dari SQLite'},
    {'kind': 'process', 'text': 'Update 4 Widget Card & Highlight Terpadat/Terendah'},
    {'kind': 'process', 'text': 'Update 3 Grafik Chart.js (Penduduk, Pendidikan, Usia)'},
    {'kind': 'end'}
], "activity_pub_dashboard_bw.png")

draw_activity_diagram("Lihat Peta GIS Geospasial (Multi-Periode DKB)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/peta.html'},
    {'kind': 'process', 'text': 'Pilih Periode DKB pada Dropdown Sidebar Peta'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan?tahun=Y&semester=S'},
    {'kind': 'process', 'text': 'Server Mengembalikan Data Lintang/Bujur & Demografi Periode'},
    {'kind': 'process', 'text': 'Update GIS Engine & Re-Plot Marker per Kecamatan'},
    {'kind': 'process', 'text': 'Klik Marker Kecamatan'},
    {'kind': 'process', 'text': 'Tampilkan Pop-up InfoWindow Detail Demografi Periode'},
    {'kind': 'end'}
], "activity_pub_peta_bw.png")

draw_activity_diagram("Lihat & Filter Profil Kecamatan (Multi-Periode DKB)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka http://localhost:3000/data.html'},
    {'kind': 'process', 'text': 'Pilih Periode DKB pada Dropdown Filter'},
    {'kind': 'process', 'text': 'Kirim GET /api/kecamatan?tahun=Y&semester=S'},
    {'kind': 'process', 'text': 'Server Mengembalikan Recordset Kecamatan Spesifik Periode'},
    {'kind': 'process', 'text': 'Filter Nama Kecamatan / Kategori Data'},
    {'kind': 'process', 'text': 'Tampilkan Tabel Komparatif & Rincian Pendidikan/Usia'},
    {'kind': 'end'}
], "activity_pub_profil_bw.png")

draw_activity_diagram("Kelola Data Wilayah Kecamatan CRUD (Multi-Periode DKB)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka Tab "Data Wilayah" di admin.html'},
    {'kind': 'process', 'text': 'Pilih Periode DKB pada Filter Admin'},
    {'kind': 'process', 'text': 'Pilih Aksi: Tambah / Edit / Hapus Data Kecamatan'},
    {'kind': 'process', 'text': 'Isi Form Modal (Nama, Tahun DKB 2020-2025, Semester 1/2, Demografi)'},
    {'kind': 'process', 'text': 'Kirim POST / PUT / DELETE /api/kecamatan/:id'},
    {'kind': 'process', 'text': 'Server Melakukan Mutasi Data dengan Constraint UNIQUE(nama, tahun, semester)'},
    {'kind': 'process', 'text': 'Refresh Tabel Admin & Sinkronisasi Real-Time ke Port 3000'},
    {'kind': 'end'}
], "activity_adm_kecamatan_bw.png")


# 3. SEQUENCE DIAGRAMS (UPDATED FOR MULTI-PERIOD DKB)

draw_sequence_diagram("Lihat Dashboard Statistik (Multi-Periode DKB)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/index.html"),
        (1, 2, "GET /api/periode"),
        (2, 3, "SELECT DISTINCT tahun, semester FROM kecamatan"),
        (3, 2, "Return List 12 Periode (2020-2025)"),
        (2, 1, "Populate Dropdown 'Pilih Periode DKB'"),
        (0, 1, "Pilih Periode (misal: 2024 Semester 01)"),
        (1, 2, "GET /api/kecamatan?tahun=2024&semester=1"),
        (2, 3, "SELECT * FROM kecamatan WHERE tahun=2024 AND semester=1"),
        (3, 2, "Return 10 Recordset Kecamatan"),
        (2, 1, "Response JSON Data Agregat 2024 S1"),
        (1, 0, "Update 4 Widgets & Render 3 Chart.js Visualizations")
    ], "sequence_pub_dashboard_bw.png")

draw_sequence_diagram("Lihat Peta GIS Geospasial (Multi-Periode DKB)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/peta.html"),
        (1, 2, "GET /api/periode"),
        (2, 1, "Populate Dropdown Periode DKB"),
        (0, 1, "Pilih Periode (misal: 2023 Semester 02)"),
        (1, 2, "GET /api/kecamatan?tahun=2023&semester=2"),
        (2, 3, "SELECT * FROM kecamatan WHERE tahun=2023 AND semester=2"),
        (3, 2, "Return Data Lintang/Bujur & Demografi"),
        (2, 1, "Response JSON List Wilayah 2023 S2"),
        (1, 0, "Re-Plot GIS Map Markers & Update InfoWindows")
    ], "sequence_pub_peta_bw.png")

draw_sequence_diagram("Lihat & Filter Profil Kecamatan (Multi-Periode DKB)",
    ["Publik (Actor)", "Client Browser", "Public Server (Port 3000)", "SQLite Database"],
    [
        (0, 1, "Akses http://localhost:3000/data.html"),
        (0, 1, "Pilih Periode (misal: 2021 Semester 01)"),
        (1, 2, "GET /api/kecamatan?tahun=2021&semester=1"),
        (2, 3, "SELECT * FROM kecamatan WHERE tahun=2021 AND semester=1"),
        (3, 2, "Return Recordset Kecamatan"),
        (2, 1, "Response JSON Data 2021 S1"),
        (0, 1, "Pilih Kecamatan pada Dropdown Filter"),
        (1, 0, "Filter & Tampilkan Detail Pendidikan & Usia")
    ], "sequence_pub_profil_bw.png")

draw_sequence_diagram("Kelola Data Wilayah Kecamatan CRUD (Multi-Periode DKB)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Pilih Periode DKB (misal: 2025 S2) pada Admin Panel"),
        (1, 2, "GET /api/kecamatan?tahun=2025&semester=2 (+ Cookie)"),
        (2, 3, "SELECT * FROM kecamatan WHERE tahun=2025 AND semester=2"),
        (3, 2, "Return Data Wilayah Periode"),
        (2, 1, "Render Tabel Admin per Periode"),
        (0, 1, "Input Form Modal (Nama, Tahun 2025, Sem 2, Demografi)"),
        (1, 2, "POST / PUT / DELETE /api/kecamatan/:id (+ Cookie)"),
        (2, 3, "INSERT/UPDATE/DELETE WITH UNIQUE(nama, tahun, semester)"),
        (3, 2, "DB Query Callback Success"),
        (2, 1, "Response 201 Created / 200 OK"),
        (1, 0, "Refresh Tabel Admin & Real-Time Sync ke Port 3000")
    ], "sequence_adm_kecamatan_bw.png")

print("Updated Multi-Period DKB UML Diagrams generated successfully!")
