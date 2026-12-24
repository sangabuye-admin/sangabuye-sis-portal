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
