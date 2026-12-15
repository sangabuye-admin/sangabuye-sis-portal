// SANGABUYE SIS - 100% FULL PAGE & FORM BILINGUAL AUTO-TRANSLATOR
(function() {
  const LANG_KEY = 'sgb_active_lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'sw';
  const cache = JSON.parse(localStorage.getItem('sgb_full_dict_v7') || '{}');
  let running = false;

  const FAST_DICT = {
    'Dashibodi & Chati': 'Dashboard & Charts',
    'Daftari la Kesi & Pongezi': 'Discipline & Commendation Log',
    'Wito wa Mzazi': 'Parent Summons',
    'Kamati ya Nidhamu': 'Disciplinary Committee',
    'Historia ya Mwanafunzi': 'Student Conduct History',
    'Kusimamishwa': 'Suspension Letter',
    'Hati ya Ahadi': 'Good Conduct Bond',
    'Baraza la Viongozi': 'Prefects Council',
    'Saini ya Clearance': 'Clearance Sign-Off',
    'Wasifu & Picha Yangu': 'My Profile & Photo',
    'Ratiba ya Zamu za Walimu': 'Teachers Duty Roster',
    'Ripoti za Mwalimu wa Zamu': 'Teacher on Duty Reports',
    'Mahudhurio ya Watumishi': 'Staff Attendance',
    'Ufuatiliaji wa Vipindi': 'Lesson Coverage Tracker',
    'Maombi ya Ruhusa Fupi': 'Short Leave Requests',
    'Barua za Watumishi': 'Staff Official Memos',
    'Matangazo ya Paredi': 'Morning Assembly Announcements',
    'Ukaguzi wa Usafi & Miundombinu': 'Cleanliness & Infrastructure Inspection',
    'Daftari la Wageni & Wazazi': 'Official Visitors & Parents Log',
    'Ripoti ya Wiki Kwa Mkuu': 'Weekly Report to Headmaster',
    'Vuta Majina Taaluma': 'Sync Academic Students',
    'Vuta Taarifa Taaluma': 'Sync Academic Data',
    'Madarasa Yote': 'All Classes',
    'Tafuta': 'Search',
    'Rudi': 'Back'
  };

  function lookupFast(txt, lang) {
    let s = txt;
    for (const [sw, en] of Object.entries(FAST_DICT)) {
      if (lang === 'en' && s.includes(sw)) s = s.split(sw).join(en);
      if (lang === 'sw' && s.includes(en)) s = s.split(en).join(sw);
    }
    return s;
  }

  async function translateAnyString(raw, targetLang) {
    const clean = String(raw || '').trim();
    if (!clean || clean.length < 2 || /^[0-9\s\-\/\.\:\+\(\)@%#=_|]+$/.test(clean)) return raw;

    // Tenganisha emoji au namba za mwanzo (mf. "📊 1. Dashibodi" -> prefix="📊 1. ", body="Dashibodi")
    const m = clean.match(/^([^\p{L}]+)(.+)$/u);
    const prefix = m ? m[1] : '';
    const body = m ? m[2].trim() : clean;
    if (body.length < 2) return raw;

    const fastHit = lookupFast(body, targetLang);
    if (fastHit !== body) return prefix + fastHit;

    const key = targetLang + '::' + body;
    if (cache[key]) return prefix + cache[key];

    try {
      const pair = targetLang === 'en' ? 'sw|en' : 'en|sw';
      const host = ['api', 'mymemory', 'translated', 'net'].join('.');
      const url = 'https://' + host + '/get?q=' + encodeURIComponent(body) + '&langpair=' + pair;
      const res = await fetch(url);
      const data = await res.json();
      const tr = data && data.responseData && data.responseData.translatedText;
      if (tr && !tr.includes('INVALID') && !tr.includes('MYMEMORY') && tr.toLowerCase() !== body.toLowerCase()) {
        cache[key] = tr;
        try { localStorage.setItem('sgb_full_dict_v7', JSON.stringify(cache)); } catch (e) {}
        return prefix + tr;
      }
    } catch (e) {}
    return raw;
  }

  async function translateEntirePage(targetLang) {
    if (running) return;
    running = true;
    try {
      // 1. Placeholders zote
      const phEls = document.querySelectorAll('input[placeholder], textarea[placeholder]');
      for (const el of phEls) {
        if (!el.dataset.origPh) el.dataset.origPh = el.placeholder;
        el.placeholder = targetLang === 'sw' ? el.dataset.origPh : await translateAnyString(el.dataset.origPh, targetLang);
      }

      // 2. Options za select (bila kugusa majina ya wanafunzi)
      const opts = document.querySelectorAll('select option');
      for (const opt of opts) {
        const sel = opt.parentElement;
        if (sel && ['dcStudent','smStudent','cmStudent','hsQuery','spStudent','bdStudent','pfName','dcClrStudent','saStaff','lsTeacher','mmStaff','trT1','trT2','trT3'].includes(sel.id)) continue;
        if (!opt.dataset.origOpt) opt.dataset.origOpt = opt.text;
        opt.text = targetLang === 'sw' ? opt.dataset.origOpt : await translateAnyString(opt.dataset.origOpt, targetLang);
      }

      // 3. Text nodes zote za ukurasa mzima (100%)
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      const list = [];
      let n;
      while ((n = walker.nextNode())) {
        const p = n.parentElement;
        if (!p || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'DATALIST'].includes(p.tagName)) continue;
        if (p.closest('#sgbLangSwitcherBox') || p.closest('[contenteditable="true"]')) continue;
        const v = n.nodeValue.trim();
        if (v.length >= 2 && !/^[0-9\s\-\/\.\:\+\(\)@%#=_|]+$/.test(v)) list.push(n);
      }

      for (const node of list) {
        if (!node._origText) node._origText = node.nodeValue;
        if (targetLang === 'sw') {
          node.nodeValue = node._origText;
        } else {
          const lead = node._origText.match(/^\s*/)[0];
          const trail = node._origText.match(/\s*$/)[0];
          const tr = await translateAnyString(node._origText.trim(), targetLang);
          node.nodeValue = lead + tr + trail;
        }
      }
    } finally {
      running = false;
    }
  }

  function bindAutoTranslateFields() {
    document.addEventListener('blur', async function(e) {
      const el = e.target;
      if (!el) return;
      const isInp = ['INPUT', 'TEXTAREA'].includes(el.tagName);
      const isEd = el.getAttribute && el.getAttribute('contenteditable') === 'true';
      if (!isInp && !isEd) return;
      if (isInp && (['password','email','date','time','number','file','color','hidden'].includes((el.type||'').toLowerCase()) || el.hasAttribute('list'))) return;

      const txt = isInp ? (el.value || '').trim() : (el.innerText || '').trim();
      if (txt.split(/\s+/).length >= 2) {
        const tr = await translateAnyString(txt, currentLang);
        if (tr && tr.toLowerCase() !== txt.toLowerCase()) {
          if (isInp) el.value = tr;
          else el.innerText = tr;
        }
      }
    }, true);
  }

  function setupLangBar() {
    if (document.getElementById('sgbLangSwitcherBox')) return;
    const bar = document.createElement('div');
    bar.id = 'sgbLangSwitcherBox';
    bar.style.cssText = 'position:fixed;top:58px;right:16px;z-index:2147483647;background:#ffffff;border:2px solid #0f294a;border-radius:30px;padding:3px;display:flex;gap:4px;box-shadow:0 4px 14px rgba(0,0,0,0.3);pointer-events:auto;';

    const bSw = document.createElement('button');
    bSw.type = 'button'; bSw.textContent = '🇹🇿 Kiswahili';
    bSw.style.cssText = 'border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;';

    const bEn = document.createElement('button');
    bEn.type = 'button'; bEn.textContent = '🇬🇧 English';
    bEn.style.cssText = 'border:none;padding:5px 12px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;';

    function paint() {
      bSw.style.background = currentLang === 'sw' ? '#059669' : 'transparent';
      bSw.style.color = currentLang === 'sw' ? '#fff' : '#0f172a';
      bEn.style.background = currentLang === 'en' ? '#1d4ed8' : 'transparent';
      bEn.style.color = currentLang === 'en' ? '#fff' : '#0f172a';
    }

    bSw.addEventListener('click', (ev) => { ev.stopPropagation(); currentLang = 'sw'; localStorage.setItem(LANG_KEY, 'sw'); paint(); translateEntirePage('sw'); });
    bEn.addEventListener('click', (ev) => { ev.stopPropagation(); currentLang = 'en'; localStorage.setItem(LANG_KEY, 'en'); paint(); translateEntirePage('en'); });

    bar.appendChild(bSw); bar.appendChild(bEn);
    document.body.appendChild(bar);
    paint();
    bindAutoTranslateFields();
    if (currentLang !== 'sw') translateEntirePage(currentLang);

    document.addEventListener('click', (ev) => {
      if (ev.target && ev.target.closest('.tab-btn, button')) {
        setTimeout(() => { if (currentLang !== 'sw') translateEntirePage(currentLang); }, 180);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupLangBar);
  else setupLangBar();
})();
