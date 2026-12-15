// SANGABUYE SIS - FIXED BILINGUAL AUTO-TRANSLATOR (KISWAHILI <-> ENGLISH)
(function() {
  const LANG_KEY = 'sgb_active_lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'sw';
  const cache = JSON.parse(localStorage.getItem('sgb_trans_cache_v2') || '{}');
  let isTranslating = false;

  async function translateText(text, targetLang) {
    const clean = String(text || '').trim();
    if (!clean || clean.length < 2 || /^[0-9\s\-\/\.\:\+\(\)@%#=_|]+$/.test(clean)) return text;
    const key = targetLang + '::' + clean;
    if (cache[key]) return cache[key];

    try {
      const host = ['translate', 'googleapis', 'com'].join('.');
      const url = 'https://' + host + '/translate_a/single?client=gtx&sl=auto&tl=' + targetLang + '&dt=t&q=' + encodeURIComponent(clean);
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const translated = (data && data[0]) ? data[0].map(x => x[0]).join('') : clean;
        if (translated && translated.toLowerCase() !== clean.toLowerCase()) {
          cache[key] = translated;
          try { localStorage.setItem('sgb_trans_cache_v2', JSON.stringify(cache)); } catch (e) {}
          return translated;
        }
      }
    } catch (e) {}

    // Backup API (MyMemory)
    try {
      const pair = targetLang === 'en' ? 'sw|en' : 'en|sw';
      const host2 = ['api', 'mymemory', 'translated', 'net'].join('.');
      const res2 = await fetch('https://' + host2 + '/get?q=' + encodeURIComponent(clean) + '&langpair=' + pair);
      const d2 = await res2.json();
      const tr2 = d2?.responseData?.translatedText;
      if (tr2 && !tr2.includes('INVALID') && tr2.toLowerCase() !== clean.toLowerCase()) {
        cache[key] = tr2;
        try { localStorage.setItem('sgb_trans_cache_v2', JSON.stringify(cache)); } catch (e) {}
        return tr2;
      }
    } catch (e) {}

    return clean;
  }

  async function translateWholePage(targetLang) {
    if (isTranslating) return;
    isTranslating = true;
    try {
      const inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
      for (const el of inputs) {
        if (!el.dataset.origPh) el.dataset.origPh = el.placeholder;
        el.placeholder = await translateText(el.dataset.origPh, targetLang);
      }

      const selects = document.querySelectorAll('select');
      for (const sel of selects) {
        if (['dcStudent', 'smStudent', 'cmStudent', 'hsQuery', 'spStudent', 'bdStudent', 'pfName', 'dcClrStudent', 'saStaff', 'lsTeacher', 'mmStaff', 'trT1', 'trT2', 'trT3'].includes(sel.id)) continue;
        for (const opt of sel.options) {
          if (!opt.dataset.origOpt) opt.dataset.origOpt = opt.text;
          opt.text = await translateText(opt.dataset.origOpt, targetLang);
        }
      }

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      const nodes = [];
      let node;
      while ((node = walker.nextNode())) {
        const p = node.parentElement;
        if (!p) continue;
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'DATALIST'].includes(p.tagName)) continue;
        if (p.closest('#sgbLangSwitcherBox') || p.closest('[contenteditable="true"]')) continue;
        const val = node.nodeValue.trim();
        if (val.length >= 2 && !/^[0-9\s\-\/\.\:\+\(\)@%#=_|]+$/.test(val)) {
          nodes.push(node);
        }
      }

      for (const n of nodes) {
        if (!n._origText) n._origText = n.nodeValue;
        const leading = n._origText.match(/^\s*/)[0];
        const trailing = n._origText.match(/\s*$/)[0];
        const tr = await translateText(n._origText.trim(), targetLang);
        n.nodeValue = leading + tr + trailing;
      }
    } finally {
      isTranslating = false;
    }
  }

  function attachInputAutoTranslator() {
    document.addEventListener('blur', async function(e) {
      const el = e.target;
      if (!el) return;
      const isField = ['INPUT', 'TEXTAREA'].includes(el.tagName);
      const isRich = el.getAttribute && el.getAttribute('contenteditable') === 'true';
      if (!isField && !isRich) return;

      if (isField) {
        const type = (el.type || 'text').toLowerCase();
        if (['password', 'email', 'date', 'time', 'number', 'file', 'color', 'hidden'].includes(type)) return;
        if (el.hasAttribute('list')) return;
      }

      const rawText = isField ? (el.value || '').trim() : (el.innerText || '').trim();
      if (rawText.split(/\s+/).length >= 2) {
        const translated = await translateText(rawText, currentLang);
        if (translated && translated.toLowerCase() !== rawText.toLowerCase()) {
          if (isField) el.value = translated;
          else el.innerText = translated;
        }
      }
    }, true);
  }

  window.setSgbLanguage = async function(lang) {
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);
    updateLangBtnUI();
    await translateWholePage(lang);
  };

  function updateLangBtnUI() {
    const swBtn = document.getElementById('sgbBtnSw');
    const enBtn = document.getElementById('sgbBtnEn');
    if (!swBtn || !enBtn) return;
    swBtn.style.background = currentLang === 'sw' ? '#059669' : 'transparent';
    swBtn.style.color = currentLang === 'sw' ? '#fff' : '#0f172a';
    enBtn.style.background = currentLang === 'en' ? '#1d4ed8' : 'transparent';
    enBtn.style.color = currentLang === 'en' ? '#fff' : '#0f172a';
  }

  window.addEventListener('DOMContentLoaded', function() {
    const box = document.createElement('div');
    box.id = 'sgbLangSwitcherBox';
    box.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:#fff;border:1.5px solid #cbd5e1;border-radius:30px;padding:3px;display:flex;gap:3px;box-shadow:0 4px 14px rgba(0,0,0,0.22);font-family:sans-serif;';
    box.innerHTML = `
      <button type="button" id="sgbBtnSw" onclick="setSgbLanguage('sw')" style="border:none;padding:5px 11px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇹🇿 Kiswahili</button>
      <button type="button" id="sgbBtnEn" onclick="setSgbLanguage('en')" style="border:none;padding:5px 11px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇬🇧 English</button>
    `;
    document.body.appendChild(box);
    updateLangBtnUI();
    attachInputAutoTranslator();

    const obs = new MutationObserver(() => {
      if (!isTranslating) translateWholePage(currentLang);
    });
    obs.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => translateWholePage(currentLang), 500);
  });
})();
