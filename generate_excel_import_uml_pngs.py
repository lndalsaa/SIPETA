import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

output_dir = r"C:\Users\Lindaa\.gemini\antigravity\brain\13101412-9b9d-4f81-83b5-c39caee395dc"

plt.rcParams['font.family'] = 'DejaVu Sans'
plt.rcParams['font.size'] = 9

def draw_activity_diagram(title, steps, filename):
    fig, ax = plt.subplots(figsize=(7, max(6.5, len(steps) * 1.1)), dpi=200)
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


# 1. USE CASE DIAGRAM (UPDATED WITH EXCEL IMPORT)
def draw_use_case_diagram():
    fig, ax = plt.subplots(figsize=(10, 8), dpi=200)
    ax.set_facecolor('white')
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.axis('off')
    
    ax.text(5, 9.6, "Use Case Diagram: Sistem Kependudukan Tasikmalaya (Fitur Impor Excel DKB)", ha='center', va='center', fontsize=11, fontweight='bold', color='black')
    
    rect = patches.Rectangle((2.2, 0.3), 5.6, 8.8, fill=False, edgecolor='black', linewidth=1.5)
    ax.add_patch(rect)
    ax.text(5, 8.7, "Sistem Kependudukan", ha='center', va='center', fontsize=10, fontweight='bold', color='black')
    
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
        (3.6, 7.8, "Pilih Periode DKB\n(2020 - 2026)"),
        (3.6, 6.5, "Lihat Dashboard &\nGrafik Statistik"),
        (3.6, 5.2, "Lihat Peta GIS\nGeospasial Wilayah"),
        (3.6, 3.9, "Lihat & Filter\nProfil Kecamatan"),
        (3.6, 2.6, "Lihat Panduan\nPelayanan SOP"),
        (3.6, 1.3, "Mengisi Kuesioner\nSurvei Kepuasan IKM")
    ]
    
    adm_cases = [
        (6.4, 7.8, "Login Admin"),
        (6.4, 6.5, "Impor Data Periodik\nvia Excel (.xlsx/.csv)"),
        (6.4, 5.2, "Kelola Data Wilayah\nKecamatan (CRUD)"),
        (6.4, 3.9, "Kelola Panduan\nPelayanan (CRUD)"),
        (6.4, 2.6, "Audit Log Survei &\nEkspor Laporan CSV"),
        (6.4, 1.3, "Logout Sesi")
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


# 2. ACTIVITY DIAGRAM (EXCEL DATA IMPORT - ADMIN)
draw_activity_diagram("Impor Data Periodik DKB via Excel (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Klik tombol "Impor Data Excel" di Tab Data Wilayah'},
    {'kind': 'process', 'text': 'Modal Dialog #modal-import-excel Terbuka'},
    {'kind': 'process', 'text': 'Pilih Tahun Target DKB (misal: 2026) & Semester (01/02)'},
    {'kind': 'process', 'text': 'Unggah Berkas Excel (.xlsx/.csv) atau Unduh Template Sample'},
    {'kind': 'process', 'text': 'Klik "Proses Impor Excel"'},
    {'kind': 'process', 'text': 'Kirim POST /api/kecamatan/import (FormData Multipart)'},
    {'kind': 'process', 'text': 'Server Mengurai Berkas Excel via SheetJS (XLSX) ke Array JSON'},
    {'kind': 'process', 'text': 'Eksekusi SQL ON CONFLICT(nama, tahun, semester) DO UPDATE pada SQLite'},
    {'kind': 'process', 'text': 'Tampilkan Notifikasi Alert Sukses "Berhasil mengimpor X data..."'},
    {'kind': 'process', 'text': 'Refresh Tabel Admin & Switch ke Periode DKB Hasil Impor'},
    {'kind': 'end'}
], "activity_adm_import_excel_bw.png")


# 3. SEQUENCE DIAGRAM (EXCEL DATA IMPORT - ADMIN)
draw_sequence_diagram("Impor Data Periodik DKB via Excel (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Klik tombol 'Impor Data Excel'"),
        (1, 0, "Buka Modal Dialog Impor Excel & Template Link"),
        (0, 1, "Pilih File (.xlsx/.csv), Tahun Target, & Semester"),
        (0, 1, "Klik 'Proses Impor Excel'"),
        (1, 2, "POST /api/kecamatan/import (FormData + Cookie)"),
        (2, 2, "Middleware requireAuth (Verifikasi Sesi)"),
        (2, 2, "Parse Buffer Berkas Excel via XLSX Library"),
        (2, 3, "BEGIN TRANSACTION & INSERT INTO kecamatan ON CONFLICT DO UPDATE"),
        (3, 2, "COMMIT Success Callback"),
        (2, 1, "Response 200 OK ({ success: true, count: 10, message })"),
        (1, 0, "Tampilkan Alert Sukses Impor & Switch ke Periode DKB Terbaru")
    ], "sequence_adm_import_excel_bw.png")

print("Generated Excel Import UML Diagrams successfully!")
