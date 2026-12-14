// SANGABUYE SIS - SAFE NON-INTRUSIVE FULL BACKUP & EXCEL EXPORT MODULE
(function() {
  const TABLES = [
    'users_profile', 'academic_students', 'students', 'exam_marks', 'exam_results',
    'accounting_receipts', 'fee_structures', 'ffars_vouchers', 'payroll_records',
    'library_books', 'library_loans', 'discipline_cases', 'discipline_committee_logs',
    'school_prefects', 'student_clearances', 'tod_rosters', 'tod_duty_reports',
    'staff_attendance', 'lesson_coverage_logs', 'leave_requests', 'deputy_inspections',
    'deputy_visitors', 'school_announcements'
  ];

  window.downloadFullSchoolBackup = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      for (const t of TABLES) {
        try { await SGB.pullFromCloud(t); } catch (e) {}
      }
    }
    const payload = {
      school: 'SHULE YA SEKONDARI SANGABUYE - ILEMELA MC',
      exported_at: new Date().toISOString(),
      tables: {}
    };
    let totalRecords = 0;
    TABLES.forEach(t => {
      const rows = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select(t) || []) : [];
      payload.tables[t] = rows;
      totalRecords += rows.length;
    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'SANGABUYE_SIS_BACKUP_' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    alert('✅ Nakala Kamili ya Mfumo (Rekodi ' + totalRecords + ') imepakuliwa salama!');
  };

  window.exportTableToExcelCsv = function(tableName, fileLabel) {
    const rows = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select(tableName) || []) : [];
    if (!rows.length) return alert('⚠️ Hakuna data kwenye jedwali la ' + fileLabel + ' kwa sasa.');
    const headers = [...new Set(rows.flatMap(r => Object.keys(r)))];
    const csvLines = [
      headers.join(','),
      ...rows.map(r => headers.map(h => '"' + String(r[h] ?? '').replace(/"/g, '""') + '"').join(','))
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'SANGABUYE_' + fileLabel + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
  };
  window.restoreSchoolBackupFile = function(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!confirm('⚠️ Je, una uhakika unataka kurejesha data kutoka kwenye faili hili la nakala?')) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      try {
        const data = JSON.parse(ev.target.result);
        if (!data.tables) return alert('❌ Faili hili si nakala halali ya Sangabuye SIS!');
        let restoredCount = 0;
        Object.keys(data.tables).forEach(tbl => {
          const arr = data.tables[tbl] || [];
          const existing = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select(tbl) : [];
          const existingIds = new Set(existing.map(x => String(x.id)));
          arr.forEach(item => {
            if (!existingIds.has(String(item.id)) && typeof SGB !== 'undefined' && SGB.insert) {
              SGB.insert(tbl, item);
              restoredCount++;
            }
          });
        });
        alert('✅ Imefanikiwa kurejesha rekodi ' + restoredCount + ' zilizokuwa zimekosekana!');
        window.location.reload();
      } catch (err) {
        alert('❌ Hitilafu wakati wa kusoma faili la nakala: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  window.openSgbBackupModal = function() {
    let m = document.getElementById('sgbBackupModalBox');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'sgbBackupModalBox';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;';
    m.innerHTML = `
      <div style="background:#fff;width:100%;max-width:540px;border-radius:12px;padding:18px;box-shadow:0 15px 40px rgba(0,0,0,0.3);font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">
          <strong style="color:#0f294a;font-size:15px;">🔒 HIFADHI NAKALA & EXCEL (FULL SYSTEM BACKUP)</strong>
          <button onclick="document.getElementById('sgbBackupModalBox').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 9px;border-radius:6px;cursor:pointer;font-weight:bold;">✕</button>
        </div>
        <p style="font-size:12.5px;color:#475569;margin-top:0;">Pakua nakala kamili ya data zote za shule au hamisha orodha kwenda Microsoft Excel:</p>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <button onclick="downloadFullSchoolBackup()" style="background:#059669;color:#fff;border:none;padding:10px;border-radius:7px;font-weight:bold;cursor:pointer;font-size:13px;">📥 1. Pakua Nakala Kamili ya Mfumo Wote (.JSON)</button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button onclick="exportTableToExcelCsv('academic_students','WANAFUNZI')" style="background:#1d4ed8;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;cursor:pointer;font-size:12px;">📊 Excel: Wanafunzi</button>
            <button onclick="exportTableToExcelCsv('accounting_receipts','MALIPO_ADA')" style="background:#0f294a;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;cursor:pointer;font-size:12px;">📊 Excel: Malipo & Risiti</button>
            <button onclick="exportTableToExcelCsv('discipline_cases','NIDHAMU')" style="background:#b91c1c;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;cursor:pointer;font-size:12px;">📊 Excel: Kesi za Nidhamu</button>
            <button onclick="exportTableToExcelCsv('student_clearances','CLEARANCE')" style="background:#7c3aed;color:#fff;border:none;padding:9px;border-radius:7px;font-weight:bold;cursor:pointer;font-size:12px;">📊 Excel: Clearance</button>
          </div>
          <div style="background:#f8fafc;border:1px dashed #94a3b8;padding:10px;border-radius:7px;margin-top:4px;">
            <label style="font-size:12px;font-weight:bold;color:#0f294a;display:block;margin-bottom:4px;">♻️ Rejesha Data Kutoka Kwenye Faili la Backup (.JSON):</label>
            <input type="file" accept=".json" onchange="restoreSchoolBackupFile(this)" style="font-size:12px;">
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  };

  window.addEventListener('DOMContentLoaded', function() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = '🔒 Backup';
    btn.title = 'Pakua Nakala Kamili ya Data & Excel';
    btn.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:9998;background:#0f294a;color:#fff;border:2px solid #fff;padding:9px 14px;border-radius:30px;font-weight:bold;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.28);cursor:pointer;';
    btn.onclick = openSgbBackupModal;
    document.body.appendChild(btn);
  });
})();
