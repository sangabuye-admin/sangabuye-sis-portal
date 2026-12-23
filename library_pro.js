// SANGABUYE SIS - LIBRARY PRO MODULE (WITH VISIBLE DROPDOWN + SEARCH + 12 A4 PDF REPORTS)
(function() {
  const LIBRARY_REPORTS_12 = [
    { id: 1, title: '1. Taarifa Kuu ya Hali ya Maktaba na Idadi ya Vitabu (Library Summary)' },
    { id: 2, title: '2. Katalogi Kamili ya Vitabu Vilivyosajiliwa (Full Book Catalog)' },
    { id: 3, title: '3. Daftari la Uazimaji na Urejesho wa Vitabu (All Loan Records)' },
    { id: 4, title: '4. Orodha ya Wanafunzi & Walimu Wanaodaiwa Vitabu (Active Borrowers)' },
    { id: 5, title: '5. Orodha ya Waliochelewesha Kurejesha Vitabu (Overdue Defaulters)' },
    { id: 6, title: '6. Kumbukumbu za Vitabu Vilivyorejeshwa (Returned Books Log)' },
    { id: 7, title: '7. Taarifa ya Vitabu Vilivyoazimwa na Walimu (Teachers Loans)' },
    { id: 8, title: '8. Uchambuzi wa Vitabu Kwa Kila Somo / Kategoria (Books by Category)' },
    { id: 9, title: '9. Taarifa ya Vitabu Vilivyoisha Rafuni (Out of Stock Books)' },
    { id: 10, title: '10. Taarifa ya Vitabu Vilivyopo Rafuni (Available Shelf Stock)' },
    { id: 11, title: '11. Taarifa ya Vitabu Vilivyopotea / Kuharibika (Damaged / Lost)' },
    { id: 12, title: '12. Taarifa ya Ukaguzi wa Maktaba Kwa Mkuu wa Shule (Audit A4 PDF)' }
  ];

  function safeReadLibTable(tbl) {
    let arr = [];
    if (typeof SGB !== 'undefined' && typeof SGB.select === 'function') {
      const res = SGB.select(tbl);
      if (Array.isArray(res)) arr = arr.concat(res);
    }
    try {
      const raw = JSON.parse(localStorage.getItem('sgb_' + tbl) || '[]');
      if (Array.isArray(raw)) arr = arr.concat(raw);
    } catch (e) {}
    return arr;
  }

  function getAcademicPeopleForLibrary() {
    const stMap = new Map();
    const tcMap = new Map();

    const addStudent = (s) => {
      if (!s) return;
      const nm = (s.full_name || s.name || '').trim();
      if (nm && !stMap.has(nm.toLowerCase())) {
        stMap.set(nm.toLowerCase(), {
          name: nm,
          class_name: s.class_name || s.form || s.department || '-',
          prem_no: s.prem_no || s.reg_no || s.username || '-'
        });
      }
    };

    const addTeacher = (nm, role) => {
      const clean = String(nm || '').trim();
      if (clean && !tcMap.has(clean.toLowerCase())) {
        tcMap.set(clean.toLowerCase(), { name: clean, role: role || 'Mwalimu' });
      }
    };

    safeReadLibTable('academic_students').forEach(addStudent);
    safeReadLibTable('students').forEach(addStudent);

    safeReadLibTable('users_profile').forEach(u => {
      const r = String(u.role || '').toLowerCase();
      if (r === 'student') addStudent(u);
      else addTeacher(u.full_name || u.name || u.username, u.job_title || u.role || 'Mwalimu');
    });

    safeReadLibTable('subject_allocations').forEach(a => {
      addTeacher(a.teacher_name, 'Mwalimu (' + (a.subject || 'Taaluma') + ')');
    });

    safeReadLibTable('staff_payroll').forEach(p => {
      addTeacher(p.staff_name || p.name, p.role_title || p.job_title || 'Mtumishi');
    });

    return {
      students: Array.from(stMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
      teachers: Array.from(tcMap.values()).sort((a, b) => a.name.localeCompare(b.name))
    };
  }

  window.openLibraryProHub = async function(defaultTab = 'issue') {
    if (typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try { await SGB.pullFromCloud(true); } catch (e) {}
    }

    const old = document.getElementById('sgbLibraryProModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbLibraryProModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.85);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1040px;max-height:95vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
          '<strong style="color:#0f294a;font-size:15.5px;">📚 MFUMO WA KISASA WA MAKTABA (LIBRARY PRO — TAALUMA SYNC)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbLibraryProModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;background:#f1f5f9;padding:8px;border-radius:8px;">' +
          '<button type="button" id="libTabBtn_issue" onclick="switchLibrarySubTab(\'issue\')" style="background:#1d4ed8;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📤 1. Azimisha & Rejesha Vitabu</button>' +
          '<button type="button" id="libTabBtn_catalog" onclick="switchLibrarySubTab(\'catalog\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📖 2. Katalogi & Usajili wa Vitabu</button>' +
          '<button type="button" id="libTabBtn_reports" onclick="switchLibrarySubTab(\'reports\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📊 3. Ripoti 12 za Maktaba (A4 PDF)</button>' +
        '</div>' +

        '<div id="libraryHubBodyArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    switchLibrarySubTab(defaultTab);
  };
  window.switchLibrarySubTab = function(tab) {
    ['issue', 'catalog', 'reports'].forEach(t => {
      const b = document.getElementById('libTabBtn_' + t);
      if (b) b.style.background = (t === tab) ? '#1d4ed8' : '#475569';
    });

    const area = document.getElementById('libraryHubBodyArea');
    if (!area) return;

    const books = safeReadLibTable('library_books');
    const loans = safeReadLibTable('library_loans');
    const { students, teachers } = getAcademicPeopleForLibrary();
    const dueIso = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    if (tab === 'issue') {
      area.innerHTML =
        '<div style="border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
            '<h4 style="margin:0;color:#1e3a8a;">📤 1A. Azimisha Kitabu (Orodha ya Wanafunzi ' + students.length + ' & Walimu ' + teachers.length + ')</h4>' +
            '<button type="button" onclick="openLibraryProHub(\'issue\')" style="background:#0f294a;color:#fff;border:none;padding:4px 10px;border-radius:5px;font-size:11.5px;cursor:pointer;">🔄 Vuta Upya Kutoka Taaluma</button>' +
          '</div>' +

          '<div style="display:grid;grid-template-columns:1fr 1.6fr 1.4fr;gap:8px;margin-bottom:8px;font-size:12px;">' +
            '<div><label style="font-weight:bold;">Chuja Kundi:</label><select id="libBorrowerType" onchange="updateLibraryBorrowersSelect()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              '<option value="ALL">Wote (Wanafunzi ' + students.length + ' & Walimu ' + teachers.length + ')</option>' +
              '<option value="STUDENT">Wanafunzi Pekee (' + students.length + ')</option>' +
              '<option value="TEACHER">Walimu / Watumishi Pekee (' + teachers.length + ')</option>' +
            '</select></div>' +
            '<div><label style="font-weight:bold;">Chagua Kwenye Orodha ya Taaluma:</label><select id="libPeopleSelect" onchange="pickBorrowerFromSelect(this.value)" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></select></div>' +
            '<div><label style="font-weight:bold;">Au Andika / Tafuta Jina Jipya:</label><input type="text" id="libBorrowerName" oninput="onLibraryBorrowerTyped()" required placeholder="Chagua kushoto au andika jina..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
          '</div>' +

          '<form onsubmit="saveLibraryLoan(event)" style="display:grid;grid-template-columns:2fr 1fr auto;gap:8px;align-items:end;font-size:12px;">' +
            '<div><label style="font-weight:bold;">Kitabu Kinachoazimwa:</label><select id="libBookPick" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              (books.filter(b => Number(b.available_copies || 0) > 0).map(b => '<option value="' + b.id + '">' + b.title + ' [' + b.barcode + '] (Vipo: ' + b.available_copies + ')</option>').join('') || '<option value="">-- Sajili vitabu kwanza kwenye Kichupo cha 2 --</option>') +
            '</select></div>' +
            '<div><label style="font-weight:bold;">Tarehe ya Kurejesha:</label><input type="date" id="libDueDate" value="' + dueIso + '" required style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<button type="submit" style="background:#059669;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-weight:bold;cursor:pointer;">✅ Azimisha Kitabu</button>' +
          '</form>' +
          '<div id="libBorrowerInfoBanner" style="margin-top:8px;"></div>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#0f294a;font-size:13px;">📋 1B. Kumbukumbu za Uazimaji & Urejesho (' + loans.length + ')</strong>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<input type="text" id="libLoanSearchInp" oninput="filterLibraryLoansTable()" placeholder="🔍 Tafuta jina au kitabu..." style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;width:200px;">' +
              '<select id="libLoanStatusFilter" onchange="filterLibraryLoansTable()" style="padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Hali Zote</option><option value="BORROWED">Bado Hajarejesha</option><option value="RETURNED">Amerejesha</option></select>' +
              '<button type="button" onclick="printLibrarySectionA4(\'libLoansPrintBox\', \'DAFTARI LA UAZIMAJI NA UREJESHAJI WA VITABU MAKTABA\')" style="background:#0f294a;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Print Daftari (A4)</button>' +
            '</div>' +
          '</div>' +
          '<div id="libLoansPrintBox">' +
            '<table style="width:100%;border-collapse:collapse;font-size:11.8px;">' +
              '<thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwanafunzi / Mwalimu</th><th style="border:1px solid #cbd5e1;padding:5px;">Kidato / Nafasi</th><th style="border:1px solid #cbd5e1;padding:5px;">Kitabu & Barcode</th><th style="border:1px solid #cbd5e1;padding:5px;">Tarehe Azima</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwisho Kurejesha</th><th style="border:1px solid #cbd5e1;padding:5px;">Hali</th><th class="no-print-lib" style="border:1px solid #cbd5e1;padding:5px;">Hatua</th></tr></thead>' +
              '<tbody id="libLoansTbody">' + renderLibraryLoansRowsHtml(loans) + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';

      updateLibraryBorrowersSelect();
      return;
    }

    if (tab === 'catalog') {
      area.innerHTML =
        '<div style="border:1.5px solid #6ee7b7;background:#ecfdf5;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#065f46;">📖 2A. Sajili Kitabu Kipya Kwenye Katalogi ya Maktaba</h4>' +
          '<form onsubmit="saveNewLibraryBook(event)" style="display:grid;grid-template-columns:1fr 1.8fr 1.1fr 0.8fr 0.8fr auto;gap:8px;align-items:end;font-size:12px;">' +
            '<div><label style="font-weight:bold;">Barcode / Namba:</label><input type="text" id="libBkBarcode" required placeholder="Mf. LIB-001" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<div><label style="font-weight:bold;">Jina la Kitabu:</label><input type="text" id="libBkTitle" required placeholder="Mf. Biology Form 3 TIE" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<div><label style="font-weight:bold;">Kategoria / Somo:</label><input type="text" id="libBkCat" value="Biology" placeholder="Somo..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<div><label style="font-weight:bold;">Rafu (Shelf):</label><input type="text" id="libBkShelf" value="A1" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<div><label style="font-weight:bold;">Nakala:</label><input type="number" id="libBkQty" min="1" value="10" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<button type="submit" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">➕ Sajili</button>' +
          '</form>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
            '<strong style="color:#0f294a;">📚 2B. Vitabu Vilivyopo Maktaba (' + books.length + ')</strong>' +
            '<input type="text" id="libCatSearchInp" oninput="filterLibraryBooksTable()" placeholder="🔍 Tafuta kitabu au barcode..." style="padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;width:220px;">' +
          '</div>' +
          '<table style="width:100%;border-collapse:collapse;font-size:11.8px;">' +
            '<thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Barcode</th><th style="border:1px solid #cbd5e1;padding:5px;">Jina la Kitabu</th><th style="border:1px solid #cbd5e1;padding:5px;">Kategoria</th><th style="border:1px solid #cbd5e1;padding:5px;">Rafu</th><th style="border:1px solid #cbd5e1;padding:5px;">Jumla</th><th style="border:1px solid #cbd5e1;padding:5px;">Zilizopo</th><th style="border:1px solid #cbd5e1;padding:5px;">Futa</th></tr></thead>' +
            '<tbody id="libCatalogTbody">' + renderLibraryBooksRowsHtml(books) + '</tbody>' +
          '</table>' +
        '</div>';
      return;
    }

    // TAB 3: RIPOTI 12 ZA MAKTABA
    area.innerHTML =
      '<div style="display:grid;grid-template-columns:2.2fr 1fr 1fr auto;gap:8px;background:#eff6ff;padding:10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:12px;align-items:end;">' +
        '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti ya Maktaba (1 - 12):</label><select id="libRptCatalog" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          LIBRARY_REPORTS_12.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
        '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="libRptStart" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="libRptEnd" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '<button type="button" onclick="renderSelectedLibraryReportA4()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha Ripoti</button>' +
      '</div>' +
      '<div id="libReportA4Preview"></div>';

    renderSelectedLibraryReportA4();
  };

  window.updateLibraryBorrowersSelect = function() {
    const mode = document.getElementById('libBorrowerType')?.value || 'ALL';
    const sel = document.getElementById('libPeopleSelect');
    if (!sel) return;
    const { students, teachers } = getAcademicPeopleForLibrary();
    let html = '<option value="">-- Chagua Mwanafunzi au Mwalimu (' + (students.length + teachers.length) + ') --</option>';
    if ((mode === 'ALL' || mode === 'STUDENT') && students.length) {
      html += '<optgroup label="🎓 Wanafunzi Waliosajiliwa (' + students.length + ')">' +
        students.map(s => '<option value="' + s.name.replace(/"/g, '') + '">' + s.name + ' (' + s.class_name + ')</option>').join('') +
      '</optgroup>';
    }
    if ((mode === 'ALL' || mode === 'TEACHER') && teachers.length) {
      html += '<optgroup label="👨‍🏫 Walimu & Watumishi (' + teachers.length + ')">' +
        teachers.map(t => '<option value="' + t.name.replace(/"/g, '') + '">' + t.name + ' — ' + t.role + '</option>').join('') +
      '</optgroup>';
    }
    sel.innerHTML = html;
  };

  window.pickBorrowerFromSelect = function(val) {
    const inp = document.getElementById('libBorrowerName');
    if (inp && val) {
      inp.value = val;
      onLibraryBorrowerTyped();
    }
  };

  window.onLibraryBorrowerTyped = function() {
    const val = (document.getElementById('libBorrowerName')?.value || '').trim();
    const box = document.getElementById('libBorrowerInfoBanner');
    if (!box) return;
    if (!val) { box.innerHTML = ''; return; }

    const { students, teachers } = getAcademicPeopleForLibrary();
    const st = students.find(s => s.name.toLowerCase() === val.toLowerCase());
    if (st) {
      box.innerHTML = '<div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:6px 10px;border-radius:6px;font-size:12px;color:#065f46;">🎓 <b>Mwanafunzi wa Taaluma:</b> ' + st.name.toUpperCase() + ' | <b>Kidato:</b> ' + st.class_name + ' | <b>PREM:</b> ' + st.prem_no + '</div>';
      return;
    }
    const tc = teachers.find(t => t.name.toLowerCase() === val.toLowerCase());
    if (tc) {
      box.innerHTML = '<div style="background:#eff6ff;border:1px solid #93c5fd;padding:6px 10px;border-radius:6px;font-size:12px;color:#1e3a8a;">👨‍🏫 <b>Mwalimu / Mtumishi:</b> ' + tc.name.toUpperCase() + ' (' + tc.role + ')</div>';
      return;
    }
    box.innerHTML = '<div style="background:#fffbeb;border:1px solid #fcd34d;padding:6px 10px;border-radius:6px;font-size:11.5px;color:#92400e;">✍️ Jina jipya — litaingizwa kama mteja wa maktaba.</div>';
  };

  function renderLibraryBooksRowsHtml(list) {
    return list.map((b, i) => '<tr>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (b.barcode || '-') + '</b></td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (b.title || '-') + '</b></td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;">' + (b.category || '-') + '</td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;">' + (b.shelf || '-') + '</td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (b.total_copies || 0) + '</td>' +
      '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;color:#059669;"><b>' + (b.available_copies || 0) + '</b></td>' +
      '<td class="no-print-lib" style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><button type="button" onclick="deleteLibraryBook(\'' + b.id + '\')" style="background:#dc2626;color:#fff;border:none;padding:2px 6px;border-radius:4px;cursor:pointer;">✕</button></td>' +
    '</tr>').join('') || '<tr><td colspan="8" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna vitabu vilivyosajiliwa maktaba bado.</td></tr>';
  }

  function renderLibraryLoansRowsHtml(list) {
    const todayStr = new Date().toISOString().slice(0, 10);
    return list.map((l, i) => {
      const isRet = l.status === 'RETURNED';
      const isOverdue = !isRet && l.due_date && l.due_date < todayStr;
      const statusBadge = isRet
        ? '<span style="color:#059669;font-weight:bold;">✅ Amerejesha (' + (l.returned_date || '') + ')</span>'
        : (isOverdue ? '<span style="color:#dc2626;font-weight:bold;">⚠️ Amechelewa!</span>' : '<span style="color:#d97706;font-weight:bold;">⏳ Ameazima</span>');

      return '<tr style="' + (isOverdue ? 'background:#fef2f2;' : '') + '">' +
        '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (l.borrower_name || '-') + '</b></td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;">' + (l.borrower_info || '-') + '</td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (l.book_title || '-') + '</b> <small>[' + (l.barcode || '') + ']</small></td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;">' + (l.borrow_date || '-') + '</td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;">' + (l.due_date || '-') + '</td>' +
        '<td style="border:1px solid #cbd5e1;padding:5px;">' + statusBadge + '</td>' +
        '<td class="no-print-lib" style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' +
          (!isRet ? '<button type="button" onclick="returnLibraryBook(\'' + l.id + '\',\'' + l.book_id + '\')" style="background:#1d4ed8;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-weight:bold;cursor:pointer;font-size:11px;">📥 Rejesha</button>' : '—') +
        '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="8" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna rekodi za uazimaji vitabu bado.</td></tr>';
  }

  window.saveNewLibraryBook = function(e) {
    e.preventDefault();
    const barcode = document.getElementById('libBkBarcode').value.trim();
    const title = document.getElementById('libBkTitle').value.trim();
    const cat = document.getElementById('libBkCat').value;
    const shelf = document.getElementById('libBkShelf').value.trim() || 'A1';
    const qty = Number(document.getElementById('libBkQty').value || 1);
    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('library_books', { barcode, title, category: cat, shelf, total_copies: qty, available_copies: qty });
    }
    alert('✅ Kitabu "' + title + '" kimesajiliwa maktaba!');
    switchLibrarySubTab('catalog');
  };

  window.deleteLibraryBook = function(id) {
    if (!confirm('Je, unataka kufuta kitabu hiki?')) return;
    if (typeof SGB !== 'undefined' && SGB.delete) SGB.delete('library_books', id);
    switchLibrarySubTab('catalog');
  };

  window.filterLibraryBooksTable = function() {
    const q = (document.getElementById('libCatSearchInp')?.value || '').trim().toLowerCase();
    const list = safeReadLibTable('library_books').filter(b => !q || (b.title || '').toLowerCase().includes(q) || (b.barcode || '').toLowerCase().includes(q));
    const tb = document.getElementById('libCatalogTbody');
    if (tb) tb.innerHTML = renderLibraryBooksRowsHtml(list);
  };

  window.saveLibraryLoan = function(e) {
    e.preventDefault();
    const borrower = (document.getElementById('libBorrowerName')?.value || '').trim();
    const bookId = document.getElementById('libBookPick')?.value;
    const dueDate = document.getElementById('libDueDate')?.value;
    if (!borrower) return alert('⚠️ Chagua au andika jina la mwanafunzi/mwalimu kwanza!');
    if (!bookId) return alert('⚠️ Tafadhali chagua kitabu kilichopo stoo!');

    const books = safeReadLibTable('library_books');
    const bk = books.find(b => String(b.id) === String(bookId));
    if (!bk || Number(bk.available_copies || 0) <= 0) return alert('⚠️ Nakala zote za kitabu hiki zimeazimwa!');

    const { students, teachers } = getAcademicPeopleForLibrary();
    const st = students.find(s => s.name.toLowerCase() === borrower.toLowerCase());
    const tc = teachers.find(t => t.name.toLowerCase() === borrower.toLowerCase());
    const info = st ? ('Mwanafunzi — ' + st.class_name) : (tc ? tc.role : 'Mwanafunzi / Mteja Mpya');
    const personType = st ? 'STUDENT' : (tc ? 'TEACHER' : 'OTHER');

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('library_loans', {
        borrower_name: borrower, borrower_info: info, person_type: personType,
        book_id: bk.id, book_title: bk.title, barcode: bk.barcode,
        borrow_date: new Date().toISOString().slice(0, 10), due_date: dueDate, status: 'BORROWED'
      });
      if (SGB.update) SGB.update('library_books', bk.id, { available_copies: Math.max(0, Number(bk.available_copies || 0) - 1) });
    }
    alert('✅ Kitabu "' + bk.title + '" kimeazimishwa kwa ' + borrower + '!');
    switchLibrarySubTab('issue');
  };

  window.returnLibraryBook = function(loanId, bookId) {
    if (typeof SGB !== 'undefined' && SGB.update) {
      SGB.update('library_loans', loanId, { status: 'RETURNED', returned_date: new Date().toISOString().slice(0, 10) });
      const bk = safeReadLibTable('library_books').find(b => String(b.id) === String(bookId));
      if (bk) SGB.update('library_books', bk.id, { available_copies: Number(bk.available_copies || 0) + 1 });
    }
    alert('✅ Kitabu kimerejeshwa maktaba!');
    switchLibrarySubTab('issue');
  };

  window.filterLibraryLoansTable = function() {
    const q = (document.getElementById('libLoanSearchInp')?.value || '').trim().toLowerCase();
    const st = document.getElementById('libLoanStatusFilter')?.value || 'ALL';
    const list = safeReadLibTable('library_loans').filter(l => (st === 'ALL' || l.status === st) && (!q || (l.borrower_name || '').toLowerCase().includes(q) || (l.book_title || '').toLowerCase().includes(q)));
    const tb = document.getElementById('libLoansTbody');
    if (tb) tb.innerHTML = renderLibraryLoansRowsHtml(list);
  };

  window.printLibrarySectionA4 = function(boxId, docTitle) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const clone = box.cloneNode(true);
    clone.querySelectorAll('.no-print-lib').forEach(el => el.remove());
    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const repName = (currUser.full_name || currUser.name || 'MKUTUBI WA SHULE').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });

    const pWin = window.open('', '_blank', 'width=940,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>' + docTitle + '</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;font-size:11.5px;}th,td{border:1px solid #000;padding:5px;}@page{size:A4 portrait;margin:10mm;}</style></head><body><div style="text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px;"><div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA — OFISI YA RAIS (TAMISEMI)</div><div style="font-weight:bold;font-size:17px;color:#064e3b;">SHULE YA SEKONDARI SANGABUYE</div><div style="font-size:11.5px;">S.L.P 11898, ILEMELA – MWANZA | SIMU: 0784 755 173</div><div style="font-weight:bold;font-size:14px;margin-top:6px;text-decoration:underline;">' + docTitle + '</div><div style="font-size:11px;">Tarehe: <b>' + todayStr + '</b></div></div>' + clone.innerHTML + '<div style="display:flex;justify-content:flex-end;margin-top:24px;"><div style="text-align:center;min-width:260px;"><img src="hm_stamp.png" style="max-height:74px;display:block;margin:0 auto 6px;" onerror="this.style.display=\'none\'">Sahihi: _________________________<br><b>' + repName + '</b><br><i>Mkutubi wa Shule</i><br><b>K.n.y. MKUU WA SHULE</b></div></div></body></html>');
    pWin.document.close(); pWin.focus(); setTimeout(() => pWin.print(), 400);
  };

  window.renderSelectedLibraryReportA4 = function() {
    const repId = Number(document.getElementById('libRptCatalog')?.value || 1);
    const meta = LIBRARY_REPORTS_12.find(x => x.id === repId) || LIBRARY_REPORTS_12[0];
    const books = safeReadLibTable('library_books');
    const loans = safeReadLibTable('library_loans');
    const preview = document.getElementById('libReportA4Preview');
    if (!preview) return;
    const rows = loans.map((l, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + l.borrower_name + '</b></td><td style="border:1px solid #000;padding:5px;">' + (l.borrower_info || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + l.book_title + '</td><td style="border:1px solid #000;padding:5px;">' + (l.borrow_date || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (l.status === 'RETURNED' ? 'Amerejesha' : 'Hajarejesha') + '</td></tr>').join('') || '<tr><td colspan="6" style="border:1px solid #000;padding:8px;text-align:center;">Hakuna rekodi.</td></tr>';
    preview.innerHTML = '<div id="libPrintableA4Doc" style="background:#fff;border:2px solid #0f294a;padding:20px;border-radius:8px;font-family:\'Times New Roman\',serif;"><button class="no-print-lib" type="button" onclick="printLibrarySectionA4(\'libPrintableA4Doc\', \'' + meta.title.toUpperCase() + '\')" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;margin-bottom:10px;">💾 Hifadhi PDF / Print (A4)</button><h3 style="text-align:center;text-decoration:underline;">' + meta.title.toUpperCase() + '</h3><table style="width:100%;border-collapse:collapse;font-size:12px;"><thead><tr style="background:#f1f5f9;"><th style="border:1px solid #000;padding:5px;">Na.</th><th style="border:1px solid #000;padding:5px;">Mtu</th><th style="border:1px solid #000;padding:5px;">Kidato/Nafasi</th><th style="border:1px solid #000;padding:5px;">Kitabu</th><th style="border:1px solid #000;padding:5px;">Tarehe</th><th style="border:1px solid #000;padding:5px;">Hali</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  };

  let tries = 0;
  const menuTmr = setInterval(function() {
    tries++;
    if (document.getElementById('sgbLibraryProMenuBtn')) { clearInterval(menuTmr); return; }
    const sampleBtn = document.querySelector('.menu-btn, .sidebar button, aside button, nav button');
    if (sampleBtn && sampleBtn.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'sgbLibraryProMenuBtn';
      btn.type = 'button';
      btn.className = sampleBtn.className || '';
      btn.innerHTML = '📚 Maktaba & Uazimaji Vitabu (Pro)';
      btn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#1e3a8a,#0284c7);color:#fff;border:1px solid #bae6fd;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      btn.onclick = function() { openLibraryProHub('issue'); };
      sampleBtn.parentElement.prepend(btn);
      clearInterval(menuTmr);
    } else if (tries >= 10) {
      clearInterval(menuTmr);
    }
  }, 350);
})();
// 4. VUTA WANAFUNZI & WALIMU KUTOKA TAALUMA MOJA KWA MOJA KWENYE JEDWALI LA USAJILI WA MAKTABA
(function() {
  async function syncAcademicPeopleIntoLibraryTable(showAlert = false) {
    if (typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try { await SGB.pullFromCloud(true); } catch (e) {}
    }

    const readArr = (t) => {
      let a = [];
      if (typeof SGB !== 'undefined' && SGB.select) {
        const r = SGB.select(t);
        if (Array.isArray(r)) a = a.concat(r);
      }
      try {
        const raw = JSON.parse(localStorage.getItem('sgb_' + t) || '[]');
        if (Array.isArray(raw)) a = a.concat(raw);
      } catch (e) {}
      return a;
    };

    const existing = readArr('library_members');
    const seenNames = new Set(existing.map(m => String(m.full_name || m.name || '').trim().toLowerCase()));
    let added = 0;

    // 1. Vuta Wanafunzi wote kutoka Taaluma
    readArr('academic_students').forEach(s => {
      const nm = String(s.full_name || s.name || '').trim();
      if (!nm || seenNames.has(nm.toLowerCase())) return;
      seenNames.add(nm.toLowerCase());
      added++;
      const autoId = s.prem_no && s.prem_no !== '-' ? s.prem_no : ('LIB-ST-' + String(existing.length + added).padStart(3, '0'));
      if (typeof SGB !== 'undefined' && SGB.insert) {
        SGB.insert('library_members', {
          member_id: autoId,
          full_name: nm,
          role: 'Mwanafunzi (Student)',
          class_dept: s.class_name || '-'
        });
      }
    });

    // 2. Vuta Walimu wote kutoka Taaluma / Users
    const teacherMap = new Map();
    readArr('subject_allocations').forEach(a => {
      const tn = String(a.teacher_name || '').trim();
      if (tn) teacherMap.set(tn.toLowerCase(), { name: tn, dept: 'Idara ya Taaluma (' + (a.subject || 'Mwalimu') + ')' });
    });
    readArr('users_profile').filter(u => String(u.role || '').toLowerCase() !== 'student').forEach(u => {
      const tn = String(u.full_name || u.name || u.username || '').trim();
      if (tn && !teacherMap.has(tn.toLowerCase())) teacherMap.set(tn.toLowerCase(), { name: tn, dept: u.job_title || 'Mwalimu / Mtumishi' });
    });

    teacherMap.forEach(tc => {
      if (seenNames.has(tc.name.toLowerCase())) return;
      seenNames.add(tc.name.toLowerCase());
      added++;
      const autoId = 'LIB-TC-' + String(existing.length + added).padStart(3, '0');
      if (typeof SGB !== 'undefined' && SGB.insert) {
        SGB.insert('library_members', {
          member_id: autoId,
          full_name: tc.name,
          role: 'Mwalimu (Teacher)',
          class_dept: tc.dept
        });
      }
    });

    if (showAlert) {
      alert('✅ Orodha ya Taaluma imevutwa! Wanafunzi/Walimu wapya ' + added + ' wameongezwa Maktaba.');
    }
    if (added > 0 && typeof openTab === 'function') {
      const activeBtn = document.querySelector('.menu-btn.active');
      if (activeBtn) activeBtn.click();
    }
  }

  window.syncAcademicPeopleIntoLibraryTable = syncAcademicPeopleIntoLibraryTable;

  // Weka kitufe cha kuvuta data kutoka Taaluma juu ya fomu ya Usajili wa Maktaba
  const libObs = new MutationObserver(function() {
    const viewArea = document.getElementById('viewArea') || document.body;
    if (!viewArea.innerText.includes('Sajili Mwanafunzi au Mwalimu')) return;
    if (document.getElementById('btnSyncAcadToLib')) return;

    const h3 = Array.from(viewArea.querySelectorAll('h3, h4')).find(el => el.innerText.includes('Sajili Mwanafunzi au Mwalimu'));
    if (h3) {
      const syncBtn = document.createElement('button');
      syncBtn.id = 'btnSyncAcadToLib';
      syncBtn.type = 'button';
      syncBtn.innerHTML = '🔄 Vuta Majina Yote Kutoka Taaluma (Wanafunzi & Walimu)';
      syncBtn.style.cssText = 'background:#059669;color:#fff;border:none;padding:7px 12px;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;margin:6px 0 10px;display:inline-block;';
      syncBtn.onclick = function() { syncAcademicPeopleIntoLibraryTable(true); };
      h3.insertAdjacentElement('afterend', syncBtn);
      syncAcademicPeopleIntoLibraryTable(false);
    }
  });

  if (document.body) {
    libObs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => syncAcademicPeopleIntoLibraryTable(false), 700);
  }
})();
