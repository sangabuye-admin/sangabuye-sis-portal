// SANGABUYE SIS - COMPLETE CONTEXT-AWARE QR & BARCODE RESTORER (ALL MODULES)
(function() {
  const QR_API_1 = 'https://qrserver.com';
  const QR_API_2 = 'https://quickchart.io';

  function buildPrimaryQrUrl(payloadText) {
    const clean = String(payloadText || 'SHULE YA SEKONDARI SANGABUYE - VERIFIED').trim().slice(0, 420);
    return QR_API_1 + encodeURIComponent(clean);
  }

  function buildBackupQrUrl(payloadText) {
    const clean = String(payloadText || 'SHULE YA SEKONDARI SANGABUYE - VERIFIED').trim().slice(0, 420);
    return QR_API_2 + encodeURIComponent(clean);
  }

  function buildInstantSvgBadge(labelText) {
    const seed = String(labelText || 'SGB-2026');
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    let rects = '';
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 13; c++) {
        const finderTL = r < 4 && c < 4 && !(r === 1 && (c === 1 || c === 2)) && !(r === 2 && (c === 1 || c === 2));
        const finderTR = r < 4 && c > 8 && !(r === 1 && (c === 10 || c === 11)) && !(r === 2 && (c === 10 || c === 11));
        const finderBL = r > 8 && c < 4 && !(r === 10 && (c === 1 || c === 2)) && !(r === 11 && (c === 1 || c === 2));
        const bit = finderTL || finderTR || finderBL || (((Math.abs(h + r * 37 + c * 73) % 5) < 2));
        if (bit) {
          rects += '<rect x="' + (8 + c * 7) + '" y="' + (8 + r * 7) + '" width="6.5" height="6.5" fill="#0f294a"/>';
        }
      }
    }
    const svg = '<svg xmlns="http://w3.org" width="110" height="114" viewBox="0 0 110 114">' +
      '<rect width="110" height="114" fill="#ffffff" stroke="#0f294a" stroke-width="2.5" rx="4"/>' +
      rects +
      '<text x="55" y="109" font-size="7.5" font-family="monospace" font-weight="bold" text-anchor="middle" fill="#065f46">SANGABUYE SIS</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function extractContextualDocumentPayload(imgEl) {
    const src = String(imgEl.getAttribute('src') || '');

    // 1. Kama URL ya zamani ya QR tayari ilibeba taarifa kwenye ?chl=, ?data= au ?text=
    try {
      const parsed = new URL(src, window.location.origin);
      const existingData = parsed.searchParams.get('chl') || parsed.searchParams.get('data') || parsed.searchParams.get('text');
      if (existingData && existingData.trim().length > 3) {
        return existingData.trim();
      }
    } catch (e) {}

    // 2. Soma taarifa halisi za kadi, mstari wa jedwali (kitabu/mwanafunzi), risiti au ripoti iliyozunguka stika hiyo
    const rowOrCard = imgEl.closest('tr, #printableReceipt, #l15PrintableDoc, .receipt-box, .report-card, .slip-box, .permit-card, .card, .panel') || imgEl.parentElement?.parentElement || document.body;
    const rawLines = String(rowOrCard?.innerText || '')
      .split(/\n|\t/)
      .map(ln => ln.replace(/\s+/g, ' ').trim())
      .filter(ln => ln.length > 1 && !ln.includes('Chapisha') && !ln.includes('Pakua') && !ln.includes('Funga') && !ln.includes('Futa'));

    const joinedLower = rawLines.join(' ').toLowerCase();
    let docHeader = 'SHULE YA SEKONDARI SANGABUYE';
    if (joinedLower.includes('risiti') || joinedLower.includes('malipo') || joinedLower.includes('tzs')) {
      docHeader = 'SANGABUYE SIS - RISITI YA MALIPO';
    } else if (joinedLower.includes('matokeo') || joinedLower.includes('division') || joinedLower.includes('wastani') || joinedLower.includes('ripoti ya muhula')) {
      docHeader = 'SANGABUYE SIS - TAARIFA YA MATOKEO';
    } else if (joinedLower.includes('mshahara') || joinedLower.includes('salary') || joinedLower.includes('net pay')) {
      docHeader = 'SANGABUYE SIS - HATI YA MSHAHARA';
    } else if (joinedLower.includes('kibali') || joinedLower.includes('permit')) {
      docHeader = 'SANGABUYE SIS - KIBALI CHA MTIHANI';
    } else if (joinedLower.includes('lib-') || joinedLower.includes('barcode') || joinedLower.includes('rafu') || joinedLower.includes('maktaba') || joinedLower.includes('kitabu')) {
      docHeader = 'SANGABUYE SIS - STIKA YA KITABU / MAKTABA';
    }

    const keyLines = rawLines
      .filter(ln => !ln.includes('JAMHURI YA MUUNGANO') && !ln.includes('OFISI YA RAIS') && !ln.includes('S.L.P 11898'))
      .slice(0, 6);

    return docHeader + ' | ' + (keyLines.join(' | ') || document.title);
  }

  function applyQrToImgElement(img, payload) {
    img.dataset.sgbQrState = 'loading';
    img.alt = 'QR: ' + payload.slice(0, 50);
    if (!img.style.width && !img.getAttribute('width')) img.style.width = '64px';
    if (!img.style.height && !img.getAttribute('height')) img.style.height = '64px';
    img.style.objectFit = 'contain';

    img.onerror = function() {
      if (this.dataset.sgbQrState === 'loading') {
        this.dataset.sgbQrState = 'backup';
        this.src = buildBackupQrUrl(payload);
      } else {
        this.onerror = null;
        this.dataset.sgbQrState = 'svg';
        this.src = buildInstantSvgBadge(payload);
      }
    };
    img.onload = function() {
      this.dataset.sgbQrState = 'ok';
    };
    img.src = buildPrimaryQrUrl(payload);
  }

  function patchSgbQrHelper() {
    if (typeof SGB !== 'undefined') {
      SGB.qrImg = function(text) {
        return buildPrimaryQrUrl(text);
      };
    }
  }
  patchSgbQrHelper();
  setInterval(patchSgbQrHelper, 400);

  function scanAndFixBrokenQrs() {
    document.querySelectorAll('img').forEach(img => {
      if (img.dataset.sgbQrState) return;
      const src = String(img.getAttribute('src') || '');
      const alt = String(img.getAttribute('alt') || '');
      if (src.includes('hm_stamp') || src.includes('logo') || src.includes('app_icon')) return;

      const isDeadQrHost = src.includes('googleapis.com') || src.includes('cht=qr') || src === 'https://qrserver.com' || src.startsWith('https://qrserver.com?');
      const isBrokenImg = img.complete && img.naturalWidth === 0 && src.length > 0 && !src.startsWith('data:');
      const isEmptyQrImg = (!src || src === '#' || src === 'undefined') && (alt.toLowerCase().includes('qr') || img.className.toLowerCase().includes('qr'));

      if (isDeadQrHost || isBrokenImg || isEmptyQrImg) {
        const payload = extractContextualDocumentPayload(img);
        applyQrToImgElement(img, payload);
      }
    });
  }

  const obs = new MutationObserver(scanAndFixBrokenQrs);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    scanAndFixBrokenQrs();
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
      scanAndFixBrokenQrs();
    });
  }
  setInterval(scanAndFixBrokenQrs, 900);
})();

