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


// 5. RIPOTI 15 ZA MAKTABA ZINAZOCHAKATA DATA HALISI (VICHUJIO VYOTE + DOWNLOAD PDF + PRINT A4)
(function() {
  const LIB_REPORTS_15 = [
    { id: 1, title: '1. Taarifa Kuu ya Hali ya Maktaba na Idadi ya Vitabu (Executive Summary)' },
    { id: 2, title: '2. Katalogi Kamili ya Vitabu Vyote Vilivyosajiliwa (Full Book Catalog)' },
    { id: 3, title: '3. Daftari Kuu la Uazimaji na Urejesho wa Vitabu (All Issue & Return Log)' },
    { id: 4, title: '4. Orodha ya Wanafunzi & Walimu Wanaodaiwa Vitabu (Active Borrowers)' },
    { id: 5, title: '5. Orodha ya Waliochelewesha Kurejesha Vitabu (Overdue Defaulters)' },
    { id: 6, title: '6. Kumbukumbu za Vitabu Vilivyorejeshwa (Returned Books Register)' },
    { id: 7, title: '7. Taarifa ya Vitabu Vilivyoazimwa na Walimu (Teachers Book Loans)' },
    { id: 8, title: '8. Taarifa ya Vitabu Vilivyoazimwa na Wanafunzi (Students Book Loans)' },
    { id: 9, title: '9. Uchambuzi wa Uazimaji Vitabu Kwa Kila Darasa / Kidato (Loans by Class)' },
    { id: 10, title: '10. Uchambuzi wa Vitabu Kwa Kila Somo / Kategoria (Books by Category)' },
    { id: 11, title: '11. Taarifa ya Vitabu Vilivyopo Rafuni (Available Shelf Stock)' },
    { id: 12, title: '12. Taarifa ya Vitabu Vilivyoisha Rafuni (Out of Stock / All Issued)' },
    { id: 13, title: '13. Vitabu Vinavyoazimwa Zaidi Shuleni (Most Borrowed Books Ranking)' },
    { id: 14, title: '14. Orodha ya Wanachama wa Maktaba Waliosajiliwa (Registered Members)' },
    { id: 15, title: '15. Taarifa ya Ukaguzi wa Maktaba Kwa Mkuu wa Shule (Official Audit A4)' }
  ];

  function readLibDataSafe(tbl) {
    let arr = [];
    if (typeof SGB !== 'undefined' && typeof SGB.select === 'function') {
      const res = SGB.select(tbl);
      if (Array.isArray(res)) arr = arr.concat(res);
    }
    try {
      const raw = JSON.parse(localStorage.getItem('sgb_' + tbl) || '[]');
      if (Array.isArray(raw)) arr = arr.concat(raw);
    } catch (e) {}
    const seen = new Set();
    return arr.filter(item => {
      if (!item) return false;
      const k = item.id ? String(item.id) : JSON.stringify(item);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function getMergedLibraryLoans() {
    const a = readLibDataSafe('library_loans');
    const b = readLibDataSafe('library_issues');
    const c = readLibDataSafe('book_loans');
    return [...a, ...b, ...c].map(l => ({
      borrower_name: l.borrower_name || l.member_name || l.student_name || l.full_name || '-',
      borrower_info: l.borrower_info || l.class_dept || l.class_name || l.role || '-',
      person_type: l.person_type || (String(l.role || l.borrower_info || '').toLowerCase().includes('mwalimu') || String(l.role || '').toLowerCase().includes('teacher') ? 'TEACHER' : 'STUDENT'),
      book_title: l.book_title || l.title || l.book_name || '-',
      barcode: l.barcode || l.book_code || '-',
      borrow_date: (l.borrow_date || l.issue_date || l.created_at || '').slice(0, 10),
      due_date: (l.due_date || l.return_due || '').slice(0, 10),
      returned_date: (l.returned_date || '').slice(0, 10),
      status: String(l.status || '').toUpperCase().includes('RETURN') || l.returned ? 'RETURNED' : 'BORROWED'
    }));
  }

  function buildLib15ClassOpts() {
    let html = '<option value="ALL">Madarasa / Idara Zote</option>' +
      '<option value="FORM_1">Kidato cha 1 (Form 1 Yote)</option>' +
      '<option value="FORM_2">Kidato cha 2 (Form 2 Yote)</option>' +
      '<option value="FORM_3">Kidato cha 3 (Form 3 Yote)</option>' +
      '<option value="FORM_4">Kidato cha 4 (Form 4 Yote)</option>' +
      '<option value="FORM_5">Kidato cha 5 (Form 5 Yote)</option>' +
      '<option value="FORM_6">Kidato cha 6 (Form 6 Yote)</option>';
    for (let f = 1; f <= 6; f++) {
      ['A', 'B', 'C', 'D', 'E', 'F'].forEach(s => { html += '<option value="Form ' + f + s + '">Form ' + f + s + '</option>'; });
    }
    return html;
  }

  function matchLib15Class(txt, flt) {
    if (!flt || flt === 'ALL') return true;
    const u = String(txt || '').toUpperCase();
    if (flt.startsWith('FORM_')) {
      const n = flt.split('_')[1];
      return u.includes('FORM ' + n) || u.includes('FOMU YA ' + n) || u.includes('KIDATO CHA ' + n);
    }
    return u.includes(flt.toUpperCase());
  }

  window.openLibrary15ReportsModal = async function() {
    if (typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try { await SGB.pullFromCloud(true); } catch (e) {}
    }
    const old = document.getElementById('sgbLib15ReportsModal');
    if (old) old.remove();

    const books = readLibDataSafe('library_books');
    const cats = [...new Set(books.map(b => b.category || 'Nyingine'))];

    const modal = document.createElement('div');
    modal.id = 'sgbLib15ReportsModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.86);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1060px;max-height:95vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
          '<strong style="color:#0f294a;font-size:15.5px;">📊 KITOVU CHA RIPOTI 15 ZA MAKTABA (VICHUJIO VYOTE, PDF & PRINT A4)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbLib15ReportsModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:2.1fr 1.1fr 1fr 1fr;gap:8px;background:#eff6ff;padding:10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:8px;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti ya Maktaba (1 - 15):</label><select id="l15Catalog" onchange="renderLib15ReportDoc()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            LIB_REPORTS_15.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Muda (Siku / Mwezi / Robo / Muhula):</label><select id="l15Preset" onchange="applyLib15Preset();renderLib15ReportDoc();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            '<option value="ALL">Muda Wote (All Time)</option><option value="TODAY">Leo</option><option value="MONTH">Mwezi Huu</option><option value="Q1">Robo ya 1 (Jan–Mar)</option><option value="Q2">Robo ya 2 (Apr–Jun)</option><option value="Q3">Robo ya 3 (Jul–Sep)</option><option value="Q4">Robo ya 4 (Okt–Des)</option><option value="TERM1">Muhula wa I</option><option value="TERM2">Muhula wa II</option><option value="YEAR">Mwaka Mzima</option>' +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="l15Start" onchange="renderLib15ReportDoc()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="l15End" onchange="renderLib15ReportDoc()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1.4fr auto;gap:8px;background:#f8fafc;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Kundi:</label><select id="l15Role" onchange="renderLib15ReportDoc()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Wote (Wanafunzi & Walimu)</option><option value="STUDENT">Wanafunzi Pekee</option><option value="TEACHER">Walimu Pekee</option></select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Darasa / Mkondo:</label><select id="l15Class" onchange="renderLib15ReportDoc()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' + buildLib15ClassOpts() + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kategoria / Somo:</label><select id="l15Cat" onchange="renderLib15ReportDoc()" style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="ALL">Kategoria Zote</option>' + cats.map(c => '<option value="' + c + '">' + c + '</option>').join('') + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Tafuta Jina / Kitabu / Barcode:</label><input type="text" id="l15Query" oninput="renderLib15ReportDoc()" placeholder="Andika jina..." style="width:100%;padding:6.5px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<button type="button" onclick="renderLib15ReportDoc()" style="background:#1d4ed8;color:#fff;border:none;padding:8px 13px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔍 Chuja</button>' +
        '</div>' +

        '<div id="l15PreviewBox"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderLib15ReportDoc();
  };

  window.applyLib15Preset = function() {
    const p = document.getElementById('l15Preset')?.value || 'ALL';
    const now = new Date(), y = now.getFullYear(), m = String(now.getMonth() + 1).padStart(2, '0'), td = now.toISOString().slice(0, 10);
    const d1 = document.getElementById('l15Start'), d2 = document.getElementById('l15End');
    if (!d1 || !d2) return;
    const map = { TODAY: [td, td], MONTH: [`${y}-${m}-01`, `${y}-${m}-31`], Q1: [`${y}-01-01`, `${y}-03-31`], Q2: [`${y}-04-01`, `${y}-06-30`], Q3: [`${y}-07-01`, `${y}-09-30`], Q4: [`${y}-10-01`, `${y}-12-31`], TERM1: [`${y}-01-01`, `${y}-06-30`], TERM2: [`${y}-07-01`, `${y}-12-31`], YEAR: [`${y}-01-01`, `${y}-12-31`] };
    [d1.value, d2.value] = map[p] || ['', ''];
  };

  window.renderLib15ReportDoc = function() {
    const id = Number(document.getElementById('l15Catalog')?.value || 1);
    const sDate = document.getElementById('l15Start')?.value || '';
    const eDate = document.getElementById('l15End')?.value || '';
    const roleF = document.getElementById('l15Role')?.value || 'ALL';
    const clsF = document.getElementById('l15Class')?.value || 'ALL';
    const catF = document.getElementById('l15Cat')?.value || 'ALL';
    const q = (document.getElementById('l15Query')?.value || '').trim().toLowerCase();
    const meta = LIB_REPORTS_15.find(x => x.id === id) || LIB_REPORTS_15[0];
    const todayStr = new Date().toISOString().slice(0, 10);

    const books = readLibDataSafe('library_books').filter(b =>
      (catF === 'ALL' || (b.category || 'Nyingine') === catF) &&
      (!q || (b.title || '').toLowerCase().includes(q) || (b.barcode || '').toLowerCase().includes(q))
    );
    const loans = getMergedLibraryLoans().filter(l =>
      (!sDate || !l.borrow_date || l.borrow_date >= sDate) &&
      (!eDate || !l.borrow_date || l.borrow_date <= eDate) &&
      (roleF === 'ALL' || l.person_type === roleF) &&
      matchLib15Class(l.borrower_info, clsF) &&
      (!q || l.borrower_name.toLowerCase().includes(q) || l.book_title.toLowerCase().includes(q) || l.barcode.toLowerCase().includes(q))
    );
    const members = readLibDataSafe('library_members').filter(m =>
      matchLib15Class(m.class_dept, clsF) &&
      (!q || (m.full_name || '').toLowerCase().includes(q) || (m.member_id || '').toLowerCase().includes(q))
    );

    const totTitles = books.length;
    const totCopies = books.reduce((s, b) => s + Number(b.total_copies || 0), 0);
    const availCopies = books.reduce((s, b) => s + Number(b.available_copies || b.total_copies || 0), 0);
    const activeLoans = loans.filter(l => l.status !== 'RETURNED');
    const overdueLoans = activeLoans.filter(l => l.due_date && l.due_date < todayStr);

    const tbl = (heads, rows, sum) =>
      '<table style="width:100%;border-collapse:collapse;font-size:11.8px;margin-bottom:12px;"><thead><tr style="background:#f1f5f9;">' +
      heads.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + heads.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana kwa vigezo vilivyochaguliwa.</td></tr>') +
      '</tbody></table>' + (sum ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + sum + '</div>' : '');

    let bodyHtml = '';
    if (id === 1 || id === 15) {
      bodyHtml = tbl(['Na.', 'Kipengele cha Maktaba ya Shule', 'Idadi / Takwimu'], [
        '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Majina ya Vitabu (Book Titles)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totTitles + '</b></td></tr>',
        '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Jumla ya Nakala Zote Maktaba (Total Copies)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + totCopies + '</b></td></tr>',
        '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Nakala Zilizopo Rafuni (Available Shelf Stock)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + availCopies + '</b></td></tr>',
        '<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Vitabu Vilivyoazimwa na Bado Havijarejeshwa</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + activeLoans.length + '</b></td></tr>',
        '<tr><td style="border:1px solid #000;padding:6px;">5</td><td style="border:1px solid #000;padding:6px;">Vitabu Vilivyopitiliza Muda wa Kurejesha (Overdue)</td><td style="border:1px solid #000;padding:6px;text-align:right;color:#dc2626;"><b>' + overdueLoans.length + '</b></td></tr>',
        '<tr><td style="border:1px solid #000;padding:6px;">6</td><td style="border:1px solid #000;padding:6px;">Wanachama wa Maktaba Waliosajiliwa</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>' + members.length + '</b></td></tr>'
      ], 'TAARIFA IMEKAGULIWA NA KUTHIBITISHWA NA OFISI YA MAKTABA');
    } else if (id === 2 || id === 11 || id === 12) {
      const sub = id === 11 ? books.filter(b => Number(b.available_copies || 0) > 0) : (id === 12 ? books.filter(b => Number(b.available_copies || 0) === 0) : books);
      bodyHtml = tbl(['Na.', 'Barcode', 'Jina la Kitabu', 'Kategoria', 'Rafu', 'Jumla', 'Zilizopo'],
        sub.map((b, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (b.barcode || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (b.title || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (b.category || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (b.shelf || '-') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (b.total_copies || 0) + '</td><td style="border:1px solid #000;padding:5px;text-align:center;"><b>' + (b.available_copies || 0) + '</b></td></tr>'),
        'JUMLA YA VITABU KWENYE ORODHA HII: ' + sub.length);
    } else if (id === 9) {
      const map = {};
      loans.forEach(l => { const k = l.borrower_info || '-'; map[k] = (map[k] || 0) + 1; });
      bodyHtml = tbl(['Na.', 'Kidato / Mkondo / Idara', 'Jumla ya Vitabu Vilivyoazimwa'],
        Object.entries(map).map(([k, v], i) => '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + v + '</b></td></tr>'),
        'JUMLA YA UAZIMAJI MADARASA YOTE: ' + loans.length);
    } else if (id === 10) {
      const cats = [...new Set(books.map(b => b.category || 'Nyingine'))];
      bodyHtml = tbl(['Na.', 'Kategoria / Somo', 'Majina ya Vitabu', 'Jumla ya Nakala', 'Nakala Zilizopo'],
        cats.map((c, i) => {
          const sub = books.filter(b => (b.category || 'Nyingine') === c);
          return '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + c + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;">' + sub.length + '</td><td style="border:1px solid #000;padding:6px;text-align:center;">' + sub.reduce((s, x) => s + Number(x.total_copies || 0), 0) + '</td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + sub.reduce((s, x) => s + Number(x.available_copies || 0), 0) + '</b></td></tr>';
        }), 'JUMLA KUU YA NAKALA MAKTABA: ' + totCopies);
    } else if (id === 13) {
      const map = {};
      loans.forEach(l => { map[l.book_title] = (map[l.book_title] || 0) + 1; });
      const ranked = Object.entries(map).sort((a, b) => b[1] - a[1]);
      bodyHtml = tbl(['Nafasi', 'Jina la Kitabu', 'Idadi ya Mara Kilichoazimwa'],
        ranked.map(([k, v], i) => '<tr><td style="border:1px solid #000;padding:6px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + v + '</b></td></tr>'),
        'JUMLA YA VITABU VILIVYOTUMIKA: ' + ranked.length);
    } else if (id === 14) {
      bodyHtml = tbl(['Na.', 'ID Maktaba / PREM', 'Jina Kamili', 'Nafasi', 'Darasa / Idara'],
        members.map((m, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (m.member_id || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (m.full_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (m.role || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (m.class_dept || '-') + '</td></tr>'),
        'JUMLA YA WANACHAMA WALIOSAJILIWA MAKTABA: ' + members.length);
    } else {
      let sub = loans;
      if (id === 4) sub = activeLoans;
      else if (id === 5) sub = overdueLoans;
      else if (id === 6) sub = loans.filter(l => l.status === 'RETURNED');
      else if (id === 7) sub = loans.filter(l => l.person_type === 'TEACHER');
      else if (id === 8) sub = loans.filter(l => l.person_type === 'STUDENT');
      bodyHtml = tbl(['Na.', 'Mwanafunzi / Mwalimu', 'Kidato / Nafasi', 'Kitabu & Barcode', 'Tarehe Azima', 'Mwisho Kurejesha', 'Hali'],
        sub.map((l, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + l.borrower_name + '</b></td><td style="border:1px solid #000;padding:5px;">' + l.borrower_info + '</td><td style="border:1px solid #000;padding:5px;">' + l.book_title + ' [' + l.barcode + ']</td><td style="border:1px solid #000;padding:5px;">' + (l.borrow_date || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (l.due_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (l.status === 'RETURNED' ? 'Amerejesha' : 'Hajarejesha') + '</b></td></tr>'),
        'JUMLA YA KUMBUKUMBU KWENYE RIPOTI HII: ' + sub.length);
    }

    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const repName = (currUser.full_name || currUser.name || 'MKUTUBI WA SHULE').toUpperCase();
    const todayDisplay = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodLabel = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Muda Wote (All Time)';

    const box = document.getElementById('l15PreviewBox');
    if (!box) return;
    box.innerHTML =
      '<div id="l15PrintableDoc" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:10px auto;">' +
        '<div class="no-print-l15" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA MAKTABA (A4 PDF):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" onclick="downloadLib15DirectPdf(\'' + meta.title.replace(/'/g, '') + '\')" style="background:#1d4ed8;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Pakua Faili la PDF (Download PDF)</button>' +
            '<button type="button" onclick="printLib15CleanA4(\'' + meta.title.replace(/'/g, '').toUpperCase() + '\')" style="background:#059669;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Chapisha Ripoti (Print A4)</button>' +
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
            '<div style="margin-top:14px;line-height:1.55;font-size:12.5px;">Sahihi ya Mkutubi: _____________________<br><b>' + repName + '</b><br><i>Mkutubi wa Shule (School Librarian)</i><br><b>K.n.y. MKUU WA SHULE</b><br>Tarehe: <b>' + todayDisplay + '</b></div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.downloadLib15DirectPdf = function(titleStr) {
    const docEl = document.getElementById('l15PrintableDoc');
    if (!docEl) return;
    const clone = docEl.cloneNode(true);
    clone.querySelectorAll('.no-print-l15').forEach(el => el.remove());
    clone.style.border = 'none'; clone.style.margin = '0';
    const fileName = 'Ripoti_Maktaba_' + String(titleStr || 'Sangabuye').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35) + '.pdf';
    const runExport = () => html2pdf().set({ margin: 10, filename: fileName, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(clone).save();
    if (typeof html2pdf !== 'undefined') runExport();
    else {
      const s = document.createElement('script');
      s.src = 'https://cloudflare.com';
      s.onload = runExport;
      s.onerror = () => printLib15CleanA4(titleStr);
      document.head.appendChild(s);
    }
  };

  window.printLib15CleanA4 = function(docTitle) {
    const docEl = document.getElementById('l15PrintableDoc');
    if (!docEl) return;
    const clone = docEl.cloneNode(true);
    clone.querySelectorAll('.no-print-l15').forEach(el => el.remove());
    const pWin = window.open('', '_blank', 'width=940,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>' + docTitle + '</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#l15PrintableDoc{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close(); pWin.focus(); setTimeout(() => pWin.print(), 400);
  };

  let tmrTries = 0;
  const lib15MenuTmr = setInterval(function() {
    tmrTries++;
    if (document.getElementById('sgbLib15ReportsBtn')) { clearInterval(lib15MenuTmr); return; }
    const sampleBtn = document.querySelector('.menu-btn, .sidebar button, aside button, nav button');
    if (sampleBtn && sampleBtn.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'sgbLib15ReportsBtn';
      btn.type = 'button';
      btn.className = sampleBtn.className || '';
      btn.innerHTML = '📊 Ripoti 15 za Maktaba (PDF)';
      btn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#1e3a8a,#0284c7);color:#fff;border:1px solid #bae6fd;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      btn.onclick = openLibrary15ReportsModal;
      sampleBtn.parentElement.prepend(btn);
      clearInterval(lib15MenuTmr);
    } else if (tmrTries >= 12) clearInterval(lib15MenuTmr);
  }, 350);
})();
