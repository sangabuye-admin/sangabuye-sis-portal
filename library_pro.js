// SANGABUYE SIS - COMPLETE LIBRARY PRO MODULE (12 FILTERABLE REPORTS + DIRECT PDF DOWNLOAD + PRINT A4)
(function() {
  const LIBRARY_REPORTS_12 = [
    { id: 1, title: '1. Taarifa Kuu ya Hali ya Maktaba na Idadi ya Vitabu (Library Summary)' },
    { id: 2, title: '2. Katalogi Kamili ya Vitabu Vilivyosajiliwa Maktaba (Full Book Catalog)' },
    { id: 3, title: '3. Daftari Kuu la Uazimaji na Urejesho wa Vitabu (All Loan Records)' },
    { id: 4, title: '4. Orodha ya Wanafunzi & Walimu Wanaodaiwa Vitabu (Active Borrowers)' },
    { id: 5, title: '5. Orodha ya Waliochelewesha Kurejesha Vitabu (Overdue Defaulters)' },
    { id: 6, title: '6. Kumbukumbu za Vitabu Vilivyorejeshwa (Returned Books Log)' },
    { id: 7, title: '7. Taarifa ya Vitabu Vilivyoazimwa na Walimu (Teachers Loans)' },
    { id: 8, title: '8. Taarifa ya Vitabu Vilivyoazimwa na Wanafunzi (Students Loans)' },
    { id: 9, title: '9. Uchambuzi wa Vitabu Kwa Kila Somo / Kategoria (Books by Category)' },
    { id: 10, title: '10. Taarifa ya Vitabu Vilivyopo Rafuni (Available Shelf Stock)' },
    { id: 11, title: '11. Taarifa ya Vitabu Vilivyoisha Rafuni (Out of Stock / All Borrowed)' },
    { id: 12, title: '12. Taarifa ya Ukaguzi wa Maktaba Kwa Mkuu wa Shule (Audit A4 Report)' }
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

  window.openLibraryProHub = async function(defaultTab = 'reports') {
    if (typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try { await SGB.pullFromCloud(true); } catch (e) {}
    }

    const old = document.getElementById('sgbLibraryProModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbLibraryProModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.86);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1060px;max-height:95vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
          '<strong style="color:#0f294a;font-size:15.5px;">📚 MFUMO WA KISASA WA MAKTABA (UAZIMAJI, KATALOGI & RIPOTI 12 ZA PDF)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbLibraryProModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;background:#f1f5f9;padding:8px;border-radius:8px;">' +
          '<button type="button" id="libTabBtn_issue" onclick="switchLibrarySubTab(\'issue\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📤 1. Azimisha & Rejesha Vitabu</button>' +
          '<button type="button" id="libTabBtn_catalog" onclick="switchLibrarySubTab(\'catalog\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📖 2. Katalogi & Usajili wa Vitabu</button>' +
          '<button type="button" id="libTabBtn_reports" onclick="switchLibrarySubTab(\'reports\')" style="background:#1d4ed8;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📊 3. Ripoti 12 za Maktaba (Pakua PDF & Print)</button>' +
        '</div>' +

        '<div id="libraryHubBodyArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    switchLibrarySubTab(defaultTab);
  };
  function buildLibClassesOptionsHtml() {
    let opts = '<option value="ALL">Madarasa / Idara Zote</option>' +
      '<option value="FORM_1">Kidato cha 1 (Form 1 Yote)</option>' +
      '<option value="FORM_2">Kidato cha 2 (Form 2 Yote)</option>' +
      '<option value="FORM_3">Kidato cha 3 (Form 3 Yote)</option>' +
      '<option value="FORM_4">Kidato cha 4 (Form 4 Yote)</option>' +
      '<option value="FORM_5">Kidato cha 5 (Form 5 Yote)</option>' +
      '<option value="FORM_6">Kidato cha 6 (Form 6 Yote)</option>';
    for (let f = 1; f <= 6; f++) {
      ['A', 'B', 'C', 'D', 'E', 'F'].forEach(sec => {
        opts += '<option value="Form ' + f + sec + '">Form ' + f + sec + '</option>';
      });
    }
    return opts;
  }

  function matchesLibClass(infoStr, filterVal) {
    if (!filterVal || filterVal === 'ALL') return true;
    const up = String(infoStr || '').toUpperCase();
    if (filterVal.startsWith('FORM_')) {
      const n = filterVal.split('_')[1];
      return up.includes('FORM ' + n) || up.includes('FOMU YA ' + n) || up.includes('KIDATO CHA ' + n);
    }
    return up.includes(filterVal.toUpperCase());
  }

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
    const categories = [...new Set(books.map(b => b.category || 'Nyingine'))];

    if (tab === 'issue') {
      area.innerHTML =
        '<div style="border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#1e3a8a;">📤 1A. Azimisha Kitabu (Wanafunzi ' + students.length + ' & Walimu ' + teachers.length + ' Kutoka Taaluma)</h4>' +
          '<div style="display:grid;grid-template-columns:1fr 1.6fr 1.4fr;gap:8px;margin-bottom:8px;font-size:12px;">' +
            '<div><label style="font-weight:bold;">Chuja Kundi:</label><select id="libBorrowerType" onchange="updateLibraryBorrowersSelect()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              '<option value="ALL">Wote (Wanafunzi & Walimu)</option>' +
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
            '</div>' +
          '</div>' +
          '<table style="width:100%;border-collapse:collapse;font-size:11.8px;">' +
            '<thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwanafunzi / Mwalimu</th><th style="border:1px solid #cbd5e1;padding:5px;">Kidato / Nafasi</th><th style="border:1px solid #cbd5e1;padding:5px;">Kitabu & Barcode</th><th style="border:1px solid #cbd5e1;padding:5px;">Tarehe Azima</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwisho Kurejesha</th><th style="border:1px solid #cbd5e1;padding:5px;">Hali</th><th style="border:1px solid #cbd5e1;padding:5px;">Hatua</th></tr></thead>' +
            '<tbody id="libLoansTbody">' + renderLibraryLoansRowsHtml(loans) + '</tbody>' +
          '</table>' +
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

    // TAB 3: RIPOTI 12 ZA MAKTABA ZENYE VICHUJIO VYOTE + DOWNLOAD PDF + PRINT A4
    area.innerHTML =
      '<div style="display:grid;grid-template-columns:2.1fr 1.1fr 1fr 1fr;gap:8px;background:#eff6ff;padding:10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:8px;">' +
        '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti ya Maktaba (1 - 12):</label><select id="libRptCatalog" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          LIBRARY_REPORTS_12.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
        '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Kipindi (Muda):</label><select id="libRptPreset" onchange="applyLibRptPreset();renderSelectedLibraryReportA4();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          '<option value="ALL">Muda Wote (All Time)</option>' +
          '<option value="TODAY">Leo (Siku ya Leo)</option>' +
          '<option value="MONTH">Mwezi Huu</option>' +
          '<option value="TERM1">Muhula wa I (Jan - Jun)</option>' +
          '<option value="TERM2">Muhula wa II (Jul - Des)</option>' +
          '<option value="YEAR">Mwaka Mzima</option>' +
        '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="libRptStart" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="libRptEnd" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
      '</div>' +

      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1.4fr auto;gap:8px;background:#f8fafc;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;align-items:end;">' +
        '<div><label style="font-size:11px;font-weight:bold;">Kundi (Wanafunzi / Walimu):</label><select id="libRptRoleFilter" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Wote (Wanafunzi & Walimu)</option><option value="STUDENT">Wanafunzi Pekee</option><option value="TEACHER">Walimu Pekee</option></select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Darasa / Mkondo:</label><select id="libRptClassFilter" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' + buildLibClassesOptionsHtml() + '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Kategoria / Somo:</label><select id="libRptCatFilter" onchange="renderSelectedLibraryReportA4()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Kategoria Zote</option>' + categories.map(c => '<option value="' + c + '">' + c + '</option>').join('') + '</select></div>' +
        '<div><label style="font-size:11px;font-weight:bold;">Tafuta Jina / Kitabu / Barcode:</label><input type="text" id="libRptSearchQ" oninput="renderSelectedLibraryReportA4()" placeholder="Andika jina..." style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '<button type="button" onclick="renderSelectedLibraryReportA4()" style="background:#1d4ed8;color:#fff;border:none;padding:8px 13px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔍 Chuja</button>' +
      '</div>' +

      '<div id="libReportA4Preview"></div>';

    renderSelectedLibraryReportA4();
  };

  window.applyLibRptPreset = function() {
    const p = document.getElementById('libRptPreset')?.value || 'ALL';
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const today = now.toISOString().slice(0, 10);
    const d1 = document.getElementById('libRptStart');
    const d2 = document.getElementById('libRptEnd');
    if (!d1 || !d2) return;
    if (p === 'TODAY') { d1.value = today; d2.value = today; }
    else if (p === 'MONTH') { d1.value = `${y}-${m}-01`; d2.value = `${y}-${m}-31`; }
    else if (p === 'TERM1') { d1.value = `${y}-01-01`; d2.value = `${y}-06-30`; }
    else if (p === 'TERM2') { d1.value = `${y}-07-01`; d2.value = `${y}-12-31`; }
    else if (p === 'YEAR') { d1.value = `${y}-01-01`; d2.value = `${y}-12-31`; }
    else { d1.value = ''; d2.value = ''; }
  };

  window.renderSelectedLibraryReportA4 = function() {
    const repId = Number(document.getElementById('libRptCatalog')?.value || 1);
    const sDate = document.getElementById('libRptStart')?.value || '';
    const eDate = document.getElementById('libRptEnd')?.value || '';
    const roleF = document.getElementById('libRptRoleFilter')?.value || 'ALL';
    const clsF = document.getElementById('libRptClassFilter')?.value || 'ALL';
    const catF = document.getElementById('libRptCatFilter')?.value || 'ALL';
    const q = (document.getElementById('libRptSearchQ')?.value || '').trim().toLowerCase();
    const meta = LIBRARY_REPORTS_12.find(x => x.id === repId) || LIBRARY_REPORTS_12[0];
    const todayStr = new Date().toISOString().slice(0, 10);

    const books = safeReadLibTable('library_books').filter(b =>
      (catF === 'ALL' || (b.category || 'Nyingine') === catF) &&
      (!q || (b.title || '').toLowerCase().includes(q) || (b.barcode || '').toLowerCase().includes(q))
    );

    const loans = safeReadLibTable('library_loans').filter(l =>
      (!sDate || (l.borrow_date || '') >= sDate) &&
      (!eDate || (l.borrow_date || '') <= eDate) &&
      (roleF === 'ALL' || l.person_type === roleF) &&
      matchesLibClass(l.borrower_info, clsF) &&
      (!q || (l.borrower_name || '').toLowerCase().includes(q) || (l.book_title || '').toLowerCase().includes(q) || (l.barcode || '').toLowerCase().includes(q))
    );

    const totTitles = books.length;
    const totCopies = books.reduce((s, b) => s + Number(b.total_copies || 0), 0);
    const availCopies = books.reduce((s, b) => s + Number(b.available_copies || 0), 0);
    const borrowedActive = loans.filter(l => l.status !== 'RETURNED');
    const overdueList = borrowedActive.filter(l => l.due_date && l.due_date < todayStr);

    const tbl = (headers, rows, summary) =>
      '<table style="width:100%;border-collapse:collapse;font-size:11.8px;margin-bottom:12px;">' +
        '<thead><tr style="background:#f1f5f9;">' + headers.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana kwa vigezo vilivyochaguliwa.</td></tr>') + '</tbody>' +
      '</table>' +
      (summary ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + summary + '</div>' : '');

    let bodyHtml = '';
    switch (repId) {
      case 1:
      case 12:
        bodyHtml = tbl(['Na.', 'Kipengele cha Maktaba ya Shule', 'Idadi / Takwimu'], [
          '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Majina ya Vitabu (Book Titles)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totTitles + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Jumla ya Nakala Zote Maktaba (Total Copies)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totCopies + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Nakala Zilizopo Rafuni (Available Shelf Stock)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + availCopies + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Vitabu Vilivyoazimwa na Bado Havijarejeshwa</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + borrowedActive.length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">5</td><td style="border:1px solid #000;padding:6px;">Vitabu Vilivyopitiliza Muda wa Kurejesha (Overdue)</td><td style="border:1px solid #000;padding:6px;text-align:right;color:#dc2626;"><b>' + overdueList.length + '</b></td></tr>'
        ], 'TAARIFA IMEKAGULIWA NA KUTHIBITISHWA NA OFISI YA MAKTABA');
        break;

      case 2:
      case 10:
      case 11: {
        const list = repId === 10 ? books.filter(b => Number(b.available_copies || 0) > 0) : (repId === 11 ? books.filter(b => Number(b.available_copies || 0) === 0) : books);
        bodyHtml = tbl(['Na.', 'Barcode', 'Jina la Kitabu', 'Kategoria', 'Rafu', 'Jumla', 'Zilizopo'],
          list.map((b, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (b.barcode || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + b.title + '</b></td><td style="border:1px solid #000;padding:5px;">' + (b.category || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (b.shelf || '-') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + b.total_copies + '</td><td style="border:1px solid #000;padding:5px;text-align:center;"><b>' + b.available_copies + '</b></td></tr>'),
          'JUMLA YA VITABU KWENYE ORODHA HII: ' + list.length);
        break;
      }

      case 3:
      case 4:
      case 5:
      case 6:
      case 7:
      case 8: {
        let sub = loans;
        if (repId === 4) sub = borrowedActive;
        else if (repId === 5) sub = overdueList;
        else if (repId === 6) sub = loans.filter(l => l.status === 'RETURNED');
        else if (repId === 7) sub = loans.filter(l => l.person_type === 'TEACHER');
        else if (repId === 8) sub = loans.filter(l => l.person_type === 'STUDENT');
        bodyHtml = tbl(['Na.', 'Mwanafunzi / Mwalimu', 'Kidato / Nafasi', 'Kitabu & Barcode', 'Tarehe Azima', 'Mwisho Kurejesha', 'Hali'],
          sub.map((l, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + l.borrower_name + '</b></td><td style="border:1px solid #000;padding:5px;">' + (l.borrower_info || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + l.book_title + ' [' + (l.barcode || '') + ']</td><td style="border:1px solid #000;padding:5px;">' + (l.borrow_date || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (l.due_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (l.status === 'RETURNED' ? 'Amerejesha' : 'Hajarejesha') + '</b></td></tr>'),
          'JUMLA YA KUMBUKUMBU: ' + sub.length);
        break;
      }

      default: {
        const cats = [...new Set(books.map(b => b.category || 'Nyingine'))];
        bodyHtml = tbl(['Na.', 'Kategoria / Somo', 'Majina ya Vitabu', 'Jumla ya Nakala', 'Nakala Zilizopo'],
          cats.map((c, i) => {
            const sub = books.filter(b => (b.category || 'Nyingine') === c);
            return '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + c + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;">' + sub.length + '</td><td style="border:1px solid #000;padding:6px;text-align:center;">' + sub.reduce((s, x) => s + Number(x.total_copies || 0), 0) + '</td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + sub.reduce((s, x) => s + Number(x.available_copies || 0), 0) + '</b></td></tr>';
          }),
          'JUMLA KUU YA NAKALA MAKTABA: ' + totCopies);
      }
    }

    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const repName = (currUser.full_name || currUser.name || 'MKUTUBI WA SHULE').toUpperCase();
    const todayDisplay = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodLabel = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Muda Wote (All Time)';

    const preview = document.getElementById('libReportA4Preview');
    if (!preview) return;

    preview.innerHTML =
      '<div id="libPrintableA4Doc" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:10px auto;">' +
        '<div class="no-print-lib" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA MAKTABA (A4 PDF):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" onclick="downloadLibraryReportDirectPdf(\'' + meta.title.replace(/'/g, '') + '\')" style="background:#1d4ed8;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Pakua Faili la PDF (Download PDF)</button>' +
            '<button type="button" onclick="printLibrarySectionA4(\'libPrintableA4Doc\', \'' + meta.title.replace(/'/g, '').toUpperCase() + '\')" style="background:#059669;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Chapisha Ripoti (Print A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:11.5px;margin-top:3px;"><b>Muda:</b> ' + periodLabel + ' &nbsp;|&nbsp; <b>Darasa:</b> ' + clsF + ' &nbsp;|&nbsp; <b>Tarehe:</b> ' + todayDisplay + '</div>' +
        '</div>' +

        bodyHtml +

        '<div style="display:flex;justify-content:flex-end;margin-top:24px;padding-top:10px;page-break-inside:avoid;">' +
          '<div style="text-align:center;min-width:270px;">' +
            '<img src="hm_stamp.png" alt="Muhuri wa Mkuu wa Shule" style="max-height:76px;display:block;margin:0 auto 6px;" onerror="this.style.display=\'none\';">' +
            '<div style="margin-top:14px;line-height:1.55;font-size:12.5px;">' +
              'Sahihi ya Mkutubi: _____________________<br>' +
              '<b>' + repName + '</b><br>' +
              '<i>Mkutubi wa Shule (School Librarian)</i><br>' +
              '<b>K.n.y. MKUU WA SHULE</b><br>' +
              'Tarehe: <b>' + todayDisplay + '</b>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  // Pakua Faili la PDF Moja Kwa Moja Kwenye Simu au PC (html2pdf.js)
  window.downloadLibraryReportDirectPdf = function(titleStr) {
    const docEl = document.getElementById('libPrintableA4Doc');
    if (!docEl) return;
    const clone = docEl.cloneNode(true);
    clone.querySelectorAll('.no-print-lib').forEach(el => el.remove());
    clone.style.border = 'none';
    clone.style.margin = '0';

    const fileName = 'Ripoti_Maktaba_' + String(titleStr || 'Sangabuye').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35) + '.pdf';

    const runPdfExport = () => {
      html2pdf().set({
        margin: 10,
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      }).from(clone).save();
    };

    if (typeof html2pdf !== 'undefined') {
      runPdfExport();
    } else {
      const s = document.createElement('script');
      s.src = 'https://cloudflare.com';
      s.onload = runPdfExport;
      s.onerror = function() { printLibrarySectionA4('libPrintableA4Doc', titleStr); };
      document.head.appendChild(s);
    }
  };

  window.printLibrarySectionA4 = function(boxId, docTitle) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const clone = box.cloneNode(true);
    clone.querySelectorAll('.no-print-lib').forEach(el => el.remove());
    const pWin = window.open('', '_blank', 'width=940,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>' + docTitle + '</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#libPrintableA4Doc{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close(); pWin.focus(); setTimeout(() => pWin.print(), 400);
  };

  window.updateLibraryBorrowersSelect = function() {
    const mode = document.getElementById('libBorrowerType')?.value || 'ALL';
    const sel = document.getElementById('libPeopleSelect');
    if (!sel) return;
    const { students, teachers } = getAcademicPeopleForLibrary();
    let html = '<option value="">-- Chagua Mwanafunzi au Mwalimu (' + (students.length + teachers.length) + ') --</option>';
    if ((mode === 'ALL' || mode === 'STUDENT') && students.length) {
      html += '<optgroup label="🎓 Wanafunzi Waliosajiliwa (' + students.length + ')">' +
        students.map(s => '<option value="' + s.name.replace(/"/g, '') + '">' + s.name + ' (' + s.class_name + ')</option>').join('') + '</optgroup>';
    }
    if ((mode === 'ALL' || mode === 'TEACHER') && teachers.length) {
      html += '<optgroup label="👨‍🏫 Walimu & Watumishi (' + teachers.length + ')">' +
        teachers.map(t => '<option value="' + t.name.replace(/"/g, '') + '">' + t.name + ' — ' + t.role + '</option>').join('') + '</optgroup>';
    }
    sel.innerHTML = html;
  };

  window.pickBorrowerFromSelect = function(val) {
    const inp = document.getElementById('libBorrowerName');
    if (inp && val) { inp.value = val; onLibraryBorrowerTyped(); }
  };

  window.onLibraryBorrowerTyped = function() {
    const val = (document.getElementById('libBorrowerName')?.value || '').trim();
    const box = document.getElementById('libBorrowerInfoBanner');
    if (!box) return;
    if (!val) { box.innerHTML = ''; return; }
    const { students, teachers } = getAcademicPeopleForLibrary();
    const st = students.find(s => s.name.toLowerCase() === val.toLowerCase());
    if (st) { box.innerHTML = '<div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:6px 10px;border-radius:6px;font-size:12px;color:#065f46;">🎓 <b>Mwanafunzi wa Taaluma:</b> ' + st.name.toUpperCase() + ' | <b>Kidato:</b> ' + st.class_name + ' | <b>PREM:</b> ' + st.prem_no + '</div>'; return; }
    const tc = teachers.find(t => t.name.toLowerCase() === val.toLowerCase());
    if (tc) { box.innerHTML = '<div style="background:#eff6ff;border:1px solid #93c5fd;padding:6px 10px;border-radius:6px;font-size:12px;color:#1e3a8a;">👨‍🏫 <b>Mwalimu / Mtumishi:</b> ' + tc.name.toUpperCase() + ' (' + tc.role + ')</div>'; return; }
    box.innerHTML = '<div style="background:#fffbeb;border:1px solid #fcd34d;padding:6px 10px;border-radius:6px;font-size:11.5px;color:#92400e;">✍️ Jina jipya — litaingizwa kama mteja wa maktaba.</div>';
  };

  function renderLibraryBooksRowsHtml(list) {
    return list.map((b, i) => '<tr><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (b.barcode || '-') + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (b.title || '-') + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;">' + (b.category || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (b.shelf || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (b.total_copies || 0) + '</td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;color:#059669;"><b>' + (b.available_copies || 0) + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><button type="button" onclick="deleteLibraryBook(\'' + b.id + '\')" style="background:#dc2626;color:#fff;border:none;padding:2px 6px;border-radius:4px;cursor:pointer;">✕</button></td></tr>').join('') || '<tr><td colspan="8" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna vitabu vilivyosajiliwa maktaba bado.</td></tr>';
  }

  function renderLibraryLoansRowsHtml(list) {
    const todayStr = new Date().toISOString().slice(0, 10);
    return list.map((l, i) => {
      const isRet = l.status === 'RETURNED';
      const isOverdue = !isRet && l.due_date && l.due_date < todayStr;
      const statusBadge = isRet ? '<span style="color:#059669;font-weight:bold;">✅ Amerejesha</span>' : (isOverdue ? '<span style="color:#dc2626;font-weight:bold;">⚠️ Amechelewa!</span>' : '<span style="color:#d97706;font-weight:bold;">⏳ Ameazima</span>');
      return '<tr style="' + (isOverdue ? 'background:#fef2f2;' : '') + '"><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (l.borrower_name || '-') + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;">' + (l.borrower_info || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (l.book_title || '-') + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;">' + (l.borrow_date || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (l.due_date || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + statusBadge + '</td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (!isRet ? '<button type="button" onclick="returnLibraryBook(\'' + l.id + '\',\'' + l.book_id + '\')" style="background:#1d4ed8;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-weight:bold;cursor:pointer;font-size:11px;">📥 Rejesha</button>' : '—') + '</td></tr>';
    }).join('') || '<tr><td colspan="8" style="border:1px solid #cbd5e1;padding:8px;text-align:center;">Hakuna rekodi za uazimaji vitabu bado.</td></tr>';
  }

  window.saveNewLibraryBook = function(e) {
    e.preventDefault();
    const barcode = document.getElementById('libBkBarcode').value.trim();
    const title = document.getElementById('libBkTitle').value.trim();
    const cat = document.getElementById('libBkCat').value;
    const shelf = document.getElementById('libBkShelf').value.trim() || 'A1';
    const qty = Number(document.getElementById('libBkQty').value || 1);
    if (typeof SGB !== 'undefined' && SGB.insert) SGB.insert('library_books', { barcode, title, category: cat, shelf, total_copies: qty, available_copies: qty });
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
    const bk = safeReadLibTable('library_books').find(b => String(b.id) === String(bookId));
    if (!bk || Number(bk.available_copies || 0) <= 0) return alert('⚠️ Nakala zote za kitabu hiki zimeazimwa!');
    const { students, teachers } = getAcademicPeopleForLibrary();
    const st = students.find(s => s.name.toLowerCase() === borrower.toLowerCase());
    const tc = teachers.find(t => t.name.toLowerCase() === borrower.toLowerCase());
    const info = st ? ('Mwanafunzi — ' + st.class_name) : (tc ? tc.role : 'Mwanafunzi / Mteja Mpya');
    const personType = st ? 'STUDENT' : (tc ? 'TEACHER' : 'OTHER');
    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('library_loans', { borrower_name: borrower, borrower_info: info, person_type: personType, book_id: bk.id, book_title: bk.title, barcode: bk.barcode, borrow_date: new Date().toISOString().slice(0, 10), due_date: dueDate, status: 'BORROWED' });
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
      btn.innerHTML = '📊 Ripoti 12 & Maktaba (Pro PDF)';
      btn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#1e3a8a,#0284c7);color:#fff;border:1px solid #bae6fd;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      btn.onclick = function() { openLibraryProHub('reports'); };
      sampleBtn.parentElement.prepend(btn);
      clearInterval(menuTmr);
    } else if (tries >= 10) {
      clearInterval(menuTmr);
    }
  }, 350);
})();
