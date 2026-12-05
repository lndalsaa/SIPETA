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


# 1. ACTIVITY DIAGRAM: MANUAL KECAMATAN CRUD (SATU PER SATU)
draw_activity_diagram("Tambah Data Wilayah Manual Satu Per Satu (Admin)", [
    {'kind': 'start'},
    {'kind': 'process', 'text': 'Buka Tab "Data Wilayah" di admin.html'},
    {'kind': 'process', 'text': 'Klik Tombol "Tambah Data Wilayah"'},
    {'kind': 'process', 'text': 'Modal Form #modal-kecamatan Terbuka'},
    {'kind': 'process', 'text': 'Isi Form (Nama Kecamatan, Tahun DKB, Semester 01/02, Lintang, Bujur)'},
    {'kind': 'process', 'text': 'Isi Rincian Demografi (Penduduk, KK, L/P, Wajib KTP, KIA, Pendidikan, Usia)'},
    {'kind': 'process', 'text': 'Klik Tombol "Simpan Data"'},
    {'kind': 'process', 'text': 'Kirim POST /api/kecamatan (Payload JSON)'},
    {'kind': 'process', 'text': 'Server Meng-insert Record Baru ke Tabel kecamatan di SQLite'},
    {'kind': 'process', 'text': 'Tampilkan Alert "Data kecamatan berhasil ditambahkan!"'},
    {'kind': 'process', 'text': 'Refresh Tabel Admin & Sinkronisasi Real-Time ke Port 3000'},
    {'kind': 'end'}
], "activity_adm_kecamatan_manual_bw.png")


# 2. SEQUENCE DIAGRAM: MANUAL KECAMATAN CRUD (SATU PER SATU)
draw_sequence_diagram("Tambah Data Wilayah Manual Satu Per Satu (Admin)",
    ["Admin (Actor)", "Client Browser", "Admin Server (Port 8000)", "SQLite Database"],
    [
        (0, 1, "Klik tombol 'Tambah Data Wilayah'"),
        (1, 0, "Buka Form Modal Input #modal-kecamatan"),
        (0, 1, "Input Nama, Tahun, Semester, Koordinat, & Demografi"),
        (0, 1, "Klik tombol 'Simpan Data'"),
        (1, 2, "POST /api/kecamatan (Payload JSON + Cookie)"),
        (2, 2, "Middleware requireAuth (Verifikasi Sesi Cookie)"),
        (2, 3, "INSERT INTO kecamatan (...) VALUES (...)"),
        (3, 2, "Return Callback Success (lastID)"),
        (2, 1, "Response 201 Created ({ id, message })"),
        (1, 0, "Tampilkan Alert 'Data berhasil ditambahkan!' & Refresh Tabel")
    ], "sequence_adm_kecamatan_manual_bw.png")

print("Generated Manual CRUD UML Diagrams successfully!")
