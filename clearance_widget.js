// SANGABUYE SIS - INSTANT OFFLINE + ONLINE AUTO-TRANSLATOR (KISWAHILI <-> ENGLISH)
(function() {
  const LANG_KEY = 'sgb_active_lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'sw';
  const cache = JSON.parse(localStorage.getItem('sgb_trans_cache_v4') || '{}');

  // 1. KAMUSI YA NDANI YA HARAKA (INAFANYA KAZI PAPO HAPO BILA MTANDAO)
  const DICT = [
    ['OFISI YA NIDHAMU YA SHULE', 'SCHOOL DISCIPLINE OFFICE'],
    ['OFISI YA MAKAMU MKUU WA SHULE', 'DEPUTY HEADMASTER OFFICE'],
    ['Dashibodi & Chati', 'Dashboard & Charts'],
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
    ['Vuta Majina Taaluma', 'Sync Academic Students'],
    ['Vuta Taarifa Taaluma', 'Sync Academic Data'],
    ['Rudi', 'Back'],
    ['Logout', 'Logout'],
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
    ['Andika herufi chache za jina la mwanafunzi...', 'Type a few letters of student name...'],
    ['Maoni ya Ofisi ya Nidhamu', 'Discipline Office Remarks'],
    ['Maoni ya Makamu Mkuu', 'Deputy Head Remarks']
  ];

  function localLookup(str, targetLang) {
    let out = str;
    for (const [sw, en] of DICT) {
      if (targetLang === 'en' && out.includes(sw)) out = out.split(sw).join(en);
      if (targetLang === 'sw' && out.includes(en)) out = out.split(en).join(sw);
    }
    return out;
  }

  // 2. INJINI YA MTANDAO KWA SENTENSI NDEFU ANAZOANDIKA MTUMIAJI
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
        try { localStorage.setItem('sgb_trans_cache_v4', JSON.stringify(cache)); } catch (e) {}
        return tr;
      }
    } catch (e) {}
    return clean;
  }

  // 3. KUTAFSIRI UKURASA MZIMA NA VISANDUKU VYA FOMU PAPO HAPO
  function applyInstantTranslation(targetLang) {
    document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
      if (!el.dataset.origPh) el.dataset.origPh = el.placeholder;
      el.placeholder = localLookup(el.dataset.origPh, targetLang);
    });

    document.querySelectorAll('select option').forEach(opt => {
      if (!opt.dataset.origOpt) opt.dataset.origOpt = opt.text;
      opt.text = localLookup(opt.dataset.origOpt, targetLang);
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      const p = node.parentElement;
      if (!p || ['SCRIPT', 'STYLE', 'OPTION', 'DATALIST'].includes(p.tagName)) continue;
      if (p.closest('#sgbLangSwitcherBox') || p.closest('[contenteditable="true"]')) continue;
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

  // 4. KUTAFSIRI SENTENSI ANAZOANDIKA MTUMIAJI MARA ANAPOMALIZA KUANDIKA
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

  window.setSgbLanguage = function(lang) {
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);
    updateLangButtons();
    applyInstantTranslation(lang);
  };

  function updateLangButtons() {
    const sw = document.getElementById('sgbBtnSw');
    const en = document.getElementById('sgbBtnEn');
    if (!sw || !en) return;
    sw.style.background = currentLang === 'sw' ? '#059669' : 'transparent';
    sw.style.color = currentLang === 'sw' ? '#fff' : '#0f172a';
    en.style.background = currentLang === 'en' ? '#1d4ed8' : 'transparent';
    en.style.color = currentLang === 'en' ? '#fff' : '#0f172a';
  }

  window.addEventListener('DOMContentLoaded', function() {
    const bar = document.createElement('div');
    bar.id = 'sgbLangSwitcherBox';
    bar.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:#fff;border:1.5px solid #cbd5e1;border-radius:30px;padding:3px;display:flex;gap:3px;box-shadow:0 4px 14px rgba(0,0,0,0.22);font-family:sans-serif;';
    bar.innerHTML = `
      <button type="button" id="sgbBtnSw" onclick="setSgbLanguage('sw')" style="border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇹🇿 Kiswahili</button>
      <button type="button" id="sgbBtnEn" onclick="setSgbLanguage('en')" style="border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇬🇧 English</button>
    `;
    document.body.appendChild(bar);
    updateLangButtons();
    bindInputAutoTranslate();
    applyInstantTranslation(currentLang);

    // Tafsiri kila kichupo kinapobadilika
    document.addEventListener('click', function(ev) {
      if (ev.target && ev.target.closest('.tab-btn')) {
        setTimeout(() => applyInstantTranslation(currentLang), 60);
      }
    });
  });
})();
