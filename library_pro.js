// SANGABUYE SIS - LIBRARY PRO MODULE (AUTO-SYNC ACADEMIC STUDENTS & TEACHERS, ISSUE/RETURN & 10 A4 REPORTS)
(function() {
  const LIB_REPORTS_10 = [
    { id: 1, title: '1. Taarifa Kuu ya Mali na Vitabu Vya Maktaba (Library Inventory Summary)' },
    { id: 2, title: '2. Katalogi Kamili ya Vitabu Vyote Maktaba (Complete Book Catalog)' },
    { id: 3, title: '3. Daftari la Vitabu Vilivyoazimwa Sasa (Active Borrowed Books)' },
    { id: 4, title: '4. Orodha ya Wanaodaiwa Vitabu Vilivyochelewa (Overdue Books & Fines)' },
    { id: 5, title: '5. Kumbukumbu za Vitabu Vilivyorejeshwa (Returned Books Log)' },
    { id: 6, title: '6. Uchambuzi wa Uazimaji Kwa Madarasa (Borrowing by Form/Class)' },
    { id: 7, title: '7. Orodha ya Walimu Walioazima Vitabu (Teachers Borrowing Log)' },
    { id: 8, title: '8. Vitabu Vilivyotumiwa Zaidi Maktaba (Most Popular Books)' },
    { id: 9, title: '9. Vitabu Vilivyopungua au Kuisha Maktaba (Low / Out of Stock Books)' },
    { id: 10, title: '10. Taarifa ya Ukaguzi wa Maktaba Kwa Mkuu wa Shule (Audit A4 PDF)' }
  ];

  // Vuta Wanafunzi na Walimu wote kutoka Ofisi ya Taaluma
  function getAcademicBorrowersPool() {
    const list = [];
    const seen = new Set();
    if (typeof SGB === 'undefined' || !SGB.select) return list;

    const addPerson = (name, role, cls, prem, cat, phone) => {
      const clean = String(name || '').trim();
      if (!clean || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      list.push({
        name: clean,
        role: role,
        class_name: cls || '-',
        prem_no: prem || '-',
        category: cat || '-',
        phone: phone || ''
      });
    };

    (SGB.select('academic_students') || []).forEach(s =>
      addPerson(s.full_name, 'Mwanafunzi', s.class_name, s.prem_no, s.student_category || 'Kutwa', s.parent_phone)
    );
    (SGB.select('students') || []).forEach(s =>
      addPerson(s.full_name || s.name, 'Mwanafunzi', s.class_name || s.form, s.prem_no, s.student_category || 'Kutwa', s.parent_phone)
    );
    (SGB.select('users_profile') || []).forEach(u => {
      const r = String(u.role || '').toLowerCase();
      if (r === 'student') {
        addPerson(u.full_name, 'Mwanafunzi', u.class_name, u.username, 'Kutwa', u.phone);
      } else if (u.full_name) {
        addPerson(u.full_name, 'Mwalimu / Mtumishi', u.department || 'Staff', u.username || '-', 'Staff', u.phone);
      }
    });
    (SGB.select('subject_allocations') || []).forEach(a =>
      addPerson(a.teacher_name, 'Mwalimu (' + (a.subject || 'Taaluma') + ')', a.class_name || 'Staff', '-', 'Staff', '')
    );

    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  window.openLibraryProHub = async function(defaultTab = 'issue_return') {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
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
          '<strong style="color:#0f294a;font-size:15.5px;">📚 MFUMO KISASA WA MAKTABA (SANGABUYE LIBRARY PRO)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbLibraryProModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;background:#f1f5f9;padding:8px;border-radius:8px;">' +
          '<button type="button" id="libTabBtn_issue_return" onclick="switchLibProTab(\'issue_return\')" style="background:#1d4ed8;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📖 1. Azima & Rejesha Vitabu (Wanafunzi/Walimu)</button>' +
          '<button type="button" id="libTabBtn_catalog" onclick="switchLibProTab(\'catalog\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">➕ 2. Sajili & Katalogi ya Vitabu</button>' +
          '<button type="button" id="libTabBtn_reports" onclick="switchLibProTab(\'reports\')" style="background:#475569;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📊 3. Ripoti 10 za Maktaba (A4 PDF)</button>' +
        '</div>' +

        '<div id="libProBodyArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    switchLibProTab(defaultTab);
  };
  window.switchLibProTab = function(tab) {
    ['issue_return', 'catalog', 'reports'].forEach(t => {
      const b = document.getElementById('libTabBtn_' + t);
      if (b) b.style.background = (t === tab) ? '#1d4ed8' : '#475569';
    });

    const area = document.getElementById('libProBodyArea');
    if (!area) return;

    const borrowers = getAcademicBorrowersPool();
    const books = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_books') || []) : [];
    const loans = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_loans') || []) : [];

    const totalTitles = books.length;
    const totalCopies = books.reduce((s, b) => s + Number(b.total_copies || 1), 0);
    const activeLoans = loans.filter(l => (l.status || 'Borrowed') !== 'Returned');
    const todayIso = new Date().toISOString().slice(0, 10);
    const nextWeekIso = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    if (tab === 'issue_return') {
      area.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px;">' +
          '<div style="background:#eff6ff;border-left:4px solid #1d4ed8;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#1e3a8a;">AINA ZA VITABU</small><h3 style="margin:3px 0 0;color:#0f294a;">' + totalTitles + ' (' + totalCopies + ' Nakala)</h3></div>' +
          '<div style="background:#fef3c7;border-left:4px solid #d97706;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#92400e;">VILIVYOAZIMWA SASA</small><h3 style="margin:3px 0 0;color:#92400e;">' + activeLoans.length + ' Vitabu</h3></div>' +
          '<div style="background:#ecfdf5;border-left:4px solid #059669;padding:10px;border-radius:8px;"><small style="font-weight:bold;color:#065f46;">WANAFUNZI & WALIMU (TAALUMA)</small><h3 style="margin:3px 0 0;color:#065f46;">' + borrowers.length + ' Watu</h3></div>' +
        '</div>' +

        '<div style="border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#1e3a8a;">📖 1A. Azima Kitabu (Chagua Mwanafunzi/Mwalimu wa Taaluma au Andika Jina Jipya)</h4>' +
          '<form onsubmit="saveLibraryBookLoan(event)" style="display:flex;flex-direction:column;gap:8px;font-size:12px;">' +
            '<div style="display:grid;grid-template-columns:140px 1.6fr 1fr 1fr;gap:8px;align-items:end;">' +
              '<div><label style="font-weight:bold;">Aina ya Mkopaji:</label><select id="libBorrowerRole" onchange="filterLibBorrowersDatalist()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"><option value="ALL">Wote (Taaluma)</option><option value="Mwanafunzi">Mwanafunzi</option><option value="Mwalimu">Mwalimu / Mtumishi</option></select></div>' +
              '<div><label style="font-weight:bold;">Jina Kamili (Chagua Orodha au Andika Jipya):</label>' +
                '<input type="text" id="libBorrowerName" list="libBorrowersDatalist" oninput="onLibBorrowerTyped()" required placeholder="Anza kuandika jina la mwanafunzi/mwalimu au andika jina jipya..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
                '<datalist id="libBorrowersDatalist">' + borrowers.map(p => '<option value="' + p.name + '">' + p.role + ' | ' + p.class_name + ' | PREM: ' + p.prem_no + '</option>').join('') + '</datalist>' +
              '</div>' +
              '<div><label style="font-weight:bold;">Kidato / Idara (Auto / Andika):</label><input type="text" id="libBorrowerClass" placeholder="Mf. Form 2A au Mwalimu" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">PREM / Simu (Auto / Andika):</label><input type="text" id="libBorrowerIdPhone" placeholder="PREM au Simu" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '</div>' +

            '<div id="libBorrowerInfoBanner"></div>' +

            '<div style="display:grid;grid-template-columns:1.8fr 80px 135px 135px auto;gap:8px;align-items:end;">' +
              '<div><label style="font-weight:bold;">Chagua Kitabu (au Andika Jina la Kitabu):</label>' +
                '<input type="text" id="libBookPickInp" list="libBooksDatalist" required placeholder="Chagua kitabu kutoka katalogi au andika..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
                '<datalist id="libBooksDatalist">' + books.map(b => '<option value="' + b.title + '">Barcode: ' + (b.barcode || '-') + ' | Zilizopo: ' + (b.available_copies ?? b.total_copies ?? 1) + '</option>').join('') + '</datalist>' +
              '</div>' +
              '<div><label style="font-weight:bold;">Nakala:</label><input type="number" id="libLoanQty" min="1" value="1" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Tarehe Kuazima:</label><input type="date" id="libIssueDate" value="' + todayIso + '" required style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<div><label style="font-weight:bold;">Tarehe Kurejesha:</label><input type="date" id="libDueDate" value="' + nextWeekIso + '" required style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
              '<button type="submit" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">📤 Azima Kitabu</button>' +
            '</div>' +
          '</form>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#0f294a;font-size:13px;">📋 1B. Daftari la Uazimaji & Urejeshaji Vitabu (' + loans.length + ')</strong>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<input type="text" id="libLoansSearchInp" oninput="filterLibraryLoansTbl()" placeholder="🔍 Tafuta mkopaji, kidato au kitabu..." style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;width:230px;">' +
              '<button type="button" onclick="printLibSectionA4(\'libLoansPrintableBox\', \'DAFTARI LA UAZIMAJI NA UREJESHAJI VITABU MAKTABA\')" style="background:#059669;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Print Daftari (A4)</button>' +
            '</div>' +
          '</div>' +
          '<div id="libLoansPrintableBox">' +
            '<table style="width:100%;border-collapse:collapse;font-size:11.5px;">' +
              '<thead><tr style="background:#f1f5f9;"><th style="border:1px solid #cbd5e1;padding:5px;">Na.</th><th style="border:1px solid #cbd5e1;padding:5px;">Mkopaji</th><th style="border:1px solid #cbd5e1;padding:5px;">Nafasi / Kidato</th><th style="border:1px solid #cbd5e1;padding:5px;">Kitabu</th><th style="border:1px solid #cbd5e1;padding:5px;">Idadi</th><th style="border:1px solid #cbd5e1;padding:5px;">Kuazima</th><th style="border:1px solid #cbd5e1;padding:5px;">Mwisho</th><th style="border:1px solid #cbd5e1;padding:5px;">Hali</th><th class="no-print-lib" style="border:1px solid #cbd5e1;padding:5px;">Kitendo</th></tr></thead>' +
              '<tbody id="libLoansTbody">' + renderLibLoansRowsHtml(loans, todayIso) + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';
      return;
    }
    if (tab === 'issue') {
      area.innerHTML =
        '<div style="border:1.5px solid #93c5fd;background:#eff6ff;padding:12px;border-radius:8px;margin-bottom:14px;">' +
          '<h4 style="margin:0 0 8px;color:#1e3a8a;">📤 2A. Azimisha Kitabu (Chagua Mwanafunzi/Mwalimu wa Taaluma au Andika Jina)</h4>' +
          '<form onsubmit="saveLibraryLoan(event)" style="display:grid;grid-template-columns:1fr 1.6fr 1.6fr 1fr auto;gap:8px;align-items:end;font-size:12px;">' +
            '<div><label style="font-weight:bold;">Aina ya Mtu:</label><select id="libBorrowerType" onchange="updateLibraryBorrowersDatalist()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              '<option value="ALL">Wote (Wanafunzi & Walimu)</option>' +
              '<option value="STUDENT">Mwanafunzi (Taaluma)</option>' +
              '<option value="TEACHER">Mwalimu / Mtumishi</option>' +
            '</select></div>' +
            '<div><label style="font-weight:bold;">Jina la Mwanafunzi / Mwalimu (Au Andika):</label>' +
              '<input type="text" id="libBorrowerName" list="libPeopleDatalist" oninput="onLibraryBorrowerTyped()" required placeholder="Chagua orodha ya taaluma au andika jina..." style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              '<datalist id="libPeopleDatalist">' +
                students.map(s => '<option value="' + s.name + '">Mwanafunzi (' + s.class_name + ' | PREM: ' + s.prem_no + ')</option>').join('') +
                teachers.map(t => '<option value="' + t.name + '">' + t.role + '</option>').join('') +
              '</datalist>' +
            '</div>' +
            '<div><label style="font-weight:bold;">Kitabu Kinachoazimwa:</label><select id="libBookPick" required style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;">' +
              (books.filter(b => Number(b.available_copies || 0) > 0).map(b => '<option value="' + b.id + '">' + b.title + ' [' + b.barcode + '] (Vipo: ' + b.available_copies + ')</option>').join('') || '<option value="">-- Hakuna vitabu vilivyopo --</option>') +
            '</select></div>' +
            '<div><label style="font-weight:bold;">Tarehe ya Kurejesha:</label><input type="date" id="libDueDate" value="' + dueIso + '" required style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;"></div>' +
            '<button type="submit" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">✅ Azimisha</button>' +
          '</form>' +
          '<div id="libBorrowerInfoBanner" style="margin-top:8px;"></div>' +
        '</div>' +

        '<div style="border:1px solid #cbd5e1;padding:12px;border-radius:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#0f294a;font-size:13px;">📋 2B. Kumbukumbu za Uazimaji & Urejesho wa Vitabu (' + loans.length + ')</strong>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<input type="text" id="libLoanSearchInp" oninput="filterLibraryLoansTable()" placeholder="🔍 Tafuta jina la mwanafunzi/mwalimu au kitabu..." style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;width:230px;">' +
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
      return;
    }

    // TAB 3: RIPOTI 12 ZA MAKTABA (A4 PDF + MUHURI WA MKUTUBI & MKUU WA SHULE)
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
        : (isOverdue
            ? '<span style="color:#dc2626;font-weight:bold;">⚠️ Amechelewa!</span>'
            : '<span style="color:#d97706;font-weight:bold;">⏳ Ameazima</span>');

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
      SGB.insert('library_books', {
        barcode: barcode,
        title: title,
        category: cat,
        shelf: shelf,
        total_copies: qty,
        available_copies: qty
      });
    }
    alert('✅ Kitabu "' + title + '" (Nakala ' + qty + ') kimesajiliwa maktaba!');
    switchLibrarySubTab('catalog');
  };

  window.deleteLibraryBook = function(id) {
    if (!confirm('Je, unataka kufuta kitabu hiki kwenye katalogi?')) return;
    if (typeof SGB !== 'undefined' && SGB.delete) SGB.delete('library_books', id);
    switchLibrarySubTab('catalog');
  };

  window.filterLibraryBooksTable = function() {
    const q = (document.getElementById('libCatSearchInp')?.value || '').trim().toLowerCase();
    const list = ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_books') || []) : [])
      .filter(b => !q || (b.title || '').toLowerCase().includes(q) || (b.barcode || '').toLowerCase().includes(q) || (b.category || '').toLowerCase().includes(q));
    const tb = document.getElementById('libCatalogTbody');
    if (tb) tb.innerHTML = renderLibraryBooksRowsHtml(list);
  };

  window.updateLibraryBorrowersDatalist = function() {
    const mode = document.getElementById('libBorrowerType')?.value || 'ALL';
    const dl = document.getElementById('libPeopleDatalist');
    if (!dl) return;
    const { students, teachers } = getAcademicPeopleForLibrary();
    let html = '';
    if (mode === 'ALL' || mode === 'STUDENT') {
      html += students.map(s => '<option value="' + s.name + '">Mwanafunzi (' + s.class_name + ' | PREM: ' + s.prem_no + ')</option>').join('');
    }
    if (mode === 'ALL' || mode === 'TEACHER') {
      html += teachers.map(t => '<option value="' + t.name + '">' + t.role + '</option>').join('');
    }
    dl.innerHTML = html;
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
    box.innerHTML = '<div style="background:#fffbeb;border:1px solid #fcd34d;padding:6px 10px;border-radius:6px;font-size:11.5px;color:#92400e;">✍️ Jina jipya (halipo kwenye orodha ya Taaluma) — litaingizwa kama mteja wa maktaba.</div>';
  };

  window.saveLibraryLoan = function(e) {
    e.preventDefault();
    const borrower = document.getElementById('libBorrowerName').value.trim();
    const bookId = document.getElementById('libBookPick').value;
    const dueDate = document.getElementById('libDueDate').value;
    if (!bookId) return alert('⚠️ Tafadhali chagua kitabu kilichopo stoo!');

    const books = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_books') || []) : [];
    const bk = books.find(b => String(b.id) === String(bookId));
    if (!bk || Number(bk.available_copies || 0) <= 0) return alert('⚠️ Nakala zote za kitabu hiki zimeazimwa!');

    const { students, teachers } = getAcademicPeopleForLibrary();
    const st = students.find(s => s.name.toLowerCase() === borrower.toLowerCase());
    const tc = teachers.find(t => t.name.toLowerCase() === borrower.toLowerCase());
    const info = st ? ('Mwanafunzi — ' + st.class_name) : (tc ? tc.role : 'Mwanafunzi / Mteja Mpya');
    const personType = st ? 'STUDENT' : (tc ? 'TEACHER' : 'OTHER');

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('library_loans', {
        borrower_name: borrower,
        borrower_info: info,
        person_type: personType,
        book_id: bk.id,
        book_title: bk.title,
        barcode: bk.barcode,
        borrow_date: new Date().toISOString().slice(0, 10),
        due_date: dueDate,
        status: 'BORROWED'
      });
      if (SGB.update) {
        SGB.update('library_books', bk.id, { available_copies: Math.max(0, Number(bk.available_copies || 0) - 1) });
      }
    }
    alert('✅ Kitabu "' + bk.title + '" kimeazimishwa kwa ' + borrower + '!');
    switchLibrarySubTab('issue');
  };

  window.returnLibraryBook = function(loanId, bookId) {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (typeof SGB !== 'undefined' && SGB.update) {
      SGB.update('library_loans', loanId, { status: 'RETURNED', returned_date: todayStr });
      const books = SGB.select('library_books') || [];
      const bk = books.find(b => String(b.id) === String(bookId));
      if (bk) {
        SGB.update('library_books', bk.id, { available_copies: Number(bk.available_copies || 0) + 1 });
      }
    }
    alert('✅ Kitabu kimerejeshwa maktaba kikamilifu!');
    switchLibrarySubTab('issue');
  };

  window.filterLibraryLoansTable = function() {
    const q = (document.getElementById('libLoanSearchInp')?.value || '').trim().toLowerCase();
    const st = document.getElementById('libLoanStatusFilter')?.value || 'ALL';
    const list = ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_loans') || []) : [])
      .filter(l => (st === 'ALL' || l.status === st) && (!q || (l.borrower_name || '').toLowerCase().includes(q) || (l.book_title || '').toLowerCase().includes(q) || (l.barcode || '').toLowerCase().includes(q)));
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
    pWin.document.write(
      '<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>' + docTitle + '</title>' +
      '<style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;font-size:11.5px;}th,td{border:1px solid #000;padding:5px;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' +
      '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:12px;">' +
        '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA — OFISI YA RAIS (TAMISEMI)</div>' +
        '<div style="font-weight:bold;font-size:17px;color:#064e3b;">SHULE YA SEKONDARI SANGABUYE</div>' +
        '<div style="font-size:11.5px;">S.L.P 11898, ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
        '<div style="font-weight:bold;font-size:14px;margin-top:6px;text-decoration:underline;">' + docTitle + '</div>' +
        '<div style="font-size:11px;">Tarehe: <b>' + todayStr + '</b></div>' +
      '</div>' +
      clone.innerHTML +
      '<div style="display:flex;justify-content:flex-end;margin-top:24px;">' +
        '<div style="text-align:center;min-width:260px;">' +
          '<img src="hm_stamp.png" style="max-height:74px;display:block;margin:0 auto 6px;" onerror="this.style.display=\'none\'">' +
          'Sahihi: _________________________<br><b>' + repName + '</b><br><i>Mkutubi wa Shule (Librarian)</i><br><b>K.n.y. MKUU WA SHULE</b>' +
        '</div>' +
      '</div></body></html>'
    );
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.renderSelectedLibraryReportA4 = function() {
    const repId = Number(document.getElementById('libRptCatalog')?.value || 1);
    const sDate = document.getElementById('libRptStart')?.value || '';
    const eDate = document.getElementById('libRptEnd')?.value || '';
    const meta = LIBRARY_REPORTS_12.find(x => x.id === repId) || LIBRARY_REPORTS_12[0];

    const books = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_books') || []) : [];
    const loans = ((typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('library_loans') || []) : [])
      .filter(l => (!sDate || (l.borrow_date || '') >= sDate) && (!eDate || (l.borrow_date || '') <= eDate));
    const todayStr = new Date().toISOString().slice(0, 10);

    const totTitles = books.length;
    const totCopies = books.reduce((s, b) => s + Number(b.total_copies || 0), 0);
    const availCopies = books.reduce((s, b) => s + Number(b.available_copies || 0), 0);
    const borrowedActive = loans.filter(l => l.status !== 'RETURNED');
    const overdueList = borrowedActive.filter(l => l.due_date && l.due_date < todayStr);

    const tbl = (headers, rows, summary) =>
      '<table style="width:100%;border-collapse:collapse;font-size:11.8px;margin-bottom:12px;">' +
        '<thead><tr style="background:#f1f5f9;">' + headers.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana kwa ripoti hii.</td></tr>') + '</tbody>' +
      '</table>' +
      (summary ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + summary + '</div>' : '');

    let bodyHtml = '';
    switch (repId) {
      case 1:
      case 12:
        bodyHtml = tbl(['Na.', 'Kipengele cha Maktaba ya Shule', 'Idadi / Takwimu'], [
          '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Majina ya Vitabu (Book Titles)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totTitles + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Jumla ya Nakala Zote Maktaba (Total Copies)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totCopies + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Nakala Zilizopo Rafuni (Available Copies)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + availCopies + '</b></td></tr>',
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
      case 7: {
        let sub = loans;
        if (repId === 4) sub = borrowedActive;
        else if (repId === 5) sub = overdueList;
        else if (repId === 6) sub = loans.filter(l => l.status === 'RETURNED');
        else if (repId === 7) sub = loans.filter(l => l.person_type === 'TEACHER');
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

    const preview = document.getElementById('libReportA4Preview');
    if (!preview) return;

    preview.innerHTML =
      '<div id="libPrintableA4Doc" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:10px auto;">' +
        '<div class="no-print-lib" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA MAKTABA (A4 PDF):</strong>' +
          '<button type="button" onclick="printLibrarySectionA4(\'libPrintableA4Doc\', \'' + meta.title.toUpperCase() + '\')" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA — OFISI YA RAIS (TAMISEMI)</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:11.5px;margin-top:3px;"><b>Tarehe ya Ripoti:</b> ' + todayDisplay + '</div>' +
        '</div>' +

        bodyHtml +
      '</div>';
  };

  // Weka Kitufe cha Maktaba Pro JUU YA MENU YA KUSHOTO (kwenye library.html, academic.html & headmaster.html)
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
