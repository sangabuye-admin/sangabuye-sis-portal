// SANGABUYE SIS - DEDICATED REAMS MANAGEMENT MODULE FOR ACCOUNTANT (STUDENTS, TEACHERS, RECEIVE, ISSUE & 10 A4 PDF REPORTS)
(function() {
  const REAM_REPORTS_10 = [
    { id: 1, title: '1. Taarifa Kuu ya Mapokezi, Matumizi na Salio la Rimu (Stock Summary)' },
    { id: 2, title: '2. Daftari la Wanafunzi Waliokabidhi Rimu (Received Reams Register)' },
    { id: 3, title: '3. Orodha ya Wanafunzi Wanaodaiwa Rimu (Pending Reams Defaulters)' },
    { id: 4, title: '4. Uchambuzi wa Ukusanyaji wa Rimu Kwa Madarasa (Class Summary)' },
    { id: 5, title: '5. Uchambuzi wa Rimu Kwa Kategori (Kutwa, Hostel & Kambi ya Masomo)' },
    { id: 6, title: '6. Daftari la Matumizi ya Rimu Ofisini & Mitihani (Reams Issue Log)' },
    { id: 7, title: '7. Matumizi ya Rimu Kwa Kila Mwalimu / Mtumiaji (Usage by Recipient)' },
    { id: 8, title: '8. Taarifa ya Thamani ya Rimu Kwa Bei ya Sokoni (Market Valuation)' },
    { id: 9, title: '9. Taarifa ya Salio la Rimu Kwa Kila Aina (Balance by Ream Brand)' },
    { id: 10, title: '10. Taarifa ya Ukaguzi wa Rimu Kwa Mkuu wa Shule (Audit A4 Report)' }
  ];

  function getAcadStudentsForReams() {
    if (typeof SGB === 'undefined' || !SGB.select) return [];
    const a = SGB.select('academic_students') || [];
    const b = SGB.select('students') || [];
    const map = new Map();
    [...a, ...b].forEach(s => {
      const name = (s.full_name || s.name || '').trim();
      if (name && !map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), {
          id: s.id || name,
          full_name: name,
          gender: s.gender || '-',
          class_name: s.class_name || s.form || '-',
          prem_no: s.prem_no || s.reg_no || '-',
          student_category: s.student_category || 'Kutwa'
        });
      }
    });
    return Array.from(map.values()).sort((x, y) => x.full_name.localeCompare(y.full_name));
  }

  // Vuta orodha ya Walimu na Watumishi wote waliosajiliwa (Taaluma / Users / Payroll)
  function getRegisteredTeachersForReams() {
    if (typeof SGB === 'undefined' || !SGB.select) return [];
    const users = (SGB.select('users_profile') || []).filter(u => (u.role || '').toLowerCase() !== 'student');
    const payroll = SGB.select('staff_payroll') || [];
    const allocs = SGB.select('subject_allocations') || [];
    const map = new Map();

    users.forEach(u => {
      const nm = (u.full_name || u.name || u.username || '').trim();
      if (nm && !map.has(nm.toLowerCase())) {
        map.set(nm.toLowerCase(), { name: nm, role: u.job_title || u.role || 'Mwalimu' });
      }
    });
    payroll.forEach(p => {
      const nm = (p.name || p.staff_name || '').trim();
      if (nm && !map.has(nm.toLowerCase())) {
        map.set(nm.toLowerCase(), { name: nm, role: p.job_title || 'Mtumishi' });
      }
    });
    allocs.forEach(al => {
      const nm = (al.teacher_name || '').trim();
      if (nm && !map.has(nm.toLowerCase())) {
        map.set(nm.toLowerCase(), { name: nm, role: 'Mwalimu (' + (al.subject || 'Taaluma') + ')' });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  function getRegisteredReamTypes() {
    const saved = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('ream_types') || []) : [];
    const names = new Set(['A4 Photocopy Paper (80gsm)', 'Double A (A4)', 'Mondo / Typek (A4)', 'Ruled Paper (Foolscap)']);
    saved.forEach(x => { if (x && x.name) names.add(x.name.trim()); });
    ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_received') || []) : []).forEach(r => { if (r.ream_type) names.add(r.ream_type.trim()); });
    return Array.from(names);
  }

  window.openAccountantReamsHub = async function(defaultSubTab = 'receive') {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await Promise.allSettled([
        SGB.pullFromCloud('academic_students'),
        SGB.pullFromCloud('users_profile'),
        SGB.pullFromCloud('subject_allocations'),
        SGB.pullFromCloud('reams_received'),
        SGB.pullFromCloud('reams_issued'),
        SGB.pullFromCloud('ream_types')
      ]);
    }
    const old = document.getElementById('sgbReamsHubModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbReamsHubModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.84);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1040px;max-height:95vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
          '<strong style="color:#0f294a;font-size:15.5px;">📦 KITOVU MAALUM CHA USIMAMIZI WA RIMU (REAMS MANAGEMENT)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbReamsHubModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;background:#f1f5f9;padding:8px;border-radius:8px;">' +
          '<button type="button" id="rmTabBtn_receive" onclick="switchReamsSubTab(\'receive\')" style="background:#1d4ed8;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📥 1. Kupokea Rimu (Wanafunzi)</button>' +
          '<button type="button" id="rmTabBtn_issue" onclick="switchReamsSubTab(\'issue\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📤 2. Matumizi ya Rimu (Walimu & Ofisi)</button>' +
          '<button type="button" id="rmTabBtn_reports" onclick="switchReamsSubTab(\'reports\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📊 3. Ripoti 10 za Rimu (A4 PDF)</button>' +
        '</div>' +

        '<div id="reamsHubBodyArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    switchReamsSubTab(defaultSubTab);
  };
  window.switchReamsSubTab = function(tab) {
    ['receive', 'issue', 'reports'].forEach(t => {
      const b = document.getElementById('rmTabBtn_' + t);
      if (b) b.style.background = (t === tab) ? '#1d4ed8' : '#475569';
    });

    const area = document.getElementById('reamsHubBodyArea');
    if (!area) return;

    const students = getAcadStudentsForReams();
    const teachers = getRegisteredTeachersForReams();
    const classes = [...new Set(students.map(s => s.class_name).filter(c => c && c !== '-'))].sort();
    const reamTypes = getRegisteredReamTypes();
    const receivedList = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_received') || []) : [];
    const issuedList = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_issued') || []) : [];

    const totRec = receivedList.reduce((s, x) => s + Number(x.qty || 0), 0);
    const totIss = issuedList.reduce((s, x) => s + Number(x.qty || 0), 0);
    const stockBal = totRec - totIss;
    const todayIso = new Date().toISOString().slice(0, 10);

    if (tab === 'receive') {
      area.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px;">' +
          '<div style="background:#eff6ff;border-left:4px solid #1d4ed8;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#1e3a8a;">JUMLA ZILIZOPOKELEWA</small><h3 style="margin:3px 0 0;color:#0f294a;">' + totRec + ' Rimu</h3></div>' +
          '<div style="background:#fef2f2;border-left:4px solid #dc2626;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#7f1d1d;">JUMLA ZILIZOTUMIKA</small><h3 style="margin:3px 0 0;color:#7f1d1d;">' + totIss + ' Rimu</h3></div>' +
          '<div style="background:#ecfdf5;border-left:4px solid #059669;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#065f46;">SALIO LILILOPO STOO</small><h3 style="margin:3px 0 0;color:#065f46;">' + stockBal + ' Rimu</h3></div>' +
        '</div>' +

        '<div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:8px;margin-bottom:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
          '<strong style="font-size:12px;color:#0f294a;">🏷️ Sajili Aina Mpya ya Rimu:</strong>' +
          '<input type="text" id="newReamTypeName" placeholder="Andika jina la rimu (mf. Conqueror A4, Mondo 80gsm)..." style="flex:1;min-width:220px;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          '<button type="button" onclick="registerNewReamType()" style="background:#0f294a;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">➕ Hifadhi Aina ya Rimu</button>' +
        '</div>' +

        '<div style="border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#1e3a8a;">📥 1A. Pokea Rimu Kutoka Kwa Mwanafunzi (Tafuta Jina au Chagua Darasa)</h4>' +
          '<div style="display:grid;grid-template-columns:180px 1fr;gap:8px;margin-bottom:8px;">' +
            '<select id="rmClassFilter" onchange="filterReamStudentsList()" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
              '<option value="ALL">Madarasa Yote (' + students.length + ')</option>' +
              classes.map(c => '<option value="' + c + '">' + c + '</option>').join('') +
            '</select>' +
            '<input type="text" id="rmStudentSearchInput" list="rmStudentsDatalist" oninput="onReamStudentTyped()" placeholder="Anza kuandika herufi chache za jina la mwanafunzi (mfumo utatafuta madarasa yote)..." style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12.5px;">' +
            '<datalist id="rmStudentsDatalist">' + students.map(s => '<option value="' + s.full_name + '">' + s.class_name + ' | ' + s.student_category + ' | PREM: ' + s.prem_no + '</option>').join('') + '</datalist>' +
          '</div>' +
          '<div id="rmStudentPreviewBanner" style="margin-bottom:8px;"></div>' +

          '<form onsubmit="saveStudentReamReceipt(event)" style="display:grid;grid-template-columns:1.5fr 0.7fr 1fr 1fr auto;gap:8px;align-items:end;">' +
            '<div><label style="font-size:11px;font-weight:bold;">Aina ya Rimu:</label><input type="text" id="rmTypeInput" list="rmTypesDatalist" required value="' + (reamTypes[0] || 'A4 Photocopy Paper (80gsm)') + '" placeholder="Chagua au andika aina ya rimu..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><datalist id="rmTypesDatalist">' + reamTypes.map(t => '<option value="' + t + '">').join('') + '</datalist></div>' +
            '<div><label style="font-size:11px;font-weight:bold;">Idadi (Rimu):</label><input type="number" id="rmQtyInput" min="1" value="1" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
            '<div><label style="font-size:11px;font-weight:bold;">Bei Sokoni (Hiari - TZS):</label><input type="number" id="rmMarketPrice" min="0" placeholder="Sio lazima (mf. 12000)" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
            '<div><label style="font-size:11px;font-weight:bold;">Tarehe:</label><input type="date" id="rmDateInput" value="' + todayIso + '" required style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
            '<button type="submit" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">✅ Pokea & Hifadhi</button>' +
          '</form>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#0f294a;font-size:13px;">☑️ 1B. Pitia Orodha ya Wanafunzi & Weka Tiki (Quick Check-off)</strong>' +
            '<select id="rmTickClassSel" onchange="renderReamsQuickTickTable()" style="padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
              '<option value="ALL">Chagua Darasa Kupitia (Yote)</option>' +
              classes.map(c => '<option value="' + c + '">' + c + '</option>').join('') +
            '</select>' +
          '</div>' +
          '<div id="rmQuickTickTableBox" style="max-height:230px;overflow-y:auto;"></div>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<strong style="color:#0f294a;font-size:13px;">📋 1C. Kumbukumbu za Rimu Zilizopokelewa (' + receivedList.length + ')</strong>' +
          '<table style="width:100%;border-collapse:collapse;font-size:11.8px;margin-top:8px;">' +
            '<thead><tr style="background:#eff6ff;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Tarehe</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwanafunzi</th><th style="border:1px solid #cbd5e1;padding:5px;">Kidato</th><th style="border:1px solid #cbd5e1;padding:5px;">Kategori</th><th style="border:1px solid #cbd5e1;padding:5px;">Aina ya Rimu</th><th style="border:1px solid #cbd5e1;padding:5px;">Idadi</th><th style="border:1px solid #cbd5e1;padding:5px;">Bei Sokoni</th><th style="border:1px solid #cbd5e1;padding:5px;">Futa</th></tr></thead>' +
            '<tbody>' +
              (receivedList.map((r, i) => '<tr>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (i + 1) + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (r.tx_date || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + r.student_name + '</b></td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (r.class_name || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (r.student_category || 'Kutwa') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (r.ream_type || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><b>' + r.qty + '</b></td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:right;">' + (r.market_price ? Number(r.market_price).toLocaleString() : '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><button type="button" onclick="deleteReamReceipt(\'' + r.id + '\')" style="background:#dc2626;color:#fff;border:none;padding:2px 6px;border-radius:4px;cursor:pointer;">✕</button></td>' +
              '</tr>').join('') || '<tr><td colspan="9" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna rimu zilizopokelewa bado.</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>';

      renderReamsQuickTickTable();
      return;
    }
    if (tab === 'issue') {
      const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
      const issuerName = currUser.full_name || currUser.name || 'Mhasibu wa Shule';
      const issuerTitle = currUser.job_title || 'Mhasibu wa Shule (School Accountant)';
      const nextNo = issuedList.length + 1;

      area.innerHTML =
        '<div style="border:1.5px solid #fca5a5;background:#fef2f2;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#7f1d1d;">📤 2. Rekodi Matumizi ya Rimu (Salio Lililopo: ' + stockBal + ' Rimu)</h4>' +
          '<form onsubmit="saveReamUsageIssue(event)" style="display:flex;flex-direction:column;gap:8px;font-size:12px;">' +
            '<div style="display:grid;grid-template-columns:70px 145px 1.4fr 1.2fr 90px;gap:8px;">' +
              '<div><label style="font-weight:bold;">Na. (Auto):</label><input type="text" value="' + nextNo + '" readonly style="background:#e2e8f0;font-weight:bold;text-align:center;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Tarehe:</label><input type="date" id="issDate" value="' + todayIso + '" required style="padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Jina la Mtumiaji (Chagua Mwalimu au Andika):</label>' +
                '<input type="text" id="issRecipient" list="issTeachersDatalist" required placeholder="Chagua mwalimu wa taaluma au andika jina..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
                '<datalist id="issTeachersDatalist">' + teachers.map(t => '<option value="' + t.name + '">' + t.role + '</option>').join('') + '</datalist>' +
              '</div>' +
              '<div><label style="font-weight:bold;">Aina ya Rimu Aliyotumia:</label><select id="issReamType" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
                reamTypes.map(t => '<option value="' + t + '">' + t + '</option>').join('') +
              '</select></div>' +
              '<div><label style="font-weight:bold;">Idadi:</label><input type="number" id="issQty" min="1" value="1" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '</div>' +

            '<div>' +
              '<label style="font-weight:bold;">Lengo la Matumizi (Word Features):</label>' +
              '<div style="display:flex;gap:4px;background:#f8fafc;border:1px solid #cbd5e1;border-bottom:none;padding:4px;border-radius:5px 5px 0 0;">' +
                '<button type="button" onclick="document.execCommand(\'bold\',false,null)" style="padding:2px 7px;font-weight:bold;">B</button>' +
                '<button type="button" onclick="document.execCommand(\'italic\',false,null)" style="padding:2px 7px;font-style:italic;">I</button>' +
                '<button type="button" onclick="document.execCommand(\'underline\',false,null)" style="padding:2px 7px;text-decoration:underline;">U</button>' +
                '<button type="button" onclick="document.execCommand(\'insertOrderedList\',false,null)" style="padding:2px 7px;">1. Orodha</button>' +
                '<button type="button" onclick="document.execCommand(\'insertUnorderedList\',false,null)" style="padding:2px 7px;">• Vitone</button>' +
              '</div>' +
              '<div id="issPurposeEditor" contenteditable="true" style="min-height:64px;background:#fff;border:1px solid #cbd5e1;padding:8px;border-radius:0 0 5px 5px;outline:none;">Kwa ajili ya uchapishaji wa mitihani na nyaraka za shule.</div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:1fr 1.2fr 1.2fr 1fr;gap:8px;align-items:end;">' +
              '<div><label style="font-weight:bold;">Sahihi ya Mpokeaji:</label><select id="issRecSigMode" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"><option value="SYSTEM">✅ Weka Sahihi ya Mfumo</option><option value="MANUAL">✍️ Atasaini Mwenyewe (Wazi)</option></select></div>' +
              '<div><label style="font-weight:bold;">Jina la Mtoaji (Aliyelogin):</label><input type="text" id="issIssuerName" value="' + issuerName + '" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Wadhifa (Auto / Hariri):</label><input type="text" id="issIssuerTitle" value="' + issuerTitle + '" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Sahihi ya Mtoaji:</label><select id="issSigMode" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"><option value="SYSTEM">✅ Weka Sahihi ya Mfumo</option><option value="MANUAL">✍️ Saini ya Mkono (Wazi)</option></select></div>' +
            '</div>' +

            '<button type="submit" style="background:#dc2626;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📤 Hifadhi Matumizi ya Rimu</button>' +
          '</form>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<strong style="color:#0f294a;font-size:13px;">📋 Daftari la Matumizi ya Rimu (' + issuedList.length + ')</strong>' +
          '<table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-top:8px;">' +
            '<thead><tr style="background:#fef2f2;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Tarehe</th><th style="border:1px solid #cbd5e1;padding:5px;">Mtumiaji</th><th style="border:1px solid #cbd5e1;padding:5px;">Aina ya Rimu</th><th style="border:1px solid #cbd5e1;padding:5px;">Idadi</th><th style="border:1px solid #cbd5e1;padding:5px;">Lengo la Matumizi</th><th style="border:1px solid #cbd5e1;padding:5px;">Sahihi Mpokeaji</th><th style="border:1px solid #cbd5e1;padding:5px;">Mtoaji & Wadhifa</th><th style="border:1px solid #cbd5e1;padding:5px;">Sahihi Mtoaji</th></tr></thead>' +
            '<tbody>' +
              (issuedList.map((u, i) => '<tr>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (u.tx_date || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (u.recipient_name || '-') + '</b></td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (u.ream_type || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><b>' + u.qty + '</b></td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;">' + (u.purpose_html || '-') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (u.recipient_sig === 'SYSTEM' ? '<i>[Signed: ' + u.recipient_name + ']</i>' : '________') + '</td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (u.issuer_name || '-') + '</b><br><small>' + (u.issuer_title || '') + '</small></td>' +
                '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (u.issuer_sig === 'SYSTEM' ? '<i>[Signed: ' + u.issuer_name + ']</i>' : '________') + '</td>' +
              '</tr>').join('') || '<tr><td colspan="9" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna matumizi ya rimu yaliyorekodiwa bado.</td></tr>') +
            '</tbody>' +
          '</table>' +
        '</div>';
      return;
    }

    // TAB 3: RIPOTI 10 ZA RIMU (A4 PDF + MUHURI WA MKUU WA SHULE)
    area.innerHTML =
      '<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;background:#eff6ff;padding:10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:8px;">' +
        '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti ya Rimu (1 - 10):</label><select id="rmRptCatalog" onchange="renderSelectedReamReportA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          REAM_REPORTS_10.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
        '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Muda (Siku/Mwezi/Robo/Muhula):</label><select id="rmRptPreset" onchange="applyReamRptPreset();renderSelectedReamReportA4();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          '<option value="ALL">Muda Wote (All Time)</option>' +
          '<option value="TODAY">Leo (Siku ya Leo)</option>' +
          '<option value="MONTH">Mwezi Huu</option>' +
          '<option value="Q1">Robo ya 1 (Jan - Mar)</option>' +
          '<option value="Q2">Robo ya 2 (Apr - Jun)</option>' +
          '<option value="Q3">Robo ya 3 (Jul - Sep)</option>' +
          '<option value="Q4">Robo ya 4 (Okt - Des)</option>' +
          '<option value="TERM1">Muhula wa I (Jan - Jun)</option>' +
          '<option value="TERM2">Muhula wa II (Jul - Des)</option>' +
          '<option value="YEAR">Mwaka Mzima</option>' +
        '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="rmRptStart" onchange="renderSelectedReamReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="rmRptEnd" onchange="renderSelectedReamReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
      '</div>' +

      '<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;background:#f8fafc;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;align-items:end;">' +
        '<div><label style="font-size:11px;font-weight:bold;">Chuja Kwa Darasa:</label><select id="rmRptClassFilter" onchange="renderSelectedReamReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Madarasa Yote</option>' + classes.map(c => '<option value="' + c + '">' + c + '</option>').join('') + '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Chuja Kwa Kategori:</label><select id="rmRptCatFilter" onchange="renderSelectedReamReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Kategori Zote (Kutwa, Hostel & Kambi)</option><option value="Kutwa">Kutwa / Day</option><option value="Hostel">Hostel</option><option value="Kambi ya Masomo">Kambi ya Masomo</option></select></div>' +
        '<button type="button" onclick="renderSelectedReamReportA4()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha Ripoti</button>' +
      '</div>' +

      '<div id="rmReportA4Preview"></div>';

    renderSelectedReamReportA4();
  };
  window.registerNewReamType = function() {
    const inp = document.getElementById('newReamTypeName');
    const val = (inp?.value || '').trim();
    if (!val) return alert('⚠️ Andika jina la aina ya rimu kwanza!');
    if (typeof SGB !== 'undefined' && SGB.insert) SGB.insert('ream_types', { name: val });
    alert('✅ Aina mpya ya rimu "' + val + '" imesajiliwa!');
    switchReamsSubTab('receive');
  };

  window.filterReamStudentsList = function() {
    const cls = document.getElementById('rmClassFilter')?.value || 'ALL';
    const sts = getAcadStudentsForReams().filter(s => cls === 'ALL' || s.class_name === cls);
    const dl = document.getElementById('rmStudentsDatalist');
    if (dl) dl.innerHTML = sts.map(s => '<option value="' + s.full_name + '">' + s.class_name + ' | ' + s.student_category + ' | PREM: ' + s.prem_no + '</option>').join('');
    onReamStudentTyped();
  };

  window.onReamStudentTyped = function() {
    const val = (document.getElementById('rmStudentSearchInput')?.value || '').trim();
    const box = document.getElementById('rmStudentPreviewBanner');
    if (!box) return null;
    if (!val) { box.innerHTML = ''; return null; }

    const allSts = getAcadStudentsForReams();
    const exact = allSts.find(s => s.full_name.toLowerCase() === val.toLowerCase());
    if (exact) {
      box.innerHTML = '<div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:7px 10px;border-radius:6px;font-size:12px;color:#065f46;">✅ <b>Mwanafunzi:</b> ' + exact.full_name.toUpperCase() + ' | <b>Kidato:</b> ' + exact.class_name + ' | <b>Kategori:</b> ' + exact.student_category + ' | <b>PREM:</b> ' + exact.prem_no + '</div>';
      return exact;
    }
    const matches = allSts.filter(s => s.full_name.toLowerCase().includes(val.toLowerCase()));
    if (!matches.length) {
      box.innerHTML = '<div style="background:#fef2f2;border:1px solid #fecaca;padding:6px 10px;border-radius:6px;font-size:11.5px;color:#b91c1c;">⚠️ Jina "' + val + '" halijapatikana kwenye orodha ya Taaluma.</div>';
    } else {
      box.innerHTML = '<div style="font-size:11.5px;color:#1e3a8a;">💡 Mapendekezo (' + matches.length + '): ' + matches.slice(0, 6).map(m => '<b style="cursor:pointer;text-decoration:underline;" onclick="document.getElementById(\'rmStudentSearchInput\').value=\'' + m.full_name.replace(/'/g, '') + '\';onReamStudentTyped()">' + m.full_name + ' (' + m.class_name + ' - ' + m.student_category + ')</b>').join(', ') + '</div>';
    }
    return null;
  };

  window.saveStudentReamReceipt = function(e) {
    e.preventDefault();
    const st = onReamStudentTyped();
    if (!st) return alert('⚠️ Tafadhali chagua mwanafunzi halali kutoka orodha ya Taaluma kwanza!');
    const rType = document.getElementById('rmTypeInput').value.trim();
    const qty = Number(document.getElementById('rmQtyInput').value || 1);
    const mPrice = Number(document.getElementById('rmMarketPrice').value || 0);
    const txDate = document.getElementById('rmDateInput').value;

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('reams_received', {
        student_name: st.full_name,
        class_name: st.class_name,
        prem_no: st.prem_no,
        student_category: st.student_category,
        ream_type: rType,
        qty: qty,
        market_price: mPrice,
        tx_date: txDate
      });
    }
    alert('✅ Rimu ' + qty + ' (' + rType + ') zimepokelewa kutoka kwa ' + st.full_name + '!');
    switchReamsSubTab('receive');
  };

  window.renderReamsQuickTickTable = function() {
    const cls = document.getElementById('rmTickClassSel')?.value || 'ALL';
    const box = document.getElementById('rmQuickTickTableBox');
    if (!box) return;
    const sts = getAcadStudentsForReams().filter(s => cls === 'ALL' || s.class_name === cls);
    const recs = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_received') || []) : [];

    box.innerHTML =
      '<table style="width:100%;border-collapse:collapse;font-size:11.8px;">' +
        '<thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:5px;width:45px;">Tiki</th><th style="border:1px solid #cbd5e1;padding:5px;">Jina la Mwanafunzi</th><th style="border:1px solid #cbd5e1;padding:5px;">Kidato</th><th style="border:1px solid #cbd5e1;padding:5px;">Kategori</th><th style="border:1px solid #cbd5e1;padding:5px;">Hali</th></tr></thead>' +
        '<tbody>' +
          (sts.map(s => {
            const done = recs.find(r => (r.student_name || '').toLowerCase() === s.full_name.toLowerCase());
            return '<tr style="' + (done ? 'background:#ecfdf5;' : '') + '">' +
              '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><input type="checkbox" ' + (done ? 'checked disabled' : 'onchange="quickTickStudentReam(\'' + s.full_name.replace(/'/g, '') + '\', this)"') + ' style="width:16px;height:16px;cursor:pointer;"></td>' +
              '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + s.full_name + '</b></td>' +
              '<td style="border:1px solid #cbd5e1;padding:5px;">' + s.class_name + '</td>' +
              '<td style="border:1px solid #cbd5e1;padding:5px;">' + s.student_category + '</td>' +
              '<td style="border:1px solid #cbd5e1;padding:5px;">' + (done ? '<b style="color:#059669;">✅ Amekabidhi (' + done.qty + ' Rimu)</b>' : '<span style="color:#d97706;">⏳ Bado</span>') + '</td>' +
            '</tr>';
          }).join('') || '<tr><td colspan="5" style="padding:8px;text-align:center;">Hakuna wanafunzi kwenye darasa hili.</td></tr>') +
        '</tbody>' +
      '</table>';
  };

  window.quickTickStudentReam = function(fullName, chkEl) {
    const st = getAcadStudentsForReams().find(s => s.full_name.toLowerCase() === fullName.toLowerCase());
    if (!st) return;
    const rType = document.getElementById('rmTypeInput')?.value || 'A4 Photocopy Paper (80gsm)';
    const mPrice = Number(document.getElementById('rmMarketPrice')?.value || 0);
    const txDate = document.getElementById('rmDateInput')?.value || new Date().toISOString().slice(0, 10);

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('reams_received', {
        student_name: st.full_name,
        class_name: st.class_name,
        prem_no: st.prem_no,
        student_category: st.student_category,
        ream_type: rType,
        qty: 1,
        market_price: mPrice,
        tx_date: txDate
      });
    }
    if (chkEl) chkEl.disabled = true;
    switchReamsSubTab('receive');
  };

  window.deleteReamReceipt = function(id) {
    if (!confirm('Je, unataka kufuta rekodi hii ya rimu?')) return;
    if (typeof SGB !== 'undefined' && SGB.delete) SGB.delete('reams_received', id);
    switchReamsSubTab('receive');
  };

  window.saveReamUsageIssue = function(e) {
    e.preventDefault();
    const txDate = document.getElementById('issDate').value;
    const recipient = document.getElementById('issRecipient').value.trim();
    const rType = document.getElementById('issReamType').value;
    const qty = Number(document.getElementById('issQty').value || 1);
    const purposeHtml = document.getElementById('issPurposeEditor').innerHTML;
    const recSig = document.getElementById('issRecSigMode').value;
    const issName = document.getElementById('issIssuerName').value.trim();
    const issTitle = document.getElementById('issIssuerTitle').value.trim();
    const issSig = document.getElementById('issSigMode').value;

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('reams_issued', {
        tx_date: txDate,
        recipient_name: recipient,
        ream_type: rType,
        qty: qty,
        purpose_html: purposeHtml,
        recipient_sig: recSig,
        issuer_name: issName,
        issuer_title: issTitle,
        issuer_sig: issSig
      });
    }
    alert('✅ Matumizi ya rimu ' + qty + ' yamehifadhiwa!');
    switchReamsSubTab('issue');
  };

  window.applyReamRptPreset = function() {
    const p = document.getElementById('rmRptPreset')?.value || 'ALL';
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const today = now.toISOString().slice(0, 10);
    const d1 = document.getElementById('rmRptStart');
    const d2 = document.getElementById('rmRptEnd');
    if (!d1 || !d2) return;

    if (p === 'TODAY') { d1.value = today; d2.value = today; }
    else if (p === 'MONTH') { d1.value = `${y}-${m}-01`; d2.value = `${y}-${m}-31`; }
    else if (p === 'Q1') { d1.value = `${y}-01-01`; d2.value = `${y}-03-31`; }
    else if (p === 'Q2') { d1.value = `${y}-04-01`; d2.value = `${y}-06-30`; }
    else if (p === 'Q3') { d1.value = `${y}-07-01`; d2.value = `${y}-09-30`; }
    else if (p === 'Q4') { d1.value = `${y}-10-01`; d2.value = `${y}-12-31`; }
    else if (p === 'TERM1') { d1.value = `${y}-01-01`; d2.value = `${y}-06-30`; }
    else if (p === 'TERM2') { d1.value = `${y}-07-01`; d2.value = `${y}-12-31`; }
    else if (p === 'YEAR') { d1.value = `${y}-01-01`; d2.value = `${y}-12-31`; }
    else { d1.value = ''; d2.value = ''; }
  };

  function inRmDateRange(rawDate, sDate, eDate) {
    if (!sDate && !eDate) return true;
    const dt = String(rawDate || '').slice(0, 10);
    if (!dt || dt.length < 10) return true;
    if (sDate && dt < sDate) return false;
    if (eDate && dt > eDate) return false;
    return true;
  }

  window.renderSelectedReamReportA4 = function() {
    const repId = Number(document.getElementById('rmRptCatalog')?.value || 1);
    const sDate = document.getElementById('rmRptStart')?.value || '';
    const eDate = document.getElementById('rmRptEnd')?.value || '';
    const clsFilter = document.getElementById('rmRptClassFilter')?.value || 'ALL';
    const catFilter = document.getElementById('rmRptCatFilter')?.value || 'ALL';
    const meta = REAM_REPORTS_10.find(x => x.id === repId) || REAM_REPORTS_10[0];

    const allStudents = getAcadStudentsForReams().filter(s =>
      (clsFilter === 'ALL' || s.class_name === clsFilter) &&
      (catFilter === 'ALL' || (s.student_category || 'Kutwa') === catFilter)
    );
    const allRec = ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_received') || []) : [])
      .filter(r => inRmDateRange(r.tx_date, sDate, eDate) && (clsFilter === 'ALL' || r.class_name === clsFilter) && (catFilter === 'ALL' || (r.student_category || 'Kutwa') === catFilter));
    const allIss = ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('reams_issued') || []) : [])
      .filter(u => inRmDateRange(u.tx_date, sDate, eDate));

    const totRec = allRec.reduce((s, x) => s + Number(x.qty || 0), 0);
    const totIss = allIss.reduce((s, x) => s + Number(x.qty || 0), 0);
    const totVal = allRec.reduce((s, x) => s + (Number(x.qty || 0) * Number(x.market_price || 0)), 0);

    const tbl = (headers, rows, summary) =>
      '<table style="width:100%;border-collapse:collapse;font-size:11.8px;margin-bottom:12px;">' +
        '<thead><tr style="background:#f1f5f9;">' + headers.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana kwa vigezo vilivyochaguliwa.</td></tr>') + '</tbody>' +
      '</table>' +
      (summary ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + summary + '</div>' : '');

    let bodyHtml = '';
    switch (repId) {
      case 1:
      case 10:
        bodyHtml = tbl(['Na.', 'Kipengele cha Stoo ya Rimu', 'Idadi / Thamani'], [
          '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Rimu Zilizopokelewa Kutoka Kwa Wanafunzi</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totRec + ' Rimu</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Jumla ya Rimu Zilizotolewa / Kutumika Ofisini</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totIss + ' Rimu</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Salio Halisi la Rimu Lililopo Stoo</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + (totRec - totIss) + ' Rimu</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Thamani ya Rimu Zilizopokelewa (Kwa Bei Sokoni)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>TZS ' + totVal.toLocaleString() + '/=</b></td></tr>'
        ], 'TAARIFA IMEKAGULIWA NA KUTHUBITISHWA NA OFISI YA MHASIBU');
        break;

      case 2:
      case 8:
        bodyHtml = tbl(['Na.', 'Tarehe', 'Jina la Mwanafunzi', 'Kidato', 'Kategori', 'Aina ya Rimu', 'Idadi', 'Thamani (TZS)'],
          allRec.map((r, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (r.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + r.student_name + '</b></td><td style="border:1px solid #000;padding:5px;">' + (r.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (r.student_category || 'Kutwa') + '</td><td style="border:1px solid #000;padding:5px;">' + (r.ream_type || '-') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;"><b>' + r.qty + '</b></td><td style="border:1px solid #000;padding:5px;text-align:right;">' + ((Number(r.qty || 0) * Number(r.market_price || 0)).toLocaleString()) + '</td></tr>'),
          'JUMLA RIMU ZILIZOPOKELEWA: ' + totRec + ' | THAMANI KWA BEI SOKONI: TZS ' + totVal.toLocaleString() + '/=');
        break;

      case 3: {
        const recNames = new Set(allRec.map(r => (r.student_name || '').toLowerCase()));
        const pending = allStudents.filter(s => !recNames.has(s.full_name.toLowerCase()));
        bodyHtml = tbl(['Na.', 'PREM No.', 'Jina la Mwanafunzi', 'Kidato', 'Kategori', 'Hali ya Rimu'],
          pending.map((s, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + s.prem_no + '</td><td style="border:1px solid #000;padding:5px;"><b>' + s.full_name + '</b></td><td style="border:1px solid #000;padding:5px;">' + s.class_name + '</td><td style="border:1px solid #000;padding:5px;">' + s.student_category + '</td><td style="border:1px solid #000;padding:5px;"><b>HAJAKABIDHI RIMU</b></td></tr>'),
          'JUMLA YA WANAFUNZI WANAODAIWA RIMU: ' + pending.length);
        break;
      }

      case 4: {
        const map = {};
        allRec.forEach(r => { const k = r.class_name || '-'; map[k] = (map[k] || 0) + Number(r.qty || 0); });
        bodyHtml = tbl(['Na.', 'Kidato / Mkondo', 'Jumla ya Rimu Zilizokusanywa'],
          Object.entries(map).map(([k, v], i) => '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + v + ' Rimu</b></td></tr>'),
          'JUMLA KUU MADARASA YOTE: ' + totRec + ' Rimu');
        break;
      }

      case 5: {
        const cats = ['Kutwa', 'Hostel', 'Kambi ya Masomo'];
        bodyHtml = tbl(['Na.', 'Kategori ya Mwanafunzi', 'Wanafunzi Waliokabidhi', 'Jumla ya Rimu'],
          cats.map((c, i) => {
            const sub = allRec.filter(r => (r.student_category || 'Kutwa') === c);
            return '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + c + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;">' + sub.length + '</td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + sub.reduce((s, x) => s + Number(x.qty || 0), 0) + ' Rimu</b></td></tr>';
          }),
          'JUMLA YA RIMU KATEGORI ZOTE: ' + totRec + ' Rimu');
        break;
      }

      case 6:
      case 7:
        bodyHtml = tbl(['Na.', 'Tarehe', 'Mwalimu / Mtumiaji', 'Aina ya Rimu', 'Idadi', 'Lengo la Matumizi', 'Mtoaji & Wadhifa'],
          allIss.map((u, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (u.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (u.recipient_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (u.ream_type || '-') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;"><b>' + u.qty + '</b></td><td style="border:1px solid #000;padding:5px;">' + (u.purpose_html || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (u.issuer_name || '-') + ' (' + (u.issuer_title || '') + ')</td></tr>'),
          'JUMLA YA RIMU ZILIZOTUMIKA KIPINDI HIKI: ' + totIss + ' Rimu');
        break;

      default: {
        const types = getRegisteredReamTypes();
        bodyHtml = tbl(['Na.', 'Aina ya Rimu', 'Zilizopokelewa', 'Zilizotumika', 'Salio Stoo'],
          types.map((t, i) => {
            const rIn = allRec.filter(x => x.ream_type === t).reduce((s, x) => s + Number(x.qty || 0), 0);
            const rOut = allIss.filter(x => x.ream_type === t).reduce((s, x) => s + Number(x.qty || 0), 0);
            return '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + t + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;">' + rIn + '</td><td style="border:1px solid #000;padding:6px;text-align:center;">' + rOut + '</td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + (rIn - rOut) + '</b></td></tr>';
          }),
          'SALIO LA JUMLA AINA ZOTE: ' + (totRec - totIss) + ' Rimu');
      }
    }

    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const reporterName = (currUser.full_name || currUser.name || 'MHASIBU WA SHULE').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodLabel = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Muda Wote (All Time)';

    const preview = document.getElementById('rmReportA4Preview');
    if (!preview) return;

    preview.innerHTML =
      '<div id="rmPrintableA4Doc" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:10px auto;">' +
        '<div class="no-print-rm" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA RIMU (A4 PDF):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="rmStampToggleBtn" onclick="toggleReamReportHmStamp()" style="background:#475569;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🚫 Ondoa Muhuri wa Mkuu wa Shule</button>' +
            '<button type="button" onclick="printReamReportCleanA4()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:11.5px;margin-top:3px;"><b>Muda:</b> ' + periodLabel + ' &nbsp;|&nbsp; <b>Darasa:</b> ' + clsFilter + ' &nbsp;|&nbsp; <b>Kategori:</b> ' + catFilter + ' &nbsp;|&nbsp; <b>Tarehe:</b> ' + todayStr + '</div>' +
        '</div>' +

        bodyHtml +

        '<div style="display:flex;justify-content:flex-end;margin-top:24px;padding-top:10px;page-break-inside:avoid;">' +
          '<div style="text-align:center;min-width:270px;">' +
            '<div id="rmHmStampSlot" style="display:block;margin-bottom:6px;">' +
              '<img src="hm_stamp.png" alt="Muhuri wa Mkuu wa Shule" style="max-height:76px;display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
              '<div style="display:none;border:2.5px solid #3730a3;padding:4px 14px;color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:11.5px;line-height:1.25;letter-spacing:0.6px;transform:rotate(-1deg);">HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.</div>' +
            '</div>' +
            '<div style="margin-top:16px;line-height:1.55;font-size:12.5px;">' +
              'Sahihi ya Mtoa Taarifa: _____________________<br>' +
              '<b>' + reporterName + '</b><br>' +
              '<i>Mhasibu wa Shule</i><br>' +
              '<b>K.n.y. MKUU WA SHULE</b><br>' +
              'Tarehe: <b>' + todayStr + '</b>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.toggleReamReportHmStamp = function() {
    const slot = document.getElementById('rmHmStampSlot');
    const btn = document.getElementById('rmStampToggleBtn');
    if (!slot || !btn) return;
    const hide = slot.style.display !== 'none';
    slot.style.display = hide ? 'none' : 'block';
    btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Mkuu wa Shule' : '🚫 Ondoa Muhuri wa Mkuu wa Shule';
    btn.style.background = hide ? '#1d4ed8' : '#475569';
  };

  window.printReamReportCleanA4 = function() {
    const doc = document.getElementById('rmPrintableA4Doc');
    if (!doc) return;
    const clone = doc.cloneNode(true);
    const bar = clone.querySelector('.no-print-rm');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=920,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Ripoti ya Rimu - S.S. Sangabuye</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#rmPrintableA4Doc{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  // Weka Kitufe cha Rimu Pekee JUU YA MENU YA KUSHOTO ya Mhasibu
  let tries = 0;
  const menuTimer = setInterval(function() {
    tries++;
    if (document.getElementById('sgbAccReamsOnlyBtn')) { clearInterval(menuTimer); return; }
    const sampleMenuBtn = document.querySelector('button[onclick*="renderAccTab"], .sidebar button, aside button, nav button');
    if (sampleMenuBtn && sampleMenuBtn.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'sgbAccReamsOnlyBtn';
      btn.type = 'button';
      btn.className = sampleMenuBtn.className || '';
      btn.innerHTML = '📦 Rimu za Karatasi (Reams)';
      btn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#065f46,#0d9488);color:#fff;border:1px solid #99f6e4;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      btn.onclick = function() { openAccountantReamsHub('receive'); };
      sampleMenuBtn.parentElement.prepend(btn);
      clearInterval(menuTimer);
    } else if (tries >= 10) {
      clearInterval(menuTimer);
    }
  }, 350);
})();
