// SANGABUYE SIS - FULL MENU & FORM BILINGUAL AUTO-TRANSLATOR (KISWAHILI <-> ENGLISH)
(function() {
  const LANG_KEY = 'sgb_active_lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'sw';
  const cache = JSON.parse(localStorage.getItem('sgb_trans_cache_v6') || '{}');

  const DICT = [
    // Vichwa Vikuu
    ['OFISI YA NIDHAMU YA SHULE', 'SCHOOL DISCIPLINE OFFICE'],
    ['OFISI YA MAKAMU MKUU WA SHULE', 'DEPUTY HEADMASTER OFFICE'],
    ['OFISI YA MKUU WA SHULE', 'HEADMASTER OFFICE'],
    ['OFISI YA MTAALUMA', 'ACADEMIC OFFICE'],
    ['OFISI YA MHASIBU', 'ACCOUNTS OFFICE'],
    ['MAKTABA YA SHULE', 'SCHOOL LIBRARY'],

    // Menyu Zote za Pembeni (Sidebar Menus)
    ['Dashibodi & Chati', 'Dashboard & Charts'],
    ['Dashibodi Kuu', 'Main Dashboard'],
    ['Daftari la Kesi & Pongezi', 'Discipline & Commendation Log'],
    ['Wito wa Mzazi', 'Parent Summons'],
    ['Kamati ya Nidhamu', 'Disciplinary Committee'],
    ['Historia ya Mwanafunzi', 'Student Conduct History'],
    ['Kusimamishwa', 'Suspension Letter'],
    ['Hati ya Ahadi', 'Good Conduct Bond'],
    ['Baraza la Viongozi', 'Prefects Council'],
    ['Saini ya Clearance', 'Clearance Sign-Off'],
    ['Wasifu & Picha Yangu', 'My Profile & Photo'],
    ['Ratiba ya Zamu za Walimu', 'Teachers Duty Roster'],
    ['Ripoti za Mwalimu wa Zamu', 'Teacher on Duty Reports'],
    ['Mahudhurio ya Watumishi', 'Staff Attendance'],
    ['Ufuatiliaji wa Vipindi', 'Lesson Coverage Tracker'],
    ['Maombi ya Ruhusa Fupi', 'Short Leave Requests'],
    ['Barua za Watumishi', 'Staff Official Memos'],
    ['Matangazo ya Paredi', 'Morning Assembly Announcements'],
    ['Ukaguzi wa Usafi & Miundombinu', 'Cleanliness & Infrastructure Inspection'],
    ['Daftari la Wageni & Wazazi', 'Official Visitors & Parents Log'],
    ['Ripoti ya Wiki Kwa Mkuu', 'Weekly Report to Headmaster'],
    ['Usajili wa Wanafunzi', 'Student Registration'],
    ['Matokeo ya Mitihani', 'Exam Results'],
    ['Ingiza Alama', 'Enter Marks'],
    ['Ripoti za Wanafunzi', 'Student Reports'],
    ['Ada & Malipo', 'Fees & Payments'],
    ['Risiti za Malipo', 'Payment Receipts'],
    ['Matumizi & Vocha', 'Expenses & Vouchers'],
    ['Mishahara', 'Payroll'],
    ['Vitabu vya Maktaba', 'Library Books'],
    ['Uazimaji wa Vitabu', 'Book Borrowing'],
    ['Watumiaji & Nywila', 'Users & Passwords'],
    ['Mipangilio ya Mfumo', 'System Settings'],

    // Vitufe & Maneno ya Kawaida
    ['Vuta Majina Taaluma', 'Sync Academic Students'],
    ['Vuta Taarifa Taaluma', 'Sync Academic Data'],
    ['Fomu ya Clearance', 'Clearance Form'],
    ['Rudi', 'Back'],
    ['Madarasa Yote', 'All Classes'],
    ['Kidato cha 1', 'Form 1'],
    ['Kidato cha 2', 'Form 2'],
    ['Kidato cha 3', 'Form 3'],
    ['Kidato cha 4', 'Form 4'],
    ['Kidato cha 5', 'Form 5'],
    ['Kidato cha 6', 'Form 6'],
    ['Tafuta', 'Search'],
    ['Hifadhi', 'Save'],
    ['Chapisha', 'Print'],
    ['Mwanafunzi', 'Student'],
    ['Kidato', 'Class / Form'],
    ['Tarehe', 'Date'],
    ['Maelezo', 'Description'],
    ['Adhabu / Hatua', 'Action / Punishment'],
    ['Hali ya Clearance', 'Clearance Status'],
    ['Vitendo', 'Actions'],
    ['Saini Sehemu Yangu', 'Sign My Department'],
    ['Anza kuandika jina la mwanafunzi hapa...', 'Start typing student name here...'],
    ['Andika herufi chache za jina la mwanafunzi...', 'Type a few letters of student name...']
  ];

  function localLookup(str, targetLang) {
    let out = String(str || '');
    for (const [sw, en] of DICT) {
      if (targetLang === 'en' && out.includes(sw)) out = out.split(sw).join(en);
      if (targetLang === 'sw' && out.includes(en)) out = out.split(en).join(sw);
    }
    return out;
  }

  async function smartTranslate(text, targetLang) {
    const clean = String(text || '').trim();
    if (!clean || clean.length < 2) return text;
    const localHit = localLookup(clean, targetLang);
    if (localHit !== clean) return localHit;

    const key = targetLang + '::' + clean;
    if (cache[key]) return cache[key];

    try {
      const pair = targetLang === 'en' ? 'sw|en' : 'en|sw';
      const domain = ['api', 'mymemory', 'translated', 'net'].join('.');
      const apiUrl = 'https://' + domain + '/get?q=' + encodeURIComponent(clean) + '&langpair=' + pair;
      const res = await fetch(apiUrl);
      const data = await res.json();
      const tr = data && data.responseData && data.responseData.translatedText;
      if (tr && !tr.includes('INVALID') && tr.toLowerCase() !== clean.toLowerCase()) {
        cache[key] = tr;
        try { localStorage.setItem('sgb_trans_cache_v6', JSON.stringify(cache)); } catch (e) {}
        return tr;
      }
    } catch (e) {}
    return clean;
  }

  function applyInstantTranslation(targetLang) {
    // 1. Tafsiri Placeholders
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      if (!el.dataset.origPh) el.dataset.origPh = el.placeholder;
      el.placeholder = localLookup(el.dataset.origPh, targetLang);
    });

    // 2. Tafsiri Options za Select
    document.querySelectorAll('select option').forEach(opt => {
      if (!opt.dataset.origOpt) opt.dataset.origOpt = opt.text;
      opt.text = localLookup(opt.dataset.origOpt, targetLang);
    });

    // 3. Tafsiri Vitufe vyote vya Menyu (.tab-btn, .sb-menu button, a) moja kwa moja
    document.querySelectorAll('.tab-btn, .sb-menu button, .topbar button, .topbar a, th, h3, h4, small').forEach(el => {
      if (el.closest('#sgbLangSwitcherBox')) return;
      if (!el.dataset.origHtml) el.dataset.origHtml = el.innerHTML;
      el.innerHTML = localLookup(el.dataset.origHtml, targetLang);
    });

    // 4. Tafsiri maandishi mengine yote ya ukurasa
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p || ['SCRIPT', 'STYLE', 'OPTION', 'DATALIST'].includes(p.tagName)) continue;
      if (p.closest('#sgbLangSwitcherBox') || p.closest('[contenteditable="true"]') || p.closest('.tab-btn')) continue;
      if (!node._origText) node._origText = node.nodeValue;
      const trimmed = node._origText.trim();
      if (trimmed.length >= 2) {
        const translated = localLookup(trimmed, targetLang);
        if (translated !== trimmed) {
          const lead = node._origText.match(/^\s*/)[0];
          const trail = node._origText.match(/\s*$/)[0];
          node.nodeValue = lead + translated + trail;
        } else if (targetLang === 'sw') {
          node.nodeValue = node._origText;
        }
      }
    }
  }

  function bindInputAutoTranslate() {
    document.addEventListener('blur', async function(e) {
      const el = e.target;
      if (!el) return;
      const isInput = ['INPUT', 'TEXTAREA'].includes(el.tagName);
      const isRich = el.getAttribute && el.getAttribute('contenteditable') === 'true';
      if (!isInput && !isRich) return;
      if (isInput && (['password', 'email', 'date', 'time', 'number', 'file', 'color', 'hidden'].includes((el.type || '').toLowerCase()) || el.hasAttribute('list'))) return;

      const txt = isInput ? (el.value || '').trim() : (el.innerText || '').trim();
      if (txt.split(/\s+/).length >= 2) {
        const tr = await smartTranslate(txt, currentLang);
        if (tr && tr.toLowerCase() !== txt.toLowerCase()) {
          if (isInput) el.value = tr;
          else el.innerText = tr;
        }
      }
    }, true);
  }

  function initLangBar() {
    if (document.getElementById('sgbLangSwitcherBox')) return;
    const bar = document.createElement('div');
    bar.id = 'sgbLangSwitcherBox';
    bar.style.cssText = 'position:fixed;top:58px;right:16px;z-index:2147483647;background:#ffffff;border:2px solid #0f294a;border-radius:30px;padding:3px;display:flex;gap:4px;box-shadow:0 4px 14px rgba(0,0,0,0.3);pointer-events:auto;';

    const btnSw = document.createElement('button');
    btnSw.type = 'button';
    btnSw.textContent = '🇹🇿 Kiswahili';
    btnSw.style.cssText = 'border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;';

    const btnEn = document.createElement('button');
    btnEn.type = 'button';
    btnEn.textContent = '🇬🇧 English';
    btnEn.style.cssText = 'border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;';

    function paintButtons() {
      btnSw.style.background = currentLang === 'sw' ? '#059669' : 'transparent';
      btnSw.style.color = currentLang === 'sw' ? '#ffffff' : '#0f172a';
      btnEn.style.background = currentLang === 'en' ? '#1d4ed8' : 'transparent';
      btnEn.style.color = currentLang === 'en' ? '#ffffff' : '#0f172a';
    }

    btnSw.addEventListener('click', function(ev) {
      ev.stopPropagation();
      currentLang = 'sw';
      localStorage.setItem(LANG_KEY, 'sw');
      paintButtons();
      applyInstantTranslation('sw');
    });

    btnEn.addEventListener('click', function(ev) {
      ev.stopPropagation();
      currentLang = 'en';
      localStorage.setItem(LANG_KEY, 'en');
      paintButtons();
      applyInstantTranslation('en');
    });

    bar.appendChild(btnSw);
    bar.appendChild(btnEn);
    document.body.appendChild(bar);
    paintButtons();
    bindInputAutoTranslate();
    applyInstantTranslation(currentLang);

    document.addEventListener('click', function(ev) {
      if (ev.target && ev.target.closest('.tab-btn')) {
        setTimeout(() => applyInstantTranslation(currentLang), 80);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLangBar);
  } else {
    initLangBar();
  }
})();
