// SANGABUYE SIS - SELF-RUNNING DIRECT WEB BLUETOOTH ESC/POS & 58MM/80MM THERMAL PRINTER (NO EXTERNAL APP NEEDED)
(function() {
  let btDevice = null;
  let btCharacteristic = null;

  function buildEscPosReceiptBytes(receiptText) {
    const encoder = new TextEncoder();
    const INIT = [0x1B, 0x40];
    const ALIGN_CENTER = [0x1B, 0x61, 0x01];
    const ALIGN_LEFT = [0x1B, 0x61, 0x00];
    const BOLD_ON = [0x1B, 0x45, 0x01];
    const BOLD_OFF = [0x1B, 0x45, 0x00];
    const FEED_CUT = [0x0A, 0x0A, 0x0A, 0x1D, 0x56, 0x41, 0x10];

    const cleanLines = String(receiptText || '')
      .replace(/[^\x0A\x20-\x7E]/g, ' ')
      .split('\n');

    const chunks = [new Uint8Array(INIT), new Uint8Array(ALIGN_CENTER), new Uint8Array(BOLD_ON)];
    cleanLines.forEach((ln, idx) => {
      if (idx === 3) {
        chunks.push(new Uint8Array(BOLD_OFF));
        chunks.push(new Uint8Array(ALIGN_LEFT));
      }
      chunks.push(encoder.encode(ln + '\n'));
    });
    chunks.push(new Uint8Array(FEED_CUT));

    const totalLen = chunks.reduce((s, a) => s + a.length, 0);
    const merged = new Uint8Array(totalLen);
    let offset = 0;
    chunks.forEach(a => { merged.set(a, offset); offset += a.length; });
    return merged;
  }

  async function writeBytesToBleCharacteristic(char, dataBytes) {
    const chunkSize = 100;
    for (let i = 0; i < dataBytes.length; i += chunkSize) {
      const slice = dataBytes.slice(i, i + chunkSize);
      if (char.properties && char.properties.writeWithoutResponse) {
        await char.writeValueWithoutResponse(slice);
      } else {
        await char.writeValue(slice);
      }
      await new Promise(r => setTimeout(r, 25));
    }
  }

  function updateThermalBadgeUI(connected, name) {
    const floatBtn = document.getElementById('sgbFloatingThermalBtn');
    const stEl = document.getElementById('sgbThermalConnStatus');
    if (floatBtn) {
      floatBtn.style.background = connected ? '#059669' : '#0f294a';
      floatBtn.innerHTML = connected ? ('🟢 Printer: ' + name) : '🖨️ Unganisha Thermal Printer';
    }
    if (stEl) {
      stEl.innerHTML = connected
        ? ('🟢 Imeunganishwa na: <b>' + name + '</b> (Tayari Kuchapisha)')
        : '🔴 Haijaunganishwa na Bluetooth Printer bado';
    }
  }

  window.connectWebBluetoothThermalPrinter = async function() {
    const stEl = document.getElementById('sgbThermalConnStatus');
    if (!navigator.bluetooth) {
      alert('⚠️ Tafadhali fungua ukurasa huu kupitia Google Chrome au Edge (na uwashe Bluetooth + Location/GPS) ili kuunganisha printer moja kwa moja.');
      return false;
    }

    try {
      if (stEl) stEl.innerHTML = '⏳ Inatafuta Thermal Printer ya Bluetooth...';
      btDevice = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '000018f0-0000-1000-8000-00805f9b34fb',
          'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
          '49535343-fe7d-4ae5-8fa9-9fafd205e455',
          '0000ff00-0000-1000-8000-00805f9b34fb',
          '0000fee7-0000-1000-8000-00805f9b34fb'
        ]
      });

      btDevice.addEventListener('gattserverdisconnected', () => {
        btCharacteristic = null;
        updateThermalBadgeUI(false, '');
      });

      const server = await btDevice.gatt.connect();
      const services = await server.getPrimaryServices();
      let foundChar = null;

      for (const srv of services) {
        const chars = await srv.getCharacteristics();
        for (const c of chars) {
          if (c.properties && (c.properties.write || c.properties.writeWithoutResponse)) {
            foundChar = c;
            break;
          }
        }
        if (foundChar) break;
      }

      if (!foundChar) {
        throw new Error('Printer imeunganishwa lakini haina njia ya kuandika (ESC/POS Write Characteristic).');
      }

      btCharacteristic = foundChar;
      localStorage.setItem('sgb_last_bt_printer_name', btDevice.name || 'Thermal Printer');
      updateThermalBadgeUI(true, btDevice.name || 'Thermal Printer');
      alert('✅ Thermal Printer "' + (btDevice.name || 'Bluetooth Printer') + '" imeunganishwa kikamilifu!');
      return true;
    } catch (err) {
      if (err && err.name !== 'NotFoundError') {
        alert('⚠️ Imeshindwa kuunganisha Bluetooth: ' + (err.message || err));
      }
      updateThermalBadgeUI(false, '');
      return false;
    }
  };

  function formatReceiptPlainText(data) {
    if (typeof data === 'string') return data;
    const st = String(data.student_name || 'MWANAFUNZI').toUpperCase();
    const cls = data.class_name || '-';
    const amt = Number(data.amount_paid || data.amount || 0).toLocaleString();
    const item = data.fee_type || data.item_name || data.contribution_type || 'Ada / Mchango';
    const rcpt = data.receipt_no || data.id || '-';
    const dt = data.tx_date || new Date().toISOString().slice(0, 10);
    const bal = (data.balance !== undefined && data.balance !== null && data.balance !== '')
      ? ('Deni Lililobaki: TZS ' + Number(data.balance).toLocaleString() + '\n') : '';

    return (
      'SHULE YA SEKONDARI SANGABUYE\n' +
      'S.L.P 11898, ILEMELA - MWANZA\n' +
      'SIMU: +255 615 000 305\n' +
      '--------------------------------\n' +
      'RISITI RASMI YA MALIPO\n' +
      'Risiti Na: ' + rcpt + '\n' +
      'Tarehe   : ' + dt + '\n' +
      'Mwanafunzi: ' + st + '\n' +
      'Kidato   : ' + cls + '\n' +
      'Malipo   : ' + item + '\n' +
      'KIASI    : TZS ' + amt + '/=\n' +
      bal +
      '--------------------------------\n' +
      'Asante kwa kushirikiana nasi!\n'
    );
  }

  window.printThermalWidthBrowser = function(receiptText, widthMm = 58) {
    const w = window.open('', '_blank', 'width=360,height=600');
    if (!w) { window.print(); return; }
    w.document.open();
    w.document.write(
      '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Thermal Receipt</title>' +
      '<style>@page{size:' + widthMm + 'mm auto;margin:2mm;}body{width:' + (widthMm - 4) + 'mm;margin:0 auto;font-family:"Courier New",monospace;font-size:11.5px;line-height:1.35;color:#000;white-space:pre-wrap;}</style>' +
      '</head><body>' + String(receiptText || '').replace(/</g, '&lt;') + '</body></html>'
    );
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 300);
  };

  window.dispatchUniversalThermalPrint = async function(receiptInput) {
    const txt = formatReceiptPlainText(receiptInput);

    // 1. Kama ni ndani ya MIT App Inventor (.APK)
    if (window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      window.AppInventor.setWebViewString('PRINT_TEXT|' + txt);
      return;
    }

    // 2. Kama tayari imeunganishwa na Web Bluetooth Thermal Printer
    if (btCharacteristic && btDevice && btDevice.gatt && btDevice.gatt.connected) {
      try {
        const bytes = buildEscPosReceiptBytes(txt);
        await writeBytesToBleCharacteristic(btCharacteristic, bytes);
        alert('✅ Risiti imechapishwa kwenye Thermal Printer!');
        return;
      } catch (e) {
        btCharacteristic = null;
        updateThermalBadgeUI(false, '');
      }
    }

    // 3. Fungua dirisha la kuunganisha na kuchapisha moja kwa moja
    openThermalPrinterControlModal(txt);
  };

  window.openThermalPrinterControlModal = function(sampleText = '') {
    const old = document.getElementById('sgbThermalModal');
    if (old) old.remove();

    const previewTxt = sampleText || formatReceiptPlainText({
      student_name: 'JARIBIO LA THERMAL PRINTER',
      class_name: 'Form 1A',
      amount_paid: 10000,
      fee_type: 'Ada / Mchango wa Shule',
      receipt_no: 'SGB-TEST-01'
    });

    const isConnected = !!(btCharacteristic && btDevice && btDevice.gatt && btDevice.gatt.connected);
    const devName = isConnected ? (btDevice.name || 'Thermal Printer') : '';

    const modal = document.createElement('div');
    modal.id = 'sgbThermalModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.86);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:460px;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:\'Segoe UI\',sans-serif;border-top:6px solid #0f294a;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #cbd5e1;padding-bottom:8px;margin-bottom:10px;">' +
          '<strong style="color:#0f294a;font-size:15px;">🖨️ UNGANISHA & CHAPISHA THERMAL PRINTER</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbThermalModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 9px;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div id="sgbThermalConnStatus" style="background:#f1f5f9;padding:8px 10px;border-radius:6px;font-size:12px;margin-bottom:10px;text-align:center;">' +
          (isConnected ? ('🟢 Imeunganishwa na: <b>' + devName + '</b>') : '🔴 Haijaunganishwa na Bluetooth Printer bado') +
        '</div>' +

        '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">' +
          '<button type="button" onclick="connectWebBluetoothThermalPrinter()" style="background:#1d4ed8;color:#fff;border:none;padding:11px;border-radius:7px;font-weight:bold;font-size:13px;cursor:pointer;">' +
            '🔵 1. Unganisha Bluetooth Printer (Moja Kwa Moja)' +
          '</button>' +
          '<button type="button" onclick="printReceiptViaBleNow()" style="background:#059669;color:#fff;border:none;padding:11px;border-radius:7px;font-weight:bold;font-size:13px;cursor:pointer;">' +
            '🖨️ 2. Chapisha Risiti Sasa (Bluetooth)' +
          '</button>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
            '<button type="button" onclick="printThermalWidthBrowser(document.getElementById(\'thermalRcptPreviewArea\').value, 58)" style="background:#475569;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;">🧾 Print 58mm</button>' +
            '<button type="button" onclick="printThermalWidthBrowser(document.getElementById(\'thermalRcptPreviewArea\').value, 80)" style="background:#334155;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;font-size:12px;cursor:pointer;">🧾 Print 80mm</button>' +
          '</div>' +
        '</div>' +

        '<label style="font-size:11px;font-weight:bold;color:#334155;display:block;margin-bottom:3px;">Hakiki Maandishi ya Risiti:</label>' +
        '<textarea id="thermalRcptPreviewArea" rows="8" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-family:\'Courier New\',monospace;font-size:11.5px;background:#f8fafc;">' + previewTxt + '</textarea>' +
      '</div>';

    document.body.appendChild(modal);
  };

  window.printReceiptViaBleNow = async function() {
    const txt = document.getElementById('thermalRcptPreviewArea')?.value || '';
    if (!btCharacteristic || !btDevice || !btDevice.gatt || !btDevice.gatt.connected) {
      const ok = await connectWebBluetoothThermalPrinter();
      if (!ok) return;
    }
    try {
      const bytes = buildEscPosReceiptBytes(txt);
      await writeBytesToBleCharacteristic(btCharacteristic, bytes);
      alert('✅ Risiti imechapishwa kikamilifu!');
    } catch (e) {
      alert('⚠️ Imeshindwa kutuma data kwenye printer: ' + (e.message || e));
    }
  };

  window.printThermalReceipt = function(arg) {
    dispatchUniversalThermalPrint(arg);
  };

  function mountFloatingThermalBtn() {
    if (document.getElementById('sgbFloatingThermalBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'sgbFloatingThermalBtn';
    btn.type = 'button';
    btn.innerHTML = '🖨️ Unganisha Thermal Printer';
    btn.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483000;background:#0f294a;color:#fff;border:2px solid #93c5fd;padding:9px 14px;border-radius:30px;font-weight:bold;font-size:12px;box-shadow:0 6px 20px rgba(0,0,0,0.35);cursor:pointer;';
    btn.onclick = function() { openThermalPrinterControlModal(''); };
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFloatingThermalBtn);
  } else {
    mountFloatingThermalBtn();
  }
})();
