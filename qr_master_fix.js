// SANGABUYE SIS - CONTEXT-AWARE QR CODE GENERATOR (PAYMENT, RESULTS, SALARY SLIP, LIBRARY & PERMITS)
(function() {
  const QR_SERVICE_URL = 'https://qrserver.com';

  function buildQrImageUrl(payloadText) {
    const clean = String(payloadText || 'SHULE YA SEKONDARI SANGABUYE - HATI HALALI').trim().slice(0, 450);
    return QR_SERVICE_URL + encodeURIComponent(clean);
  }

  // Soma data halisi kutoka kwenye risiti, ripoti ya matokeo, salary slip au kibali kilichozunguka picha ya QR
  function extractContextualDocumentPayload(imgEl) {
    const src = String(imgEl.getAttribute('src') || '');

    // 1. Kama picha ya zamani ya Google Charts tayari ilikuwa na data ya hati kwenye ?chl= au ?data=
    try {
      const parsed = new URL(src, window.location.origin);
      const existingData = parsed.searchParams.get('chl') || parsed.searchParams.get('data');
      if (existingData && existingData.trim().length > 4) {
        return existingData.trim();
      }
    } catch (e) {}

    // 2. Soma maandishi halisi ya kadi/hati ambamo QR hiyo imekaa (Risiti, Matokeo, Salary Slip, Kibali, Maktaba)
    const container = imgEl.closest('#printableReceipt, #l15PrintableDoc, .receipt-box, .report-card, .slip-box, .permit-card, .panel, div[style*="border"]') || imgEl.parentElement?.parentElement || document.body;
    const rawLines = String(container?.innerText || '')
      .split('\n')
      .map(ln => ln.replace(/\s+/g, ' ').trim())
      .filter(ln => ln.length > 2 && !ln.includes('Chapisha') && !ln.includes('Pakua') && !ln.includes('Funga'));

    // Tambua aina ya hati na chukua mistari muhimu zaidi (Jina, Kiasi/Alama, Risiti/PREM, Tarehe)
    const fullTextLower = rawLines.join(' ').toLowerCase();
    let docHeader = 'SHULE YA SEKONDARI SANGABUYE';
    if (fullTextLower.includes('risiti') || fullTextLower.includes('malipo') || fullTextLower.includes('tzs')) {
      docHeader = 'SANGABUYE SIS - RISITI YA MALIPO';
    } else if (fullTextLower.includes('matokeo') || fullTextLower.includes('division') || fullTextLower.includes('wastani') || fullTextLower.includes('ripoti ya muhula')) {
      docHeader = 'SANGABUYE SIS - TAARIFA YA MATOKEO';
    } else if (fullTextLower.includes('mshahara') || fullTextLower.includes('salary') || fullTextLower.includes('net pay')) {
      docHeader = 'SANGABUYE SIS - HATI YA MSHAHARA';
    } else if (fullTextLower.includes('kibali') || fullTextLower.includes('permit')) {
      docHeader = 'SANGABUYE SIS - KIBALI CHA MTIHANI';
    } else if (fullTextLower.includes('cheti') || fullTextLower.includes('kuhitimu')) {
      docHeader = 'SANGABUYE SIS - CHETI CHA KUHITIMU';
    } else if (fullTextLower.includes('maktaba') || fullTextLower.includes('kitabu')) {
      docHeader = 'SANGABUYE SIS - HATI YA MAKTABA';
    }

    const keyLines = rawLines
      .filter(ln => !ln.includes('JAMHURI YA MUUNGANO') && !ln.includes('OFISI YA RAIS') && !ln.includes('S.L.P 11898'))
      .slice(0, 7);

    return docHeader + '\n' + (keyLines.join(' | ') || document.title);
  }

  // Sasisha SGB.qrImg() ili moduli zote zitumie kiungo kipya chenye taarifa kamili
  function patchSgbQrFunction() {
    if (typeof SGB !== 'undefined') {
      SGB.qrImg = function(text) {
        return buildQrImageUrl(text);
      };
    }
  }
  patchSgbQrFunction();
  setInterval(patchSgbQrFunction, 400);

  // Rekebisha picha zote za QR zilizovunjika na uzipe taarifa halisi za hati husika
  function fixBrokenQrImagesWithContext() {
    document.querySelectorAll('img').forEach(img => {
      if (img.dataset.sgbContextQrDone === '1') return;

      const src = String(img.getAttribute('src') || '');
      const alt = String(img.getAttribute('alt') || '');
      if (src.includes('hm_stamp') || src.includes('logo') || src.includes('app_icon')) return;

      const isOldGoogleQr = src.includes('googleapis.com') || src.includes('cht=qr');
      const isBrokenQr = (alt.toLowerCase().includes('qr') || src.toLowerCase().includes('qr')) && img.complete && img.naturalWidth === 0;
      const isAnyBrokenDocImg = img.complete && img.naturalWidth === 0 && src.length > 0 && !src.startsWith('data:');

      if (isOldGoogleQr || isBrokenQr || isAnyBrokenDocImg) {
        const docPayload = extractContextualDocumentPayload(img);
        img.dataset.sgbContextQrDone = '1';
        img.alt = 'QR Code: ' + docPayload.slice(0, 60);
        img.src = buildQrImageUrl(docPayload);
      }
    });
  }

  const obs = new MutationObserver(fixBrokenQrImagesWithContext);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    fixBrokenQrImagesWithContext();
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
      fixBrokenQrImagesWithContext();
    });
  }
  setInterval(fixBrokenQrImagesWithContext, 1000);
})();
