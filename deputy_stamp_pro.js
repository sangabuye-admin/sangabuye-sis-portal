// SANGABUYE SIS - AUTOMATIC DEPUTY HEADMASTER STAMP INJECTOR FOR ALL A4 DOCUMENTS
(function() {
  function buildDeputyStampWidgetHtml(compact) {
    const h = compact ? '44px' : '74px';
    const fontSz = compact ? '8.5px' : '11.5px';
    const pad = compact ? '2px 6px' : '4px 14px';
    return (
      '<div class="sgb-dep-stamp-wrap" style="margin:4px 0 6px;display:inline-block;text-align:center;">' +
        '<div class="sgb-dep-stamp-img" style="display:block;">' +
          '<img src="deputy_stamp.png" alt="Muhuri wa Makamu Mkuu" style="max-height:' + h + ';display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
          '<div style="display:none;border:2.5px solid #3730a3;padding:' + pad + ';color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:' + fontSz + ';line-height:1.22;letter-spacing:0.5px;transform:rotate(-1deg);background:rgba(238,242,255,0.2);">' +
            'DEPUTY HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function injectDeputyStampIntoA4Docs() {
    document.querySelectorAll('.a4-doc').forEach(doc => {
      if (doc.dataset.depStamped === '1') return;
      doc.dataset.depStamped = '1';

      // 1. Ongeza upau mdogo wa chaguo juu ya waraka (hauonekani wakati wa print: .no-print)
      const bar = document.createElement('div');
      bar.className = 'no-print';
      bar.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;';
      bar.innerHTML =
        '<button type="button" class="btn b-blue" data-dep-toggle-stamp="1" style="padding:5px 10px;font-size:11px;">🚫 Ondoa Muhuri wa Makamu Mkuu</button>' +
        '<button type="button" class="btn b-green" onclick="window.print()" style="padding:5px 10px;font-size:11px;">🖨️ Chapisha / Hifadhi PDF (A4)</button>';
      doc.prepend(bar);

      // 2. Kama ni Fomu ya Clearance (ina safu ya 6: Makamu Mkuu wa Shule), weka muhuri mdogo kwenye kisanduku cha sahihi cha safu ya 6
      const rows = Array.from(doc.querySelectorAll('tr'));
      const clrDepRow = rows.find(r => /Makamu Mkuu wa Shule/i.test(r.innerText || '') && r.querySelectorAll('td').length >= 4);
      if (clrDepRow) {
        const sigCell = clrDepRow.querySelectorAll('td')[3];
        if (sigCell && !sigCell.querySelector('.sgb-dep-stamp-wrap')) {
          sigCell.style.textAlign = 'center';
          sigCell.innerHTML = buildDeputyStampWidgetHtml(true);
        }
        return;
      }

      // 3. Kwa nyaraka zote zingine (Ratiba ya Zamu, Barua, Paredi, Ripoti ya Wiki), weka muhuri juu ya sehemu ya saini ya Makamu Mkuu
      const candidates = Array.from(doc.querySelectorAll('div, p')).filter(el =>
        el.children.length <= 6 &&
        /MAKAMU MKUU|Kny:\s*MKUU WA SHULE/i.test(el.innerText || '') &&
        !el.querySelector('.sgb-dep-stamp-wrap')
      );

      const target = candidates.length > 0 ? candidates[candidates.length - 1] : null;
      if (target) {
        const holder = document.createElement('div');
        holder.innerHTML = buildDeputyStampWidgetHtml(false);
        target.prepend(holder.firstElementChild);
      } else {
        const footer = document.createElement('div');
        footer.style.cssText = 'margin-top:24px;text-align:right;';
        footer.innerHTML = buildDeputyStampWidgetHtml(false);
        doc.appendChild(footer);
      }
    });
  }

  // Daka kitufe cha "Ondoa / Weka Muhuri wa Makamu Mkuu"
  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest('button[data-dep-toggle-stamp]');
    if (!btn) return;
    const doc = btn.closest('.a4-doc');
    if (!doc) return;
    const stamps = doc.querySelectorAll('.sgb-dep-stamp-img');
    stamps.forEach(st => {
      const hide = st.style.display !== 'none';
      st.style.display = hide ? 'none' : 'block';
      btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Makamu Mkuu' : '🚫 Ondoa Muhuri wa Makamu Mkuu';
      btn.style.background = hide ? '#1d4ed8' : '#475569';
    });
  });

  // Angalia kila waraka wa .a4-doc unaochorwa kwenye ukurasa
  const obs = new MutationObserver(injectDeputyStampIntoA4Docs);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    injectDeputyStampIntoA4Docs();
  } else {
    document.addEventListener('DOMContentLoaded', function() {
      obs.observe(document.body, { childList: true, subtree: true });
      injectDeputyStampIntoA4Docs();
    });
  }
})();
