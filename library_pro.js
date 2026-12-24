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


// 5. RIPOTI 15 ZA MAKTABA (REAL-TIME SYNC, JINSIA M/F, JINA HALISI LA KITABU + KATEGORIA & MULTI-PAGE PDF)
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
    { id: 10, title: '10. Uchambuzi wa Vitabu Vilivyopo Kwa Kila Somo (Available Books by Subject)' },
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
    if (!arr.length) {
      try {
        const raw = JSON.parse(localStorage.getItem('sgb_' + tbl) || '[]');
        if (Array.isArray(raw)) arr = arr.concat(raw);
      } catch (e) {}
    }
    const seen = new Set();
    return arr.filter(item => {
      if (!item) return false;
      const k = item.id ? String(item.id) : JSON.stringify(item);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function normGenderVal(g) {
    const u = String(g || '').trim().toUpperCase();
    if (!u || u === '-') return '-';
    if (u.startsWith('F') || u.includes('KIKE') || u.includes('MSICHANA') || u.includes('GIRL') || u.includes('WOMAN')) return 'F';
    if (u.startsWith('M') || u.includes('KIUME') || u.includes('MVULANA') || u.includes('BOY') || u.includes('MAN')) return 'M';
    return '-';
  }

  function buildStudentLookupMap() {
    const byName = new Map();
    const byId = new Map();
    const ingest = (s) => {
      if (!s) return;
      const nm = String(s.full_name || s.name || '').trim();
      const id = String(s.prem_no || s.member_id || s.reg_no || s.username || '').trim();
      const g = normGenderVal(s.gender || s.sex || s.jinsia);
      const cls = String(s.class_name || s.class_dept || s.form || s.department || '-').trim();
      const role = String(s.role || '').trim();
      const obj = { class_name: cls, gender: g, role: role };
      if (nm) {
        const old = byName.get(nm.toLowerCase()) || {};
        byName.set(nm.toLowerCase(), {
          class_name: cls !== '-' ? cls : (old.class_name || '-'),
          gender: g !== '-' ? g : (old.gender || '-'),
          role: role || old.role || 'Mwanafunzi'
        });
      }
      if (id && id !== '-') byId.set(id.toLowerCase(), obj);
    };

    readLibDataSafe('academic_students').forEach(ingest);
    readLibDataSafe('students').forEach(ingest);
    readLibDataSafe('users_profile').forEach(ingest);
    readLibDataSafe('library_members').forEach(ingest);
    return { byName, byId };
  }

  function inferSubjectFromText(bookTitle, savedSubj) {
    const combined = (String(bookTitle || '') + ' ' + String(savedSubj || '')).toLowerCase();
    const dict = [
      ['Fizikia / Physics', ['phys', 'fizikia', 'physics']],
      ['Biolojia / Biology', ['bio', 'biolojia', 'biology']],
      ['Kemia / Chemistry', ['chem', 'kemia', 'chemistry']],
      ['Hisabati / Mathematics', ['math', 'hisabati', 'hesabu', 'bam']],
      ['Kiswahili', ['kisw', 'kiswahili', 'fasihi']],
      ['Kiingereza / English', ['eng', 'english', 'literature']],
      ['Jiografia / Geography', ['geo', 'jiografia', 'geography']],
      ['Historia / History', ['hist', 'historia', 'history', 'maadili']],
      ['Uraia / Civics', ['civ', 'uraia', 'civics', 'general studies', 'gs']],
      ['Biashara / Commerce', ['comm', 'book keeping', 'economics', 'uchumi', 'biashara']],
      ['Kilimo / Agriculture', ['agri', 'kilimo', 'agriculture']],
      ['Tehama / Computer', ['comp', 'ics', 'tehama', 'computer']]
    ];
    for (const [label, keys] of dict) {
      if (keys.some(k => combined.includes(k))) return label;
    }
    return (savedSubj && savedSubj !== '-') ? savedSubj : 'Somo Lingine';
  }

  function formatFullBookDisplay(title, category) {
    const t = String(title || '-').trim();
    const c = String(category || '').trim();
    if (!c || c === '-' || t.toLowerCase().includes('(' + c.toLowerCase() + ')')) return t;
    return t + ' (' + c + ')';
  }

  function getEnrichedLibraryBooks() {
    return readLibDataSafe('library_books').map(b => {
      const rawTitle = String(b.title || b.book_title || b.name || '-').trim();
      const rawCat = String(b.category || b.subject || 'Sayansi / Taaluma').trim();
      const tot = Number(b.total_copies ?? b.copies ?? b.qty ?? 0);
      const avail = Number(b.available_copies ?? b.available ?? tot);
      return {
        ...b,
        raw_title: rawTitle,
        raw_cat: rawCat,
        full_book_name: formatFullBookDisplay(rawTitle, rawCat),
        inferred_subj: inferSubjectFromText(rawTitle, rawCat),
        total_copies: tot,
        available_copies: avail
      };
    });
  }

  function isRecordReturned(l) {
    if (!l) return false;
    if (l.returned === true || l.is_returned === true || l.returned === 1 || l.returned === '1') return true;
    const retDate = String(l.returned_date || l.return_date || l.actual_return_date || '').trim();
    if (retDate && retDate !== '-' && retDate !== 'null' && retDate !== 'undefined') return true;
    const st = String(l.status || l.loan_status || l.state || l.hali || '').trim().toLowerCase();
    return (
      st.includes('return') ||
      st.includes('rejesha') ||
      st.includes('rejeshwa') ||
      st.includes('rudish') ||
      st.includes('closed') ||
      st.includes('complete') ||
      st.includes('done')
    );
  }

  function getEnrichedLibraryLoans() {
    const { byName, byId } = buildStudentLookupMap();
    const books = getEnrichedLibraryBooks();
    const bkMap = new Map();
    books.forEach(b => {
      bkMap.set(b.raw_title.toLowerCase(), b);
      if (b.barcode) bkMap.set(String(b.barcode).toLowerCase(), b);
    });

    const liveTables = ['library_loans', 'library_issues', 'book_loans', 'library_transactions'];
    const mergedMap = new Map();
    liveTables.forEach(tbl => {
      const rows = readLibDataSafe(tbl);
      rows.forEach((r, idx) => {
        if (!r) return;
        const key = r.id ? (tbl + '_' + r.id) : (tbl + '_' + idx + '_' + JSON.stringify(r));
        mergedMap.set(key, r);
      });
    });

    return Array.from(mergedMap.values()).map(l => {
      const name = String(l.borrower_name || l.member_name || l.student_name || l.full_name || '-').trim();
      const memId = String(l.member_id || l.prem_no || '').trim();
      const prof = byName.get(name.toLowerCase()) || byId.get(memId.toLowerCase()) || {};

      const rawInfo = String(l.borrower_info || l.class_dept || l.class_name || l.role || prof.class_name || '-').trim();
      const isTeacher = l.person_type === 'TEACHER' || rawInfo.toLowerCase().includes('mwalimu') || rawInfo.toLowerCase().includes('teacher') || String(prof.role || '').toLowerCase().includes('mwalimu');
      const roleLabel = isTeacher ? 'Mwalimu' : 'Mwanafunzi';
      const classLabel = (prof.class_name && prof.class_name !== '-') ? prof.class_name : rawInfo;
      const gender = normGenderVal(l.gender || l.sex || prof.gender);

      const rawBkTitle = String(l.book_title || l.title || l.book_name || '-').trim();
      const bCode = String(l.barcode || l.book_code || '-').trim();
      const bkObj = bkMap.get(rawBkTitle.toLowerCase()) || bkMap.get(bCode.toLowerCase()) || {};
      const catLabel = l.category || l.subject || bkObj.raw_cat || '';
      const fullBookName = bkObj.full_book_name || formatFullBookDisplay(rawBkTitle, catLabel);
      const subject = bkObj.inferred_subj || inferSubjectFromText(rawBkTitle, catLabel);
      const retFlag = isRecordReturned(l);

      return {
        borrower_name: name,
        gender: gender,
        person_type: isTeacher ? 'TEACHER' : 'STUDENT',
        role_label: roleLabel,
        class_dept: classLabel,
        full_book_name: fullBookName,
        barcode: bCode,
        subject: subject,
        borrow_date: String(l.borrow_date || l.issue_date || l.created_at || '').slice(0, 10),
        due_date: String(l.due_date || l.return_due || '').slice(0, 10),
        returned_date: String(l.returned_date || l.return_date || '').slice(0, 10),
        status: retFlag ? 'RETURNED' : 'BORROWED'
      };
    });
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

    const books = getEnrichedLibraryBooks();
    const loans = getEnrichedLibraryLoans();
    const subjectsSet = new Set([
      'Fizikia / Physics', 'Biolojia / Biology', 'Kemia / Chemistry', 'Hisabati / Mathematics',
      'Kiswahili', 'Kiingereza / English', 'Jiografia / Geography', 'Historia / History', 'Uraia / Civics',
      ...books.map(b => b.inferred_subj),
      ...loans.map(l => l.subject)
    ]);

    const modal = document.createElement('div');
    modal.id = 'sgbLib15ReportsModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.88);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1080px;max-height:95vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);border-top:6px solid #065f46;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #065f46;padding-bottom:8px;margin-bottom:12px;flex-wrap:wrap;gap:8px;">' +
          '<strong style="color:#064e3b;font-size:15.5px;">📊 RIPOTI 15 ZA MAKTABA (CHUJA KWA SOMO, DARASA, KUNDI & JINSIA — PDF & PRINT)</strong>' +
          '<div style="display:flex;gap:6px;">' +
            '<button type="button" onclick="renderLib15ReportDoc(true)" style="background:#0f294a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Sasisha Data Sasa</button>' +
            '<button type="button" onclick="document.getElementById(\'sgbLib15ReportsModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 11px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
          '</div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:2.1fr 1.1fr 1fr 1fr;gap:8px;background:#ecfdf5;padding:10px;border:1px solid #6ee7b7;border-radius:8px;margin-bottom:8px;">' +
          '<div><label style="font-size:11px;font-weight:bold;color:#064e3b;">Chagua Ripoti ya Maktaba (1 - 15):</label><select id="l15Catalog" onchange="renderLib15ReportDoc(true)" style="width:100%;padding:7px;border:1px solid #6ee7b7;border-radius:5px;font-size:12px;font-weight:bold;">' +
            LIB_REPORTS_15.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#064e3b;">Muda (Siku / Mwezi / Robo / Muhula):</label><select id="l15Preset" onchange="applyLib15Preset();renderLib15ReportDoc(false);" style="width:100%;padding:7px;border:1px solid #6ee7b7;border-radius:5px;font-size:12px;">' +
            '<option value="ALL">Muda Wote (All Time)</option><option value="TODAY">Leo</option><option value="MONTH">Mwezi Huu</option><option value="Q1">Robo ya 1 (Jan–Mar)</option><option value="Q2">Robo ya 2 (Apr–Jun)</option><option value="Q3">Robo ya 3 (Jul–Sep)</option><option value="Q4">Robo ya 4 (Okt–Des)</option><option value="TERM1">Muhula wa I</option><option value="TERM2">Muhula wa II</option><option value="YEAR">Mwaka Mzima</option>' +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#064e3b;">Kuanzia Tarehe:</label><input type="date" id="l15Start" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #6ee7b7;border-radius:5px;font-size:12px;"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#064e3b;">Hadi Tarehe:</label><input type="date" id="l15End" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #6ee7b7;border-radius:5px;font-size:12px;"></div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1.1fr 1fr 0.9fr 0.8fr 1.3fr auto;gap:7px;background:#eff6ff;padding:9px 10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;color:#1e3a8a;">Somo (Mf. Fizikia / Biolojia):</label><select id="l15Subj" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #93c5fd;border-radius:5px;font-size:12px;"><option value="ALL">Masomo Yote</option>' + Array.from(subjectsSet).map(s => '<option value="' + s + '">' + s + '</option>').join('') + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#1e3a8a;">Darasa / Mkondo:</label><select id="l15Class" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #93c5fd;border-radius:5px;font-size:12px;">' + buildLib15ClassOpts() + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#1e3a8a;">Kundi:</label><select id="l15Role" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #93c5fd;border-radius:5px;font-size:12px;"><option value="ALL">Wote (Walimu & Wanafunzi)</option><option value="STUDENT">Wanafunzi Pekee</option><option value="TEACHER">Walimu Pekee</option></select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#1e3a8a;">Jinsia:</label><select id="l15Gender" onchange="renderLib15ReportDoc(false)" style="width:100%;padding:6.5px;border:1px solid #93c5fd;border-radius:5px;font-size:12px;"><option value="ALL">Zote (M & F)</option><option value="M">Wavulana / Wanaume (M)</option><option value="F">Wasichana / Wanawake (F)</option></select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;color:#1e3a8a;">Tafuta Jina / Kitabu:</label><input type="text" id="l15Query" oninput="renderLib15ReportDoc(false)" placeholder="Andika jina..." style="width:100%;padding:6.5px;border:1px solid #93c5fd;border-radius:5px;font-size:12px;"></div>' +
          '<button type="button" onclick="renderLib15ReportDoc(true)" style="background:#1d4ed8;color:#fff;border:none;padding:8px 12px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔍 Chuja</button>' +
        '</div>' +

        '<div id="l15PreviewBox"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderLib15ReportDoc(false);
  };

  window.applyLib15Preset = function() {
    const p = document.getElementById('l15Preset')?.value || 'ALL';
    const now = new Date(), y = now.getFullYear(), m = String(now.getMonth() + 1).padStart(2, '0'), td = now.toISOString().slice(0, 10);
    const d1 = document.getElementById('l15Start'), d2 = document.getElementById('l15End');
    if (!d1 || !d2) return;
    const map = { TODAY: [td, td], MONTH: [`${y}-${m}-01`, `${y}-${m}-31`], Q1: [`${y}-01-01`, `${y}-03-31`], Q2: [`${y}-04-01`, `${y}-06-30`], Q3: [`${y}-07-01`, `${y}-09-30`], Q4: [`${y}-10-01`, `${y}-12-31`], TERM1: [`${y}-01-01`, `${y}-06-30`], TERM2: [`${y}-07-01`, `${y}-12-31`], YEAR: [`${y}-01-01`, `${y}-12-31`] };
    [d1.value, d2.value] = map[p] || ['', ''];
  };

  window.renderLib15ReportDoc = async function(pullLive = false) {
    if (pullLive && typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try { await SGB.pullFromCloud(true); } catch (e) {}
    }

    const id = Number(document.getElementById('l15Catalog')?.value || 1);
    const sDate = document.getElementById('l15Start')?.value || '';
    const eDate = document.getElementById('l15End')?.value || '';
    const subjF = document.getElementById('l15Subj')?.value || 'ALL';
    const clsF = document.getElementById('l15Class')?.value || 'ALL';
    const roleF = document.getElementById('l15Role')?.value || 'ALL';
    const genF = document.getElementById('l15Gender')?.value || 'ALL';
    const q = (document.getElementById('l15Query')?.value || '').trim().toLowerCase();
    const meta = LIB_REPORTS_15.find(x => x.id === id) || LIB_REPORTS_15[0];
    const todayStr = new Date().toISOString().slice(0, 10);

    const books = getEnrichedLibraryBooks().filter(b =>
      (subjF === 'ALL' || b.inferred_subj === subjF) &&
      (!q || b.full_book_name.toLowerCase().includes(q) || (b.barcode || '').toLowerCase().includes(q))
    );

    const loans = getEnrichedLibraryLoans().filter(l =>
      (!sDate || !l.borrow_date || l.borrow_date >= sDate) &&
      (!eDate || !l.borrow_date || l.borrow_date <= eDate) &&
      (subjF === 'ALL' || l.subject === subjF) &&
      (roleF === 'ALL' || l.person_type === roleF) &&
      (genF === 'ALL' || l.gender === genF) &&
      matchLib15Class(l.class_dept, clsF) &&
      (!q || l.borrower_name.toLowerCase().includes(q) || l.full_book_name.toLowerCase().includes(q) || l.barcode.toLowerCase().includes(q))
    );

    const { byName } = buildStudentLookupMap();
    const members = readLibDataSafe('library_members').map(m => {
      const prof = byName.get(String(m.full_name || '').trim().toLowerCase()) || {};
      const g = normGenderVal(m.gender || m.sex || prof.gender);
      return { ...m, gender: g };
    }).filter(m =>
      matchLib15Class(m.class_dept, clsF) &&
      (genF === 'ALL' || m.gender === genF) &&
      (roleF === 'ALL' || (roleF === 'TEACHER' ? String(m.role || '').toLowerCase().includes('mwalimu') : !String(m.role || '').toLowerCase().includes('mwalimu'))) &&
      (!q || (m.full_name || '').toLowerCase().includes(q) || (m.member_id || '').toLowerCase().includes(q))
    );

    const totTitles = books.length;
    const totCopies = books.reduce((s, b) => s + b.total_copies, 0);
    const availCopies = books.reduce((s, b) => s + b.available_copies, 0);
    const activeLoans = loans.filter(l => l.status !== 'RETURNED');
    const overdueLoans = activeLoans.filter(l => l.due_date && l.due_date < todayStr);
    const returnedLoans = loans.filter(l => l.status === 'RETURNED');

    const kpiStrip =
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">' +
        '<div style="background:#ecfdf5;border:1.5px solid #059669;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:10.5px;color:#065f46;font-weight:bold;">JUMLA YA NAKALA</div><div style="font-size:16px;font-weight:bold;color:#064e3b;">' + totCopies + '</div></div>' +
        '<div style="background:#eff6ff;border:1.5px solid #1d4ed8;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:10.5px;color:#1e3a8a;font-weight:bold;">ZILIZOPO RAFUNI</div><div style="font-size:16px;font-weight:bold;color:#1d4ed8;">' + availCopies + '</div></div>' +
        '<div style="background:#fffbeb;border:1.5px solid #d97706;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:10.5px;color:#92400e;font-weight:bold;">ZIMEAZIMWA (ACTIVE)</div><div style="font-size:16px;font-weight:bold;color:#b45309;">' + activeLoans.length + '</div></div>' +
        '<div style="background:#fef2f2;border:1.5px solid #dc2626;border-radius:6px;padding:8px;text-align:center;"><div style="font-size:10.5px;color:#991b1b;font-weight:bold;">ZIMECHELEWA (OVERDUE)</div><div style="font-size:16px;font-weight:bold;color:#dc2626;">' + overdueLoans.length + '</div></div>' +
      '</div>';

    const tbl = (heads, rows, sum) =>
      '<table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;"><thead><tr style="background:#064e3b;color:#fff;">' +
      heads.map(h => '<th style="border:1px solid #064e3b;padding:6px;">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + heads.length + '" style="border:1px solid #cbd5e1;padding:12px;text-align:center;color:#64748b;">Hakuna rekodi zilizopatikana kwa vigezo vilivyochaguliwa.</td></tr>') +
      '</tbody></table>' + (sum ? '<div style="background:#ecfdf5;border-left:4px solid #059669;border-top:1px solid #6ee7b7;border-right:1px solid #6ee7b7;border-bottom:1px solid #6ee7b7;padding:8px;font-size:12px;font-weight:bold;color:#064e3b;margin-bottom:12px;">' + sum + '</div>' : '');

    let bodyHtml = '';
    if (id === 1 || id === 15) {
      bodyHtml = kpiStrip + tbl(['Na.', 'Kipengele cha Maktaba ya Shule', 'Idadi / Takwimu'], [
        '<tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:6px;">1</td><td style="border:1px solid #cbd5e1;padding:6px;">Jumla ya Majina ya Vitabu (Book Titles)</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;"><b>' + totTitles + '</b></td></tr>',
        '<tr><td style="border:1px solid #cbd5e1;padding:6px;">2</td><td style="border:1px solid #cbd5e1;padding:6px;">Jumla ya Nakala Zote Maktaba (Total Copies)</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;"><b>' + totCopies + '</b></td></tr>',
        '<tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:6px;">3</td><td style="border:1px solid #cbd5e1;padding:6px;">Nakala Zilizopo Rafuni (Available Shelf Stock)</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;color:#059669;"><b>' + availCopies + '</b></td></tr>',
        '<tr><td style="border:1px solid #cbd5e1;padding:6px;">4</td><td style="border:1px solid #cbd5e1;padding:6px;">Vitabu Vilivyoazimwa na Bado Havijarejeshwa</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;color:#d97706;"><b>' + activeLoans.length + '</b></td></tr>',
        '<tr style="background:#f8fafc;"><td style="border:1px solid #cbd5e1;padding:6px;">5</td><td style="border:1px solid #cbd5e1;padding:6px;">Vitabu Vilivyorejeshwa Salama Maktaba</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;color:#1d4ed8;"><b>' + returnedLoans.length + '</b></td></tr>',
        '<tr><td style="border:1px solid #cbd5e1;padding:6px;">6</td><td style="border:1px solid #cbd5e1;padding:6px;">Vitabu Vilivyopitiliza Muda wa Kurejesha (Overdue)</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:right;color:#dc2626;"><b>' + overdueLoans.length + '</b></td></tr>'
      ], 'TAARIFA IMEKAGULIWA NA KUTHIBITISHWA NA OFISI YA MAKTABA');
    } else if (id === 2 || id === 11 || id === 12) {
      const sub = id === 11 ? books.filter(b => b.available_copies > 0) : (id === 12 ? books.filter(b => b.available_copies === 0) : books);
      bodyHtml = tbl(['Na.', 'Barcode', 'Jina Kamili la Kitabu (Kategoria)', 'Somo', 'Rafu', 'Jumla', 'Zilizopo'],
        sub.map((b, i) => '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '"><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (b.barcode || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + b.full_book_name + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;">' + b.inferred_subj + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (b.shelf || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + b.total_copies + '</td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;color:#059669;"><b>' + b.available_copies + '</b></td></tr>'),
        'JUMLA YA VITABU KWENYE ORODHA HII: ' + sub.length + ' | JUMLA YA NAKALA ZILIZOPO RAFUNI: ' + sub.reduce((s, x) => s + x.available_copies, 0));
    } else if (id === 9) {
      const map = {};
      loans.forEach(l => { const k = l.class_dept || '-'; map[k] = (map[k] || 0) + 1; });
      bodyHtml = tbl(['Na.', 'Kidato / Mkondo / Idara', 'Jumla ya Vitabu Vilivyoazimwa'],
        Object.entries(map).map(([k, v], i) => '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '"><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;"><b>' + v + '</b></td></tr>'),
        'JUMLA YA UAZIMAJI MADARASA YOTE: ' + loans.length);
    } else if (id === 10) {
      const map = {};
      books.forEach(b => {
        const s = b.inferred_subj;
        if (!map[s]) map[s] = { titles: 0, tot: 0, avail: 0, bookNames: [] };
        map[s].titles++;
        map[s].tot += b.total_copies;
        map[s].avail += b.available_copies;
        map[s].bookNames.push(b.full_book_name + ' [' + b.available_copies + '/' + b.total_copies + ']');
      });
      bodyHtml = tbl(['Na.', 'Somo', 'Vitabu Vilivyopo & Idadi (Zilizopo/Jumla)', 'Jumla Nakala', 'Zilizopo Rafuni'],
        Object.entries(map).map(([k, v], i) => '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '"><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #cbd5e1;padding:6px;font-size:11px;">' + v.bookNames.join('<br>') + '</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">' + v.tot + '</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;color:#059669;"><b>' + v.avail + '</b></td></tr>'),
        'JUMLA KUU YA NAKALA ZILIZOPO RAFUNI (MASOMO YOTE): ' + availCopies + ' kati ya ' + totCopies);
    } else if (id === 13) {
      const map = {};
      loans.forEach(l => { map[l.full_book_name] = (map[l.full_book_name] || 0) + 1; });
      const ranked = Object.entries(map).sort((a, b) => b[1] - a[1]);
      bodyHtml = tbl(['Nafasi', 'Jina Kamili la Kitabu (Kategoria)', 'Idadi ya Mara Kilichoazimwa'],
        ranked.map(([k, v], i) => '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '"><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;"><b>' + v + '</b></td></tr>'),
        'JUMLA YA VITABU VILIVYOTUMIKA: ' + ranked.length);
    } else if (id === 14) {
      bodyHtml = tbl(['Na.', 'ID Maktaba / PREM', 'Jina Kamili', 'Jinsia', 'Nafasi', 'Darasa / Idara'],
        members.map((m, i) => '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '"><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (m.member_id || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;"><b>' + (m.full_name || '-') + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><b>' + m.gender + '</b></td><td style="border:1px solid #cbd5e1;padding:5px;">' + (m.role || '-') + '</td><td style="border:1px solid #cbd5e1;padding:5px;">' + (m.class_dept || '-') + '</td></tr>'),
        'JUMLA YA WANACHAMA WALIOSAJILIWA MAKTABA: ' + members.length);
    } else {
      let sub = loans;
      if (id === 4) sub = activeLoans;
      else if (id === 5) sub = overdueLoans;
      else if (id === 6) sub = returnedLoans;
      else if (id === 7) sub = loans.filter(l => l.person_type === 'TEACHER');
      else if (id === 8) sub = loans.filter(l => l.person_type === 'STUDENT');

      bodyHtml = tbl(['Na.', 'Jina Kamili', 'Jinsia', 'Nafasi & Kidato', 'Jina Kamili la Kitabu (Kategoria)', 'Tarehe Azima', 'Mwisho / Rejesha', 'Hali'],
        sub.map((l, i) => {
          const statusHtml = l.status === 'RETURNED'
            ? '<span style="color:#059669;font-weight:bold;">✅ Amerejesha' + (l.returned_date ? ' (' + l.returned_date + ')' : '') + '</span>'
            : (l.due_date && l.due_date < todayStr
                ? '<span style="color:#dc2626;font-weight:bold;">⚠️ Amechelewa (' + l.due_date + ')</span>'
                : '<span style="color:#d97706;font-weight:bold;">⏳ Ameazima</span>');
          return '<tr style="' + (i % 2 ? 'background:#f8fafc;' : '') + '">' +
            '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;">' + (i + 1) + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + l.borrower_name + '</b></td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><b>' + l.gender + '</b></td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + l.role_label + '</b> — ' + l.class_dept + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;"><b>' + l.full_book_name + '</b><br><small style="color:#1e3a8a;">Somo: ' + l.subject + '</small></td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;">' + (l.borrow_date || '-') + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;">' + (l.status === 'RETURNED' ? (l.returned_date || l.due_date || '-') : (l.due_date || '-')) + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:5px;">' + statusHtml + '</td>' +
          '</tr>';
        }),
        'JUMLA YA REKODI KWENYE TAARIFA HII: ' + sub.length);
    }

    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const repName = (currUser.full_name || currUser.name || 'MKUTUBI WA SHULE').toUpperCase();
    const todayDisplay = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodLabel = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Muda Wote (All Time)';

    const box = document.getElementById('l15PreviewBox');
    if (!box) return;
    box.innerHTML =
      '<div id="l15PrintableDoc" style="background:#fff;border:2px solid #064e3b;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:10px auto;">' +
        '<div class="no-print-l15" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#ecfdf5;border:1px solid #6ee7b7;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#064e3b;font-size:12.5px;">📄 HAKIKI RIPOTI YA MAKTABA (A4 PDF):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="l15StampToggleBtn" onclick="toggleLib15HmStamp()" style="background:#475569;color:#fff;border:none;padding:7px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🚫 Ondoa Muhuri wa Mkuu wa Shule</button>' +
            '<button type="button" id="l15PdfDlBtn" onclick="downloadLib15DirectPdf(\'' + meta.title.replace(/'/g, '') + '\')" style="background:#1d4ed8;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Pakua Faili la PDF (Download PDF)</button>' +
            '<button type="button" onclick="printLib15CleanA4(\'' + meta.title.replace(/'/g, '').toUpperCase() + '\')" style="background:#059669;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Chapisha Ripoti (Print A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:3px double #064e3b;padding-bottom:10px;margin-bottom:14px;">' +
          '<div style="font-weight:bold;font-size:13px;color:#0f294a;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;color:#0f294a;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;color:#334155;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="display:inline-block;background:#064e3b;color:#fff;font-weight:bold;font-size:13.5px;padding:5px 16px;border-radius:4px;margin-top:8px;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:11.5px;margin-top:5px;color:#1e293b;"><b>Muda:</b> ' + periodLabel + ' &nbsp;|&nbsp; <b>Somo:</b> ' + subjF + ' &nbsp;|&nbsp; <b>Darasa:</b> ' + clsF + ' &nbsp;|&nbsp; <b>Jinsia:</b> ' + genF + ' &nbsp;|&nbsp; <b>Tarehe:</b> ' + todayDisplay + '</div>' +
        '</div>' +

        bodyHtml +

        '<div style="display:flex;justify-content:flex-end;margin-top:24px;padding-top:10px;page-break-inside:avoid;">' +
          '<div style="text-align:center;min-width:270px;">' +
            '<div id="l15HmStampSlot" style="display:block;margin-bottom:6px;">' +
              '<img src="hm_stamp.png" alt="Muhuri wa Mkuu wa Shule" style="max-height:76px;display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
              '<div style="display:none;border:2.5px solid #3730a3;padding:4px 14px;color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:11.5px;line-height:1.25;letter-spacing:0.6px;transform:rotate(-1deg);">HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.</div>' +
            '</div>' +
            '<div style="margin-top:14px;line-height:1.55;font-size:12.5px;">Sahihi ya Mkutubi: _____________________<br><b>' + repName + '</b><br><i>Mkutubi wa Shule (School Librarian)</i><br><b>K.n.y. MKUU WA SHULE</b><br>Tarehe: <b>' + todayDisplay + '</b></div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.toggleLib15HmStamp = function() {
    const slot = document.getElementById('l15HmStampSlot');
    const btn = document.getElementById('l15StampToggleBtn');
    if (!slot || !btn) return;
    const hide = slot.style.display !== 'none';
    slot.style.display = hide ? 'none' : 'block';
    btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Mkuu wa Shule' : '🚫 Ondoa Muhuri wa Mkuu wa Shule';
    btn.style.background = hide ? '#1d4ed8' : '#475569';
  };

  window.downloadLib15DirectPdf = function(titleStr) {
    const docEl = document.getElementById('l15PrintableDoc');
    const dlBtn = document.getElementById('l15PdfDlBtn');
    if (!docEl) return;
    if (dlBtn) dlBtn.innerText = '⏳ Inatengeneza PDF ya Kurasa Zote...';

    const clone = docEl.cloneNode(true);
    clone.querySelectorAll('.no-print-l15').forEach(el => el.remove());
    clone.style.border = 'none';
    clone.style.margin = '0';
    clone.style.padding = '12px';
    clone.style.width = '760px';
    clone.style.maxWidth = '760px';
    clone.style.background = '#ffffff';
    clone.style.boxSizing = 'border-box';

    clone.querySelectorAll('tr').forEach(tr => {
      tr.style.pageBreakInside = 'avoid';
      tr.style.breakInside = 'avoid';
    });

    const fileName = 'Ripoti_Maktaba_' + String(titleStr || 'Sangabuye').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40) + '.pdf';

    const downloadMultiPageTextPdfFallback = () => {
      const allLines = [
        'JAMHURI YA MUUNGANO WA TANZANIA - OFISI YA RAIS (TAMISEMI)',
        'SHULE YA SEKONDARI SANGABUYE (S.L.P 11898, ILEMELA - MWANZA)',
        String(titleStr || 'RIPOTI YA MAKTABA').toUpperCase(),
        '=========================================================================='
      ];
      clone.querySelectorAll('tr').forEach(tr => {
        const rowTxt = Array.from(tr.querySelectorAll('th,td')).map(c => c.innerText.replace(/\s+/g, ' ').trim()).join(' | ');
        if (rowTxt) allLines.push(rowTxt);
      });
      allLines.push('==========================================================================');
      allLines.push('Imetolewa na Ofisi ya Maktaba - K.n.y. MKUU WA SHULE');

      const linesPerPage = 54;
      const pages = [];
      for (let i = 0; i < allLines.length; i += linesPerPage) pages.push(allLines.slice(i, i + linesPerPage));

      const escPdf = (s) => String(s || '').replace(/[^\x20-\x7E]/g, ' ').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      const pageCount = pages.length;
      const fontObjNum = 3 + pageCount * 2;
      const objs = [];
      objs[1] = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
      const kids = [];

      pages.forEach((pgLines, idx) => {
        const pageObjNum = 3 + idx * 2;
        const contentObjNum = pageObjNum + 1;
        kids.push(pageObjNum + ' 0 R');
        let stream = 'BT\n/F1 8.5 Tf\n32 805 Td\n13 TL\n';
        pgLines.forEach((ln, li) => { stream += (li === 0 ? '' : 'T*\n') + '(' + escPdf(ln.slice(0, 102)) + ') Tj\n'; });
        stream += 'T*\n(Ukurasa ' + (idx + 1) + ' kati ya ' + pageCount + ') Tj\nET';
        objs[pageObjNum] = pageObjNum + ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ' + contentObjNum + ' 0 R /Resources << /Font << /F1 ' + fontObjNum + ' 0 R >> >> >>\nendobj\n';
        objs[contentObjNum] = contentObjNum + ' 0 obj\n<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream\nendobj\n';
      });

      objs[2] = '2 0 obj\n<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pageCount + ' >>\nendobj\n';
      objs[fontObjNum] = fontObjNum + ' 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n';

      let pdf = '%PDF-1.4\n';
      const offsets = [0];
      for (let i = 1; i <= fontObjNum; i++) { offsets[i] = pdf.length; pdf += objs[i]; }
      const xrefPos = pdf.length;
      pdf += 'xref\n0 ' + (fontObjNum + 1) + '\n0000000000 65535 f \n';
      for (let i = 1; i <= fontObjNum; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
      pdf += 'trailer\n<< /Size ' + (fontObjNum + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF';

      const blob = new Blob([pdf], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fileName; document.body.appendChild(a); a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1200);
      if (dlBtn) dlBtn.innerText = '💾 Pakua Faili la PDF (Download PDF)';
    };

    const runHtml2Pdf = () => {
      try {
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:-9999px;top:0;width:760px;background:#fff;z-index:-1;';
        host.appendChild(clone);
        document.body.appendChild(host);

        window.html2pdf().set({
          margin: [8, 8, 8, 8],
          filename: fileName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, allowTaint: true, scrollY: 0 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.avoid-break'] }
        }).from(clone).save().then(() => {
          host.remove();
          if (dlBtn) dlBtn.innerText = '💾 Pakua Faili la PDF (Download PDF)';
        }).catch(() => {
          host.remove();
          downloadMultiPageTextPdfFallback();
        });
      } catch (err) {
        downloadMultiPageTextPdfFallback();
      }
    };

    if (typeof window.html2pdf !== 'undefined') {
      runHtml2Pdf();
    } else {
      const cdnUrls = [
        'https://cloudflare.com',
        'https://unpkg.com'
      ];
      let idx = 0;
      const tryNextCdn = () => {
        if (idx >= cdnUrls.length) { downloadMultiPageTextPdfFallback(); return; }
        const s = document.createElement('script');
        s.src = cdnUrls[idx++];
        s.onload = runHtml2Pdf;
        s.onerror = tryNextCdn;
        document.head.appendChild(s);
      };
      tryNextCdn();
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
      btn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#065f46,#0d9488);color:#fff;border:1px solid #99f6e4;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      btn.onclick = openLibrary15ReportsModal;
      sampleBtn.parentElement.prepend(btn);
      clearInterval(lib15MenuTmr);
    } else if (tmrTries >= 12) clearInterval(lib15MenuTmr);
  }, 350);
})();
