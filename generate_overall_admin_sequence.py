import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

output_dir = r"C:\Users\Lindaa\.gemini\antigravity\brain\13101412-9b9d-4f81-83b5-c39caee395dc"

plt.rcParams['font.family'] = 'DejaVu Sans'
plt.rcParams['font.size'] = 8.5

def draw_overall_sequence():
    lifelines = ["Administrator\n(Actor)", "Client Browser\n(Admin Panel)", "Admin Server\n(Port 8000)", "SQLite Database\n(database.sqlite)"]
    messages = [
        # 1. Login & Auth
        (0, 1, "Input Username & Password (admin / admin123)", False),
        (1, 2, "POST /api/login (Kredensial)", False),
        (2, 2, "Verifikasi Kredensial Admin", False),
        (2, 1, "Set-Cookie: admin_session=authenticated & 200 OK", True),
        (1, 0, "Render Control Panel Admin (admin.html)", True),
        
        # 2. Data Wilayah (CRUD & Excel Import)
        (0, 1, "Pilih Periode DKB / Input Form Modal / Unggah Excel", False),
        (1, 2, "POST/PUT/DELETE /api/kecamatan atau /import (+ Cookie)", False),
        (2, 2, "Middleware requireAuth (Verifikasi Sesi Cookie)", False),
        (2, 3, "INSERT / UPDATE / DELETE FROM kecamatan (UNIQUE)", False),
        (3, 2, "DB Query Success Callback", True),
        (2, 1, "Response 200 OK / 201 Created (JSON Result)", True),
        (1, 0, "Refresh Tabel Data Wilayah Admin", True),
        
        # 3. Konfig Pelayanan (CRUD)
        (0, 1, "Input Form Modal SOP Pelayanan", False),
        (1, 2, "POST/PUT/DELETE /api/pelayanan/:id (+ Cookie)", False),
        (2, 3, "INSERT / UPDATE / DELETE FROM pelayanan", False),
        (3, 2, "DB Query Success Callback", True),
        (2, 1, "Response 200 OK (JSON Result)", True),
        (1, 0, "Refresh Tabel Panduan Pelayanan", True),
        
        # 4. Audit Survei & Export CSV
        (0, 1, "Buka Tab Hasil Survei IKM & Klik Ekspor CSV", False),
        (1, 2, "GET /api/survei (+ Cookie)", False),
        (2, 3, "SELECT s.*, p.nama_layanan FROM survei_kepuasan s", False),
        (3, 2, "Return Recordset Log Survei", True),
        (2, 1, "Response JSON Log Survei & Auto-Download CSV", True),
        
        # 5. Logout
        (0, 1, "Klik tombol 'Keluar' & Konfirmasi", False),
        (1, 2, "POST /api/logout", False),
        (2, 1, "Set-Cookie: admin_session=; Expires=1970 (Cookie Cleared)", True),
        (1, 0, "Redirect Browser ke login.html", True)
    ]

    num_lifelines = len(lifelines)
    fig_width = 10
    fig_height = 14
    
    fig, ax = plt.subplots(figsize=(fig_width, fig_height), dpi=200)
    ax.set_facecolor('white')
    
    x_coords = [1 + i * (8 / max(num_lifelines - 1, 1)) for i in range(num_lifelines)]
    y_top = 13.5
    y_bottom = 0.5
    
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 14.5)
    ax.axis('off')
    
    ax.text(5, 14.1, "Sequence Diagram Keseluruhan Sistem: Dashboard Admin (Port 8000)", ha='center', va='center', fontsize=11, fontweight='bold', color='black')
    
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
        is_return = msg[3]
        
        x_from = x_coords[from_idx]
        x_to = x_coords[to_idx]
        
        ls = '--' if is_return else '-'
        ax.annotate('', xy=(x_to, y), xytext=(x_from, y),
                    arrowprops=dict(arrowstyle="->", color="black", lw=1.3, linestyle=ls))
        
        mid_x = (x_from + x_to) / 2
        ax.text(mid_x, y + 0.12, f"{i+1}. {label}", ha='center', va='bottom', fontsize=7.5, color='black',
                bbox=dict(boxstyle="square,pad=0.1", fc="white", ec="none"))
                
    plt.tight_layout()
    filepath = os.path.join(output_dir, "sequence_admin_overall_bw.png")
    plt.savefig(filepath, dpi=200, bbox_inches='tight', facecolor='white')
    plt.close()
    print("Saved: sequence_admin_overall_bw.png")

draw_overall_sequence()
