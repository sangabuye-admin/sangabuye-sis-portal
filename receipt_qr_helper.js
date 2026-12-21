// SANGABUYE SIS - REAL CART ITEMS + OFFLINE SCANNABLE QR + THERMAL PRINTER (PC & APK)
(function() {
  let btCharacteristic = null;
  let usbWriter = null;
  let connectedPrinterName = '';
  let capturedScreenCart = [];

  // Daka michango yote iliyomo kwenye kapu la skrini kabla Mhasibu hajahifadhi
  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest('button');
    if (!btn) return;
    const txt = (btn.innerText || '').toLowerCase();
    if (txt.includes('hifadhi') || txt.includes('lipa') || txt.includes('save') || txt.includes('risiti') || txt.includes('kamilisha')) {
      const rows = document.querySelectorAll('#cartBody tr, #basketBody tr, .cart-item-row, table tbody tr');
      const found = [];
      rows.forEach(tr => {
        const tds = tr.querySelectorAll('td');
        if (tds.length >= 2) {
          const col0 = (tds[0].innerText || '').trim();
          const col1 = (tds[1].innerText || '').trim();
          const num1 = Number(col1.replace(/[^0-9]/g, ''));
          const col2 = tds[2] ? Number((tds[2].innerText || '').replace(/[^0-9]/g, '')) : 0;
          if (col0 && col0.length > 2 && !/^(tarehe|na\.|jumla|total|mwanafunzi)/i.test(col0)) {
            if (num1 >= 500 && num1 < 50000000) found.push({ name: col0, amount: num1 });
            else if (col2 >= 500 && col2 < 50000000 && col1.length > 2) found.push({ name: col1, amount: col2 });
          }
        }
      });
      if (found.length > 0) capturedScreenCart = found;
    }
  }, true);

  window.connectBluetoothThermal = async function() {
    if (!navigator.bluetooth) {
      return alert('ℹ️ Kwenye App ya Simu (.APK), chagua mashine juu kwenye "📡 Unganisha Bluetooth Printer" kisha ubofye "⚡ Print Thermal".');
    }
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '0000ff00-0000-1000-8000-00805f9b34fb',
          '0000fee7-0000-1000-8000-00805f9b34fb'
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
      alert('⚠️ Mashine imepatikana lakini haina njia ya kuchapisha.');
    } catch (err) {
      if (err.name !== 'NotFoundError') alert('❌ Hitilafu ya Bluetooth: ' + err.message);
    }
  };

  window.connectUsbThermal = async function() {
    if (!navigator.serial) {
      return alert('ℹ️ USB Serial ni kwa ajili ya kompyuta (Chrome/Edge) pekee.');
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
      if (window.AppInventor) {
        el.innerHTML = '📱 <b>App ya Simu (.APK):</b> Chagua mashine juu, kisha bofya <b>"⚡ Print Thermal"</b>';
        el.style.color = '#065f46';
      } else {
        el.innerHTML = connectedPrinterName
          ? `🟢 <b>Imeunganishwa na Mashine:</b> ${connectedPrinterName}`
          : `🔴 <b>Haijaunganishwa:</b> Bofya <b>"📡 Bluetooth (PC)"</b> au <b>"🔌 USB (PC)"</b>`;
        el.style.color = connectedPrinterName ? '#065f46' : '#b91c1c';
      }
    }
  }

  function extractItemLabel(rec) {
    const ignoreKeys = new Set(['id', 'student_name', 'class_name', 'prem_no', 'receipt_no', 'tx_date', 'created_at', 'updated_at', 'recorded_by', 'payment_method', 'channel', 'amount_paid', 'total_amount', 'balance', 'status']);
    for (const key of ['particulars', 'item_name', 'fee_name', 'fee_type', 'payment_for', 'vote_head', 'category', 'notes', 'remarks', 'description', 'details']) {
      if (rec[key] && String(rec[key]).trim().length > 1) return String(rec[key]).trim();
    }
    for (const [k, v] of Object.entries(rec)) {
      if (!ignoreKeys.has(k) && typeof v === 'string' && v.trim().length > 2 && isNaN(Number(v))) {
        return v.trim();
      }
    }
    return '';
  }

  function getReceiptDataPack(receiptId) {
    const receipts = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('accounting_receipts') : [];
    const r = receiptId ? receipts.find(x => String(x.id) === String(receiptId)) : receipts[0];
    if (!r) return null;

    const stName = r.student_name || 'Mwanafunzi';
    const clsName = r.class_name || '-';
    const rcNo = r.receipt_no || ('SGB-RCPT-' + String(r.id || Date.now()).slice(-5));
    const dt = r.tx_date || new Date().toISOString().slice(0, 10);
    const method = r.payment_method || r.channel || 'Benki / Control No';
    const cashier = r.recorded_by || 'Ofisi ya Mhasibu';

    let basketItems = [];
    const arrField = r.items || r.cart_items || r.cart || r.fees || r.payments;
    if (Array.isArray(arrField) && arrField.length > 0) {
      basketItems = arrField.map(it => ({
        name: it.name || it.item_name || it.fee_type || it.particulars || it.title || extractItemLabel(it) || 'Mchango',
        amount: Number(it.amount || it.amount_paid || it.paid || 0)
      }));
    } else {
      const rTime = r.created_at ? new Date(r.created_at).getTime() : 0;
      const groupRows = receipts.filter(x => {
        if ((x.student_name || '').toLowerCase() !== stName.toLowerCase()) return false;
        if (r.receipt_no && x.receipt_no && String(x.receipt_no) === String(r.receipt_no)) return true;
        if (x.tx_date === dt && rTime && x.created_at) {
          return Math.abs(new Date(x.created_at).getTime() - rTime) <= 15000;
        }
        return String(x.id) === String(r.id);
      });

      const parsedGroup = groupRows.map(x => {
        const lbl = extractItemLabel(x);
        return lbl ? { name: lbl, amount: Number(x.amount_paid || 0) } : null;
      }).filter(Boolean);

      if (parsedGroup.length === 1 && /[,;\n|]/.test(parsedGroup[0].name)) {
        const parts = parsedGroup[0].name.split(/[,;\n|]+/).map(p => p.trim()).filter(Boolean);
        if (parts.length > 1) {
          basketItems = parts.map(p => {
            const m = p.match(/^(.+?)[:\-–=]\s*(?:TZS|TSH)?\s*([0-9,]+)/i);
            return m ? { name: m[1].trim(), amount: Number(m[2].replace(/,/g, '')) } : { name: p, amount: 0 };
          });
        } else {
          basketItems = parsedGroup;
        }
      } else if (parsedGroup.length > 0) {
        basketItems = parsedGroup;
      } else if (capturedScreenCart.length > 0) {
        basketItems = capturedScreenCart;
      } else {
        basketItems = [{ name: 'Malipo ya Shule (' + rcNo + ')', amount: Number(r.amount_paid || 0) }];
      }
    }

    const batchTotal = Number(r.amount_paid || 0) || basketItems.reduce((s, it) => s + Number(it.amount || 0), 0);
    const allStPaid = receipts.filter(x => (x.student_name || '').toLowerCase() === stName.toLowerCase()).reduce((s, x) => s + Number(x.amount_paid || 0), 0);
    const stObj = ((typeof SGB !== 'undefined' && SGB.select) ? SGB.select('academic_students') : []).find(s => (s.full_name || '').toLowerCase() === stName.toLowerCase()) || {};
    const cat = stObj.student_category || 'Kutwa';
    const fees = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('fee_structures').filter(f => f.source_fund === cat && (f.target_class === 'ALL' || f.target_class === clsName)) : [];
    const balance = Math.max(0, fees.reduce((s, f) => s + Number(f.amount || 0), 0) - allStPaid);

    return { r, stName, clsName, basketItems, batchTotal, rcNo, dt, method, cashier, allStPaid, cat, balance };
  }
  (function loadQrLib() {
    if (window.QRCode) return;
    const s = document.createElement('script');
    s.src = 'https://' + ['cdnjs', 'cloudflare', 'com'].join('.') + '/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    document.head.appendChild(s);
  })();

  function buildEscPosBytes(pack) {
    const { stName, clsName, basketItems, batchTotal, rcNo, dt, method, cashier, allStPaid, cat, balance } = pack;
    const enc = new TextEncoder();
    const bytes = [];
    const push = (...arr) => bytes.push(...arr);
    const txt = (str) => push(...enc.encode(str + '\n'));

    push(0x1B, 0x40, 0x1B, 0x61, 0x01, 0x1B, 0x45, 0x01);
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

    push(0x1B, 0x61, 0x00);
    txt('RISITI NA : ' + rcNo);
    txt('TAREHE    : ' + dt);
    txt('MWANAFUNZI: ' + stName.toUpperCase());
    txt('KIDATO    : ' + clsName + ' (' + cat + ')');
    txt('NJIA      : ' + method);
    txt('--------------------------------');
    push(0x1B, 0x45, 0x01);
    txt('MICHANGO ILIYOLIPWA (' + basketItems.length + '):');
    push(0x1B, 0x45, 0x00);
    basketItems.forEach((it, idx) => {
      txt(`${idx + 1}. ${it.name}: TZS ${Number(it.amount).toLocaleString()}`);
    });
    txt('--------------------------------');
    push(0x1B, 0x45, 0x01);
    txt('JUMLA YA RISITI HII: TZS ' + batchTotal.toLocaleString());
    push(0x1B, 0x45, 0x00);
    txt('JUMLA ALIYOLIPA    : TZS ' + allStPaid.toLocaleString());
    push(0x1B, 0x45, 0x01);
    txt('SALIO (DENI)       : TZS ' + balance.toLocaleString());
    push(0x1B, 0x45, 0x00);
    txt('--------------------------------');

    const qrData = `SGB|${rcNo}|${stName.toUpperCase()}|${clsName}|PAID:${batchTotal}|BAL:${balance}|${dt}`;
    const qrBytes = enc.encode(qrData);
    const pL = (qrBytes.length + 3) & 0xFF;
    const pH = ((qrBytes.length + 3) >> 8) & 0xFF;
    push(0x1B, 0x61, 0x01);
    push(0x1D, 0x28, 0x6B, 0x04, 0x00, 0x31, 0x41, 0x32, 0x00);
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x43, 0x07);
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x45, 0x31);
    push(0x1D, 0x28, 0x6B, pL, pH, 0x31, 0x50, 0x30, ...qrBytes);
    push(0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x51, 0x30);

    txt('\nSCAN QR KUHALALISHA RISITI');
    txt('Mpokeaji: ' + cashier);
    txt('Asante kwa kulipa ada kwa wakati!\n\n\n');
    push(0x1D, 0x56, 0x41, 0x03);
    return new Uint8Array(bytes);
  }

  window.printToThermalPrinterNow = async function(receiptId) {
    const pack = getReceiptDataPack(receiptId);
    if (!pack) return alert('⚠️ Hakuna risiti iliyochaguliwa!');

    if (window.AppInventor && window.AppInventor.setWebViewString) {
      const qrShort = `SGB|${pack.rcNo}|${pack.stName.toUpperCase()}|${pack.batchTotal}|BAL:${pack.balance}|${pack.dt}`;
      const len = qrShort.length + 3;
      const pL = String.fromCharCode(len & 0xFF);
      const pH = String.fromCharCode((len >> 8) & 0xFF);
      const esc = "\x1B", gs = "\x1D";
      const nativeQrCmd =
        esc + "\x61\x01" +
        gs + "\x28\x6B\x04\x00\x31\x41\x32\x00" +
        gs + "\x28\x6B\x03\x00\x31\x43\x07" +
        gs + "\x28\x6B\x03\x00\x31\x45\x31" +
        gs + "\x28\x6B" + pL + pH + "\x31\x50\x30" + qrShort +
        gs + "\x28\x6B\x03\x00\x31\x51\x30\n";

      const cleanSlip =
        esc + "\x40" + esc + "\x61\x01" + esc + "\x45\x01" +
        "JAMHURI YA MUUNGANO WA TANZANIA\n" +
        "SHULE YA SEKONDARI SANGABUYE\n" +
        esc + "\x45\x00" +
        "S.L.P 11898, ILEMELA - MWANZA\n" +
        "SIMU: 0784 755 173\n" +
        "--------------------------------\n" +
        esc + "\x45\x01" + "RISITI RASMI YA MALIPO\n" + esc + "\x45\x00" +
        "--------------------------------\n" +
        esc + "\x61\x00" +
        "RISITI NA : " + pack.rcNo + "\n" +
        "TAREHE    : " + pack.dt + "\n" +
        "MWANAFUNZI: " + pack.stName.toUpperCase() + "\n" +
        "KIDATO    : " + pack.clsName + " (" + pack.cat + ")\n" +
        "NJIA      : " + pack.method + "\n" +
        "--------------------------------\n" +
        pack.basketItems.map((it, i) => `${i + 1}. ${it.name}: TZS ${Number(it.amount).toLocaleString()}`).join("\n") + "\n" +
        "--------------------------------\n" +
        esc + "\x45\x01" +
        "JUMLA RISITI : TZS " + pack.batchTotal.toLocaleString() + "\n" +
        esc + "\x45\x00" +
        "JUMLA ALIPA  : TZS " + pack.allStPaid.toLocaleString() + "\n" +
        esc + "\x45\x01" +
        "SALIO (DENI) : TZS " + pack.balance.toLocaleString() + "\n" +
        esc + "\x45\x00" +
        "--------------------------------\n" +
        nativeQrCmd +
        esc + "\x61\x01" +
        "SCAN QR KUHALALISHA RISITI\n" +
        "Mpokeaji: " + pack.cashier + "\n" +
        "Asante kwa kulipa ada kwa wakati!\n\n\n" +
        gs + "\x56\x41\x03";

      window.AppInventor.setWebViewString("PRINT_TEXT:" + cleanSlip);
      return alert("📡 Risiti yenye michango yote (" + pack.basketItems.length + ") na QR Code imetumwa kwenye mashine!");
    }

    if (btCharacteristic || usbWriter) {
      const payload = buildEscPosBytes(pack);
      try {
        if (btCharacteristic) {
          for (let i = 0; i < payload.length; i += 100) {
            const chunk = payload.slice(i, i + 100);
            if (btCharacteristic.properties.writeWithoutResponse) await btCharacteristic.writeValueWithoutResponse(chunk);
            else await btCharacteristic.writeValue(chunk);
          }
          return alert('✅ Risiti imechapishwa kwenye Bluetooth Thermal Printer!');
        } else if (usbWriter) {
          await usbWriter.write(payload);
          return alert('✅ Risiti imechapishwa kwenye USB Thermal Printer!');
        }
      } catch (err) {
        return alert('❌ Hitilafu ya mashine: ' + err.message);
      }
    }

    if (navigator.bluetooth) {
      if (confirm('📡 Mashine ya Bluetooth Thermal haijaunganishwa bado.\n\nJe, ungependa kuiunganisha sasa hivi?')) {
        await window.connectBluetoothThermal();
        if (btCharacteristic) return window.printToThermalPrinterNow(receiptId);
      }
      return;
    }

    window.print();
  };

  window.printOfficialReceiptWithQr = function(receiptId) {
    const pack = getReceiptDataPack(receiptId);
    if (!pack) return alert('⚠️ Hakuna risiti iliyopatikana kwenye mfumo!');
    const { r, stName, clsName, basketItems, batchTotal, rcNo, dt, method, cashier, allStPaid, cat, balance } = pack;

    const qrText = `SGB|${rcNo}|${stName.toUpperCase()}|${clsName}|PAID:${batchTotal}|BAL:${balance}|${dt}`;
    const itemsRowsHtml = basketItems.map((it, i) => `
      <tr>
        <td style="padding:3px 0;border-bottom:1px dotted #000;">${i + 1}. ${it.name}</td>
        <td style="padding:3px 0;border-bottom:1px dotted #000;text-align:right;"><b>${Number(it.amount).toLocaleString()}/=</b></td>
      </tr>`).join('');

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
            <strong style="font-size:12px;color:#0f294a;">🖨️ THERMAL PRINTER (SIMU & PC):</strong>
            <button type="button" onclick="document.getElementById('sgbReceiptPrintOverlay').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 8px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">✕</button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px;">
            <button type="button" onclick="printToThermalPrinterNow('${r.id}')" style="background:#059669;color:#fff;border:none;padding:7px 12px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">⚡ Print Thermal (Simu & PC)</button>
            <button type="button" onclick="connectBluetoothThermal()" style="background:#1d4ed8;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11px;">📡 Bluetooth (PC)</button>
            <button type="button" onclick="connectUsbThermal()" style="background:#0f294a;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11px;">🔌 USB (PC)</button>
            <button type="button" onclick="window.print()" style="background:#d97706;color:#fff;border:none;padding:6px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11px;">📄 PDF</button>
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
          <div style="font-size:11.5px;margin-bottom:6px;">
            <div><b>RISITI NA:</b> ${rcNo}</div>
            <div><b>TAREHE:</b> ${dt}</div>
            <div><b>MWANAFUNZI:</b> ${stName.toUpperCase()}</div>
            <div><b>KIDATO:</b> ${clsName} (${cat})</div>
            <div><b>NJIA:</b> ${method}</div>
          </div>
          <div style="border-top:1.5px dashed #000;padding-top:4px;margin-bottom:4px;">
            <div style="font-weight:bold;font-size:11.5px;margin-bottom:2px;">MICHANGO ILIYOLIPWA (${basketItems.length}):</div>
            <table style="width:100%;border-collapse:collapse;font-size:11.5px;">${itemsRowsHtml}</table>
          </div>
          <div style="border-top:1.5px dashed #000;border-bottom:1.5px dashed #000;padding:6px 0;margin:6px 0;font-size:12.5px;">
            <div style="display:flex;justify-content:space-between;"><b>JUMLA RISITI HII:</b><b>TZS ${batchTotal.toLocaleString()}/=</b></div>
            <div style="display:flex;justify-content:space-between;font-size:11px;"><span>JUMLA ALIYOLIPA:</span><span>${allStPaid.toLocaleString()}/=</span></div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:2px;"><b>DENI LILILOBAKI:</b><b>TZS ${balance.toLocaleString()}/=</b></div>
          </div>
          <div style="text-align:center;margin:8px 0;background:#fff;padding:6px;">
            <div id="sgbOfflineCanvasQr" style="display:inline-block;padding:8px;background:#fff;"></div>
            <div style="font-size:9.5px;font-weight:bold;margin-top:3px;">SCAN QR KUHALALISHA RISITI</div>
          </div>
          <div style="font-size:10.5px;border-top:1px dashed #000;padding-top:5px;text-align:center;">
            Mpokeaji: <b>${cashier}</b><br><i>Asante kwa kulipa ada kwa wakati!</i>
          </div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    updatePrinterStatusBadge();

    const qrHolder = document.getElementById('sgbOfflineCanvasQr');
    if (qrHolder) {
      if (window.QRCode) {
        new window.QRCode(qrHolder, {
          text: qrText,
          width: 150,
          height: 150,
          colorDark: '#000000',
          colorLight: '#ffffff',
          correctLevel: window.QRCode.CorrectLevel.M
        });
      } else {
        const img = document.createElement('img');
        img.width = 150;
        img.height = 150;
        img.src = 'https://' + ['api', 'qrserver', 'com'].join('.') + '/v1/create-qr-code/?size=200x200&margin=12&data=' + encodeURIComponent(qrText);
        qrHolder.appendChild(img);
      }
    }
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
          <strong style="color:#0f294a;font-size:14.5px;">🧾 THERMAL PRINTER & RISITI ZOTE (${list.length})</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" onclick="connectBluetoothThermal()" style="background:#1d4ed8;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11px;">📡 Bluetooth (PC)</button>
            <button type="button" onclick="connectUsbThermal()" style="background:#0f294a;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11px;">🔌 USB (PC)</button>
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
              <td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">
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

  let batchTimer = null;
  let lastInsertedReceiptId = null;

  function hookNewReceiptAutoPrompt() {
    if (typeof SGB !== 'undefined' && SGB.insert && !SGB._qrReceiptHooked) {
      const origInsert = SGB.insert.bind(SGB);
      SGB.insert = function(table, record) {
        const res = origInsert(table, record);
        if (table === 'accounting_receipts' && res && res.id) {
          lastInsertedReceiptId = res.id;
          clearTimeout(batchTimer);
          batchTimer = setTimeout(() => {
            printOfficialReceiptWithQr(lastInsertedReceiptId);
          }, 500);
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
