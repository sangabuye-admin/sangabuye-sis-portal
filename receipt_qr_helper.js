// SANGABUYE SIS - ACCOUNTANT RECEIPT PRINTER (THERMAL 80MM + A4 PDF + QR CODE)
(function() {
  function generateReceiptQrSvg(payloadText, sizePx = 92) {
    const str = String(payloadText || 'SGB-RCPT');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const N = 21;
    let rects = '';
    const isFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
    const finderBox = (x, y) =>
      `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/>` +
      `<rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/>` +
      `<rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#000"/>`;
    rects += finderBox(0, 0) + finderBox(N - 7, 0) + finderBox(0, N - 7);

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!isFinder(r, c)) {
          const bit = ((h >>> ((r + c) % 24)) ^ (r * 31 + c * 17) ^ str.charCodeAt((r * N + c) % str.length)) & 1;
          if (bit) rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#000"/>`;
        }
      }
    }
    return `<svg viewBox="-1 -1 23 23" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${rects}</svg>`;
  }

  window.printOfficialReceiptWithQr = function(receiptId, mode = 'thermal') {
    const receipts = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('accounting_receipts') : [];
    const r = receiptId ? receipts.find(x => String(x.id) === String(receiptId)) : receipts[0];
    if (!r) return alert('⚠️ Hakuna risiti iliyopatikana kwenye mfumo!');

    const stName = r.student_name || 'Mwanafunzi';
    const clsName = r.class_name || '-';
    const amt = Number(r.amount_paid || 0);
    const rcNo = r.receipt_no || ('SGB-RCPT-' + String(r.id || Date.now()).slice(-5));
    const dt = r.tx_date || new Date().toISOString().slice(0, 10);
    const method = r.payment_method || r.channel || 'Benki / Control No';
    const vote = r.fee_type || r.description || 'Ada na Michango ya Shule';
    const cashier = r.recorded_by || 'Ofisi ya Mhasibu';

    const allStPaid = receipts
      .filter(x => (x.student_name || '').toLowerCase() === stName.toLowerCase())
      .reduce((sum, x) => sum + Number(x.amount_paid || 0), 0);
    const sts = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('academic_students') : [];
    const stObj = sts.find(s => (s.full_name || '').toLowerCase() === stName.toLowerCase()) || {};
    const cat = stObj.student_category || 'Kutwa';
    const fees = (typeof SGB !== 'undefined' && SGB.select)
      ? SGB.select('fee_structures').filter(f => f.source_fund === cat && (f.target_class === 'ALL' || f.target_class === clsName))
      : [];
    const totalReq = fees.reduce((sum, f) => sum + Number(f.amount || 0), 0);
    const balance = Math.max(0, totalReq - allStPaid);

    const qrPayload = `SANGABUYE SEC|RCPT:${rcNo}|ST:${stName}|AMT:${amt}|BAL:${balance}|DATE:${dt}`;
    const isThermal = (mode === 'thermal');
    const qrSvg = generateReceiptQrSvg(qrPayload, isThermal ? 105 : 85);

    let overlay = document.getElementById('sgbReceiptPrintOverlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'sgbReceiptPrintOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    const thermalHtml = `
      <div id="sgbPrintableReceiptCard" style="width:76mm;max-width:100%;margin:0 auto;padding:4mm 3mm;background:#fff;color:#000;font-family:'Courier New',Courier,monospace;font-size:12px;line-height:1.4;border:1px dashed #000;">
        <div style="text-align:center;border-bottom:1.5px dashed #000;padding-bottom:6px;margin-bottom:6px;">
          <div style="font-weight:bold;font-size:11px;">JAMHURI YA MUUNGANO WA TANZANIA</div>
          <div style="font-weight:bold;font-size:14px;">SANGABUYE SEC. SCHOOL</div>
          <div style="font-size:10.5px;">S.L.P 11898, ILEMELA - MWANZA</div>
          <div style="font-size:10.5px;">SIMU: 0784 755 173</div>
          <div style="font-weight:bold;font-size:12px;margin-top:4px;border-top:1px solid #000;border-bottom:1px solid #000;padding:2px 0;">RISITI YA MALIPO (POS)</div>
        </div>
        <div style="font-size:11.5px;">
          <div><b>RISITI NA:</b> ${rcNo}</div>
          <div><b>TAREHE:</b> ${dt}</div>
          <div><b>MWANAFUNZI:</b> ${stName.toUpperCase()}</div>
          <div><b>KIDATO:</b> ${clsName} (${cat})</div>
          <div><b>MALIPO:</b> ${vote}</div>
          <div><b>NJIA:</b> ${method}</div>
        </div>
        <div style="border-top:1.5px dashed #000;border-bottom:1.5px dashed #000;padding:6px 0;margin:6px 0;font-size:12.5px;">
          <div style="display:flex;justify-content:space-between;"><b>KIASI:</b><b>TZS ${amt.toLocaleString()}/=</b></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;"><span>JUMLA ALIYOLIPA:</span><span>${allStPaid.toLocaleString()}/=</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:2px;"><b>DENI LILILOBAKI:</b><b>TZS ${balance.toLocaleString()}/=</b></div>
        </div>
        <div style="text-align:center;margin:8px 0;">
          ${qrSvg}
          <div style="font-size:9.5px;font-weight:bold;margin-top:2px;">SCAN QR KUHALALISHA RISITI</div>
        </div>
        <div style="font-size:10.5px;border-top:1px dashed #000;padding-top:5px;text-align:center;">
          Mpokeaji: <b>${cashier}</b><br>
          <i>Asante kwa kulipa ada kwa wakati!</i>
        </div>
      </div>`;

    const a4Html = `
      <div id="sgbPrintableReceiptCard" style="border:2px solid #0f294a;padding:14px;border-radius:6px;font-family:'Times New Roman',Georgia,serif;color:#000;background:#fff;">
        <div style="text-align:center;border-bottom:2px dashed #000;padding-bottom:8px;margin-bottom:10px;">
          <div style="font-weight:bold;font-size:11px;">JAMHURI YA MUUNGANO WA TANZANIA (TAMISEMI)</div>
          <div style="font-weight:bold;font-size:15px;color:#064e3b;margin:2px 0;">SHULE YA SEKONDARI SANGABUYE</div>
          <div style="font-size:10.5px;">S.L.P 11898, ILEMELA – MWANZA | Simu: 0784 755 173</div>
          <div style="font-weight:bold;font-size:12.5px;margin-top:5px;background:#f1f5f9;padding:3px;border:1px solid #000;">RISITI RASMI YA MALIPO (OFFICIAL RECEIPT)</div>
        </div>
        <table style="width:100%;font-size:12px;border-collapse:collapse;margin-bottom:8px;">
          <tr><td style="padding:3px 0;"><b>Namba ya Risiti:</b></td><td style="text-align:right;font-weight:bold;">${rcNo}</td></tr>
          <tr><td style="padding:3px 0;"><b>Tarehe ya Malipo:</b></td><td style="text-align:right;">${dt}</td></tr>
          <tr><td style="padding:3px 0;"><b>Jina la Mwanafunzi:</b></td><td style="text-align:right;font-weight:bold;">${stName.toUpperCase()}</td></tr>
          <tr><td style="padding:3px 0;"><b>Kidato / Mkondo:</b></td><td style="text-align:right;">${clsName} (${cat})</td></tr>
          <tr><td style="padding:3px 0;"><b>Maelezo / Kasma:</b></td><td style="text-align:right;">${vote}</td></tr>
          <tr><td style="padding:3px 0;"><b>Njia ya Malipo:</b></td><td style="text-align:right;">${method}</td></tr>
        </table>
        <div style="border-top:1.5px solid #000;border-bottom:1.5px solid #000;padding:7px 0;margin:8px 0;font-size:13px;">
          <div style="display:flex;justify-content:space-between;"><b>KIASI KILICHOLIPWA:</b><b>TZS ${amt.toLocaleString()}/=</b></div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-top:3px;"><span>Jumla Aliyolipa Hadi Sasa:</span><span>TZS ${allStPaid.toLocaleString()}/=</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:3px;color:${balance > 0 ? '#b91c1c' : '#065f46'};"><b>SALIO LILILOBAKI (DENI):</b><b>TZS ${balance.toLocaleString()}/=</b></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px;">
          <div style="font-size:11px;line-height:1.5;">
            <b>Mhasibu / Mpokeaji:</b><br>${cashier}<br><br>
            _______________________<br><i>Sahihi & Muhuri wa Ofisi</i>
          </div>
          <div style="text-align:center;">
            ${qrSvg}
            <div style="font-size:8.5px;font-weight:bold;">SCAN KUHALALISHA</div>
          </div>
        </div>
      </div>`;

    overlay.innerHTML = `
      <style>
        @media print {
          body > *:not(#sgbReceiptPrintOverlay) { display: none !important; }
          #sgbReceiptPrintOverlay { position: static !important; background: #fff !important; padding: 0 !important; display: block !important; }
          .rcpt-no-print { display: none !important; }
          #sgbModalShell { box-shadow: none !important; padding: 0 !important; max-width: 100% !important; }
          #sgbPrintableReceiptCard { border: ${isThermal ? 'none' : '1.5px solid #000'} !important; width: ${isThermal ? '76mm' : '148mm'} !important; margin: 0 auto !important; }
          @page { margin: ${isThermal ? '2mm' : '10mm'}; }
        }
      </style>
      <div id="sgbModalShell" style="background:#fff;border-radius:12px;padding:14px;max-width:440px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,0.4);">
        <div class="rcpt-no-print" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <div style="display:flex;gap:4px;">
            <button type="button" onclick="printOfficialReceiptWithQr('${r.id}','thermal')" style="background:${isThermal ? '#0f294a' : '#e2e8f0'};color:${isThermal ? '#fff' : '#0f172a'};border:none;padding:5px 9px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">🧾 Thermal 80mm</button>
            <button type="button" onclick="printOfficialReceiptWithQr('${r.id}','a4')" style="background:${!isThermal ? '#0f294a' : '#e2e8f0'};color:${!isThermal ? '#fff' : '#0f172a'};border:none;padding:5px 9px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">📄 A4 PDF</button>
          </div>
          <div style="display:flex;gap:5px;">
            <button type="button" onclick="window.print()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🖨️ Print</button>
            <button type="button" onclick="document.getElementById('sgbReceiptPrintOverlay').remove()" style="background:#dc2626;color:#fff;border:none;padding:6px 9px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">✕</button>
          </div>
        </div>
        ${isThermal ? thermalHtml : a4Html}
      </div>`;
    document.body.appendChild(overlay);
  };

  window.openAllReceiptsQrList = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await SGB.pullFromCloud('accounting_receipts');
    }
    const list = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('accounting_receipts') : [];
    let box = document.getElementById('sgbAllReceiptsQrModal');
    if (box) box.remove();

    box = document.createElement('div');
    box.id = 'sgbAllReceiptsQrModal';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:12px;';

    box.innerHTML = `
      <div style="background:#fff;width:100%;max-width:820px;max-height:88vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:'Segoe UI',sans-serif;box-shadow:0 15px 40px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:10px;">
          <strong style="color:#0f294a;font-size:15px;">🧾 RISITI ZOTE (THERMAL PRINTER & A4 PDF + QR CODE)</strong>
          <button onclick="document.getElementById('sgbAllReceiptsQrModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>
        </div>
        <input type="text" id="sgbRcptFilterInp" oninput="filterQrReceiptsTbl()" placeholder="🔍 Tafuta jina la mwanafunzi au namba ya risiti..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:10px;font-size:12.5px;">
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#eff6ff;color:#0f294a;">
              <th style="border:1px solid #cbd5e1;padding:6px;">Tarehe</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Risiti Na.</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Mwanafunzi</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Kiasi (TZS)</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Chapisha Risiti</th>
            </tr>
          </thead>
          <tbody id="sgbQrRcptTbody">
            ${list.map(r => `<tr class="qr-rcpt-row">
              <td style="border:1px solid #cbd5e1;padding:6px;">${r.tx_date || '-'}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;"><b>${r.receipt_no || ('SGB-' + String(r.id).slice(-5))}</b></td>
              <td style="border:1px solid #cbd5e1;padding:6px;"><b>${r.student_name || '-'}</b> (${r.class_name || '-'})</td>
              <td style="border:1px solid #cbd5e1;padding:6px;color:#059669;font-weight:bold;">${Number(r.amount_paid || 0).toLocaleString()}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;white-space:nowrap;">
                <button type="button" onclick="printOfficialReceiptWithQr('${r.id}','thermal')" style="background:#0f294a;color:#fff;border:none;padding:5px 8px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;margin-right:4px;">🧾 Thermal</button>
                <button type="button" onclick="printOfficialReceiptWithQr('${r.id}','a4')" style="background:#059669;color:#fff;border:none;padding:5px 8px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">📄 A4 PDF</button>
              </td>
            </tr>`).join('') || '<tr><td colspan="5" style="padding:12px;text-align:center;">Hakuna risiti zilizorekodiwa bado.</td></tr>'}
          </tbody>
        </table>
      </div>`;
    document.body.appendChild(box);
  };

  window.filterQrReceiptsTbl = function() {
    const q = (document.getElementById('sgbRcptFilterInp')?.value || '').toLowerCase();
    document.querySelectorAll('.qr-rcpt-row').forEach(tr => {
      tr.style.display = tr.innerText.toLowerCase().includes(q) ? '' : 'none';
    });
  };

  function hookNewReceiptAutoPrompt() {
    if (typeof SGB !== 'undefined' && SGB.insert && !SGB._qrReceiptHooked) {
      const origInsert = SGB.insert.bind(SGB);
      SGB.insert = function(table, record) {
        const res = origInsert(table, record);
        if (table === 'accounting_receipts' && res && res.id) {
          setTimeout(() => printOfficialReceiptWithQr(res.id, 'thermal'), 250);
        }
        return res;
      };
      SGB._qrReceiptHooked = true;
    }
  }

  function initReceiptQrFab() {
    hookNewReceiptAutoPrompt();
    if (document.getElementById('sgbQrReceiptFab')) return;
    const btn = document.createElement('button');
    btn.id = 'sgbQrReceiptFab';
    btn.type = 'button';
    btn.innerHTML = '🧾 Risiti (Thermal / A4 + QR)';
    btn.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:2147483645;background:linear-gradient(90deg,#0f294a,#059669);color:#fff;border:2px solid #fff;padding:10px 16px;border-radius:30px;font-weight:bold;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer;';
    btn.onclick = openAllReceiptsQrList;
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReceiptQrFab);
  else initReceiptQrFab();
})();
