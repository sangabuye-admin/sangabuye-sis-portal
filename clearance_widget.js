// SANGABUYE SIS - OFFICIAL GOOGLE TRANSLATE ENGINE + FORM AUTO-TRANSLATOR (CORS-SAFE)
(function() {
  const LANG_KEY = 'sgb_active_lang';
  let currentLang = localStorage.getItem(LANG_KEY) || 'sw';
  const cache = JSON.parse(localStorage.getItem('sgb_trans_cache_v3') || '{}');

  // 1. Weka injini rasmi ya Google Translate iliyofichwa (Haina CORS block)
  const gtDiv = document.createElement('div');
  gtDiv.id = 'google_translate_element_hidden';
  gtDiv.style.cssText = 'position:fixed;top:-9999px;left:-9999px;visibility:hidden;';

  const hideBannerCss = document.createElement('style');
  hideBannerCss.textContent = `
    .goog-te-banner-frame.skiptranslate, .goog-te-gadget-icon, #goog-gt-tt, .goog-tooltip, .VIpgJd-ZVi9od-ORHb-OEVmcd { display: none !important; }
    body { top: 0px !important; }
  `;
  document.head.appendChild(hideBannerCss);

  window.googleTranslateElementInit = function() {
    if (window.google && google.translate) {
      new google.translate.TranslateElement({
        pageLanguage: 'sw',
        includedLanguages: 'en,sw',
        autoDisplay: false
      }, 'google_translate_element_hidden');
    }
  };

  function setGoogleCookie(lang) {
    const val = lang === 'en' ? '/sw/en' : '/sw/sw';
    document.cookie = 'googtrans=' + val + '; path=/';
    document.cookie = 'googtrans=' + val + '; domain=' + location.hostname + '; path=/';
  }

  function triggerGoogleCombo(lang) {
    setGoogleCookie(lang);
    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      combo.value = lang;
      combo.dispatchEvent(new Event('change'));
      return true;
    }
    return false;
  }

  // 2. MyMemory CORS-Enabled API kwa ajili ya Placeholders & Sentensi anazoandika mtumiaji
  async function translatePhrase(text, targetLang) {
    const clean = String(text || '').trim();
    if (!clean || clean.length < 2 || /^[0-9\s\-\/\.\:\+\(\)@%#=_|]+$/.test(clean)) return text;
    const key = targetLang + '::' + clean;
    if (cache[key]) return cache[key];

    try {
      const pair = targetLang === 'en' ? 'sw|en' : 'en|sw';
      const url = 'https://translated.net' + encodeURIComponent(clean) + '&langpair=' + pair;
      const res = await fetch(url);
      const d = await res.json();
      const tr = d?.responseData?.translatedText;
      if (tr && !tr.includes('INVALID') && tr.toLowerCase() !== clean.toLowerCase()) {
        cache[key] = tr;
        try { localStorage.setItem('sgb_trans_cache_v3', JSON.stringify(cache)); } catch (e) {}
        return tr;
      }
    } catch (e) {}
    return clean;
  }

  async function translateFormPlaceholders(lang) {
    const inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
    for (const el of inputs) {
      if (!el.dataset.origPh) el.dataset.origPh = el.placeholder;
      el.placeholder = await translatePhrase(el.dataset.origPh, lang);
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
        if (el.hasAttribute('list')) return; // Linda majina ya wanafunzi kutoka Taaluma
      }

      const rawText = isField ? (el.value || '').trim() : (el.innerText || '').trim();
      if (rawText.split(/\s+/).length >= 2) {
        const translated = await translatePhrase(rawText, currentLang);
        if (translated && translated.toLowerCase() !== rawText.toLowerCase()) {
          if (isField) el.value = translated;
          else el.innerText = translated;
        }
      }
    }, true);
  }

  window.setSgbLanguage = function(lang) {
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);
    updateLangBtnUI();
    translateFormPlaceholders(lang);
    const ok = triggerGoogleCombo(lang);
    if (!ok) {
      setGoogleCookie(lang);
      window.location.reload();
    }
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
    document.body.appendChild(gtDiv);

    const s = document.createElement('script');
    s.src = 'https://google.com';
    document.body.appendChild(s);

    const box = document.createElement('div');
    box.id = 'sgbLangSwitcherBox';
    box.className = 'notranslate';
    box.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:#fff;border:1.5px solid #cbd5e1;border-radius:30px;padding:3px;display:flex;gap:3px;box-shadow:0 4px 14px rgba(0,0,0,0.22);font-family:sans-serif;';
    box.innerHTML = `
      <button type="button" id="sgbBtnSw" onclick="setSgbLanguage('sw')" style="border:none;padding:5px 11px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇹🇿 Kiswahili</button>
      <button type="button" id="sgbBtnEn" onclick="setSgbLanguage('en')" style="border:none;padding:5px 11px;border-radius:20px;font-weight:bold;font-size:11.5px;cursor:pointer;">🇬🇧 English</button>
    `;
    document.body.appendChild(box);
    updateLangBtnUI();
    attachInputAutoTranslator();

    if (currentLang === 'en') {
      setGoogleCookie('en');
      setTimeout(() => {
        triggerGoogleCombo('en');
        translateFormPlaceholders('en');
      }, 1200);
    }
  });
})();
