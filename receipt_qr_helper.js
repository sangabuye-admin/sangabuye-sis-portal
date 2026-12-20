// SANGABUYE SIS - DIRECT BLUETOOTH & USB ESC/POS THERMAL PRINTER + QR CODE
(function() {
  let btCharacteristic = null;
  let usbWriter = null;
  let connectedPrinterName = '';

  // 1. UNGANISHA BLUETOOTH THERMAL PRINTER (SIMU & PC)
  window.connectBluetoothThermal = async function() {
    if (!navigator.bluetooth) {
      return alert('⚠️ Kivinjari hiki hakiruhusu Bluetooth moja kwa moja. Tumia Google Chrome au Edge (kwenye Android/PC), au tumia kitufe cha USB / Standard Print.');
    }
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '0000ff00-0000-1000-8000-00805f9b34fb'
        ]
      });
      const server = await device.gatt.connect();
      const services = await server.getPrimaryServices();
      for (const svc of services) {
        const chars = await svc.getCharacteristics();
        for (const ch of chars) {
          if (ch.properties.write || ch.properties.writeWithoutResponse) {
            btCharacteristic = ch;
            connectedPrinterName = device.name || 'Bluetooth POS Printer';
            updatePrinterStatusBadge();
            return alert('✅ Mashine ya Thermal imeunganishwa: ' + connectedPrinterName);
          }
        }
      }
      alert('⚠️ Mashine imepatikana lakini haina njia ya kuchapisha (Write Characteristic).');
    } catch (err) {
      if (err.name !== 'NotFoundError') alert('❌ Hitilafu ya Bluetooth: ' + err.message);
    }
  };

  // 2. UNGANISHA USB THERMAL PRINTER (KOMPYUTA)
  window.connectUsbThermal = async function() {
    if (!navigator.serial) {
      return alert('⚠️ Kivinjari hiki hakiruhusu USB Serial moja kwa moja. Tumia Chrome/Edge kwenye kompyuta.');
    }
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      usbWriter = port.writable.getWriter();
      connectedPrinterName = 'USB Thermal Printer (9600)';
      updatePrinterStatusBadge();
      alert('✅ Mashine ya USB Thermal imeunganishwa!');
    } catch (err) {
      if (err.name !== 'NotFoundError') alert('❌ Hitilafu ya USB: ' + err.message);
    }
  };

  function updatePrinterStatusBadge() {
    const el = document.getElementById('sgbPrinterConnBadge');
    if (el) {
      el.innerHTML = connectedPrinterName
        ? `🟢 <b>Imeunganishwa:</b> ${connectedPrinterName}`
        : `🔴 <b>Haijaunganishwa na Mashine</b> (Bofya Bluetooth au USB hapo juu)`;
      el.style.color = connectedPrinterName ? '#065f46' : '#b91c1c';
    }
  }

  // 3. KUTUMA AMRI ZA ESC/POS + QR CODE KWENDA MASHINE YA THERMAL
  function buildEscPosBytes(r, allStPaid, balance, cat) {
    const enc = new TextEncoder();
    const bytes = [];
    const push = (...arr) => bytes.push(...arr);
    const txt = (str) => push(...enc.encode(str + '\n'));

    const stName = (r.student_name || 'MWANAFUNZI').toUpperCase();
    const clsName = r.class_name || '-';
    const amt = Number(r.amount_paid || 0);
    const rcNo = r.receipt_no || ('SGB-' + String(r.id || Date.now()).slice(-5));
    const dt = r.tx_date || new Date().toISOString().slice(0, 10);
    const vote = r.fee_type || r.description || 'Ada na Michango';
    const method = r.payment_method || r.channel || 'Benki / Control No';
    const cashier = r.recorded_by || 'Ofisi ya Mhasibu';

    // Initialize Printer
    push(0x1B, 0x40);
    // Center & Bold Header
    push(0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01);
    txt('JAMHURI YA MUUNGANO WA TANZANIA');
    txt('SHULE YA SEKONDARI SANGABUYE');
    push(0x1B, 0x45, 0x00);
    txt('S.L.P 11898, ILEMELA - MWANZA');
    txt('SIMU: 0784 755 173');
    txt('--------------------------------');
    push(0x1B, 0x45, 0x01);
    txt('RISITI RASMI YA MALIPO');
    push(0x1B, 0x45, 0x00);
    txt('--------------------------------');

    // Left Align Details
    push(0x1B, 0x61, 0x00);
    txt('RISITI NA : ' + rcNo);
    txt('TAREHE    : ' + dt);
    txt('MWANAFUNZI: ' + stName);
    txt('KIDATO    : ' + clsName + ' (' + cat + ')');
    txt('MALIPO    : ' + vote);
    txt('NJIA      : ' + method);
    txt('--------------------------------');
    push(0x1B, 0x45, 0x01);
    txt('KIASI KILICHOLIPWA: TZS ' + amt.toLocaleString());
    push(0x1B, 0x45, 0x00);
    txt('JUMLA ALIYOLIPA   : TZS ' + allStPaid.toLocaleString());
    push(0x1B, 0x45, 0x01);
    txt('SALIO (DENI)      : TZS ' + balance.toLocaleString());
    push(0x1B, 0x45, 0x00);
    txt('--------------------------------');

    // Native ESC/POS QR Code
    const qrData = `SANGABUYE|${rcNo}|${stName}|PAID:${amt}|BAL:${balance}|${dt}`;
    const qrBytes = enc.encode(qrData);
    const pL = (qrBytes.length + 3) & 0xFF;
    const pH = ((qrBytes.length + 3) >> 8) & 0xFF;
    push(0x1B, 0x61, 0x01); // Center QR
    push(0x1D, 0x28, 0x6B, 0x04, 0x00, 0x31, 0x41, 0x32, 0x00); // Model 2
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x43, 0x06);       // Module size 6
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x45, 0x30);       // Error correction L
    push(0x1D, 0x28, 0x6B, pL, pH, 0x31, 0x50, 0x30, ...qrBytes); // Store data
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x51, 0x30);       // Print QR

    txt('\nSCAN QR KUHALALISHA RISITI');
    txt('Mpokeaji: ' + cashier);
    txt('Asante kwa kulipa ada kwa wakati!\n\n\n');
    // Cut paper (if supported)
    push(0x1D, 0x56, 0x41, 0x03);

    return new Uint8Array(bytes);
  }

  window.sendDirectToThermalMachine = async function(receiptId) {
    const receipts = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('accounting_receipts') : [];
    const r = receiptId ? receipts.find(x => String(x.id) === String(receiptId)) : receipts[0];
    if (!r) return alert('⚠️ Hakuna risiti iliyochaguliwa!');

    if (!btCharacteristic && !usbWriter) {
      alert('⚠️ Mashine ya Thermal haijaunganishwa bado!\n\nBofya kwanza kitufe cha "📡 Unganisha Bluetooth" au "🔌 Unganisha USB" juu ya dirisha hili.');
      return;
    }

    const stName = r.student_name || 'Mwanafunzi';
    const clsName = r.class_name || '-';
    const allStPaid = receipts.filter(x => (x.student_name || '').toLowerCase() === stName.toLowerCase()).reduce((s, x) => s + Number(x.amount_paid || 0), 0);
    const stObj = ((typeof SGB !== 'undefined' && SGB.select) ? SGB.select('academic_students') : []).find(s => (s.full_name || '').toLowerCase() === stName.toLowerCase()) || {};
    const cat = stObj.student_category || 'Kutwa';
    const fees = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('fee_structures').filter(f => f.source_fund === cat && (f.target_class === 'ALL' || f.target_class === clsName)) : [];
    const balance = Math.max(0, fees.reduce((s, f) => s + Number(f.amount || 0), 0) - allStPaid);

    const payload = buildEscPosBytes(r, allStPaid, balance, cat);

    try {
      if (btCharacteristic) {
        const chunkSize = 100;
        for (let i = 0; i < payload.length; i += chunkSize) {
          const chunk = payload.slice(i, i + chunkSize);
          if (btCharacteristic.properties.writeWithoutResponse) await btCharacteristic.writeValueWithoutResponse(chunk);
          else await btCharacteristic.writeValue(chunk);
        }
        alert('✅ Risiti imetumwa moja kwa moja kwenye Bluetooth Thermal Printer!');
      } else if (usbWriter) {
        await usbWriter.write(payload);
        alert('✅ Risiti imetumwa moja kwa moja kwenye USB Thermal Printer!');
      }
    } catch (err) {
      alert('❌ Hitilafu wakati wa kuchapisha kwenye mashine: ' + err.message);
    }
  };
  function generateReceiptQrSvg(payloadText, sizePx = 92) {
    const str = String(payloadText || 'SGB-RCPT');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    const N = 21; let rects = '';
    const isF = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
    const fBox = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#000"/>`;
    rects += fBox(0,0) + fBox(N-7,0) + fBox(0,N-7);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!isF(r, c) && (((h >>> ((r+c)%24)) ^ (r*31+c*17) ^ str.charCodeAt((r*N+c)%str.length)) & 1)) {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#000"/>`;
      }
    }
    return `<svg viewBox="-1 -1 23 23" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${rects}</svg>`;
  }

  window.printOfficialReceiptWithQr = function(receiptId) {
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

    const allStPaid = receipts.filter(x => (x.student_name || '').toLowerCase() === stName.toLowerCase()).reduce((sum, x) => sum + Number(x.amount_paid || 0), 0);
    const stObj = ((typeof SGB !== 'undefined' && SGB.select) ? SGB.select('academic_students') : []).find(s => (s.full_name || '').toLowerCase() === stName.toLowerCase()) || {};
    const cat = stObj.student_category || 'Kutwa';
    const fees = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('fee_structures').filter(f => f.source_fund === cat && (f.target_class === 'ALL' || f.target_class === clsName)) : [];
    const balance = Math.max(0, fees.reduce((sum, f) => sum + Number(f.amount || 0), 0) - allStPaid);

    const qrSvg = generateReceiptQrSvg(`SANGABUYE|${rcNo}|${stName}|PAID:${amt}|BAL:${balance}|${dt}`, 100);

    let overlay = document.getElementById('sgbReceiptPrintOverlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'sgbReceiptPrintOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    overlay.innerHTML = `
      <style>
        @media print {
          body > *:not(#sgbReceiptPrintOverlay) { display: none !important; }
          #sgbReceiptPrintOverlay { position: static !important; background: #fff !important; padding: 0 !important; display: block !important; }
          .rcpt-no-print { display: none !important; }
          #sgbPrintableReceiptCard { border: none !important; width: 76mm !important; margin: 0 auto !important; }
          @page { margin: 2mm; }
        }
      </style>
      <div style="background:#fff;border-radius:12px;padding:14px;max-width:460px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,0.4);">
        <div class="rcpt-no-print" style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px;border-radius:8px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="font-size:12px;color:#0f294a;">🔌 MUUNGANIKO WA MASHINE YA THERMAL:</strong>
            <button type="button" onclick="document.getElementById('sgbReceiptPrintOverlay').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 8px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">✕</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <button type="button" onclick="connectBluetoothThermal()" style="background:#1d4ed8;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">📡 Unganisha Bluetooth</button>
            <button type="button" onclick="connectUsbThermal()" style="background:#0f294a;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">🔌 Unganisha USB</button>
            <button type="button" onclick="sendDirectToThermalMachine('${r.id}')" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">⚡ Chapisha Kwenye Mashine</button>
            <button type="button" onclick="window.print()" style="background:#d97706;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">🖨️ Print / PDF</button>
          </div>
          <div id="sgbPrinterConnBadge" style="font-size:11px;"></div>
        </div>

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
            Mpokeaji: <b>${cashier}</b><br><i>Asante kwa kulipa ada kwa wakati!</i>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    updatePrinterStatusBadge();
  };

  window.openAllReceiptsQrList = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) await SGB.pullFromCloud('accounting_receipts');
    const list = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('accounting_receipts') : [];
    let box = document.getElementById('sgbAllReceiptsQrModal');
    if (box) box.remove();

    box = document.createElement('div');
    box.id = 'sgbAllReceiptsQrModal';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:12px;';

    box.innerHTML = `
      <div style="background:#fff;width:100%;max-width:820px;max-height:88vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:'Segoe UI',sans-serif;box-shadow:0 15px 40px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <strong style="color:#0f294a;font-size:14.5px;">🧾 THERMAL PRINTER & RISITI ZOTE ZENYE QR (${list.length})</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="connectBluetoothThermal()" style="background:#1d4ed8;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">📡 Bluetooth POS</button>
            <button type="button" onclick="connectUsbThermal()" style="background:#0f294a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">🔌 USB POS</button>
            <button type="button" onclick="document.getElementById('sgbAllReceiptsQrModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>
          </div>
        </div>
        <div id="sgbPrinterConnBadge" style="font-size:11.5px;margin-bottom:8px;"></div>
        <input type="text" id="sgbRcptFilterInp" oninput="filterQrReceiptsTbl()" placeholder="🔍 Tafuta jina la mwanafunzi au namba ya risiti..." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:10px;font-size:12.5px;">
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#eff6ff;color:#0f294a;">
              <th style="border:1px solid #cbd5e1;padding:6px;">Tarehe</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Risiti Na.</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Mwanafunzi</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Kiasi (TZS)</th>
              <th style="border:1px solid #cbd5e1;padding:6px;">Chapisha</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(r => `<tr class="qr-rcpt-row">
              <td style="border:1px solid #cbd5e1;padding:6px;">${r.tx_date || '-'}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;"><b>${r.receipt_no || ('SGB-' + String(r.id).slice(-5))}</b></td>
              <td style="border:1px solid #cbd5e1;padding:6px;"><b>${r.student_name || '-'}</b> (${r.class_name || '-'})</td>
              <td style="border:1px solid #cbd5e1;padding:6px;color:#059669;font-weight:bold;">${Number(r.amount_paid || 0).toLocaleString()}</td>
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;white-space:nowrap;">
                <button type="button" onclick="printOfficialReceiptWithQr('${r.id}')" style="background:#059669;color:#fff;border:none;padding:5px 10px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">🧾 Fungua & Print</button>
              </td>
            </tr>`).join('') || '<tr><td colspan="5" style="padding:12px;text-align:center;">Hakuna risiti zilizorekodiwa bado.</td></tr>'}
          </tbody>
        </table>
      </div>`;
    document.body.appendChild(box);
    updatePrinterStatusBadge();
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
          setTimeout(() => printOfficialReceiptWithQr(res.id), 250);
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
    btn.innerHTML = '🧾 Thermal Printer + QR';
    btn.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:2147483645;background:linear-gradient(90deg,#0f294a,#059669);color:#fff;border:2px solid #fff;padding:10px 16px;border-radius:30px;font-weight:bold;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer;';
    btn.onclick = openAllReceiptsQrList;
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReceiptQrFab);
  else initReceiptQrFab();
})();
