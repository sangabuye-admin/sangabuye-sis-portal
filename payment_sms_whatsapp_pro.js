// SANGABUYE SIS - OFFICIAL OFFICE SIM (+255615000305) SMS DISPATCHER (MIT APP INVENTOR & PC-TO-SIM)
(function() {
  const OFFICIAL_OFFICE_SIM = '+255615000305';

  function formatLocalSmsPhone(raw) {
    let p = String(raw || '').replace(/[^\d+]/g, '');
    if (!p) return '';
    if (p.startsWith('+255')) return '0' + p.slice(4);
    if (p.startsWith('255') && p.length >= 12) return '0' + p.slice(3);
    return p;
  }

  function findParentPhoneForStudent(studentName) {
    const q = String(studentName || '').trim().toLowerCase();
    if (!q || typeof SGB === 'undefined' || !SGB.select) return '';
    const sources = [
      ...(SGB.select('academic_students') || []),
      ...(SGB.select('students') || []),
      ...(SGB.select('users_profile') || [])
    ];
    const found = sources.find(s => String(s.full_name || s.name || '').trim().toLowerCase() === q);
    return found ? (found.parent_phone || found.phone_number || found.phone || '') : '';
  }

  function buildPaymentSmsMessage(data) {
    const stName = String(data.student_name || 'Mwanafunzi').toUpperCase();
    const cls = data.class_name || '-';
    const amt = Number(data.amount_paid || data.amount || 0).toLocaleString();
    const item = data.fee_type || data.item_name || data.contribution_type || 'Ada / Mchango wa Shule';
    const rcpt = data.receipt_no || data.id || '-';
    const dt = data.tx_date || new Date().toISOString().slice(0, 10);
    const balTxt = (data.balance !== undefined && data.balance !== null && data.balance !== '')
      ? (' | Deni Lililobaki: TZS ' + Number(data.balance).toLocaleString())
      : '';

    return (
      'SHULE YA SEKONDARI SANGABUYE (' + OFFICIAL_OFFICE_SIM + '): Mzazi/Mlezi wa ' + stName + ' (' + cls + '), ' +
      'tumepokea malipo ya TZS ' + amt + '/= kwa ajili ya ' + item + '. ' +
      'Risiti Na: ' + rcpt + ' | Tarehe: ' + dt + balTxt + '. Asante!'
    );
  }

  window.sendPureSmsFromOfficeSim = async function(rawPhone, msgText) {
    const localNum = formatLocalSmsPhone(rawPhone);
    const stEl = document.getElementById('pureSmsStatusTxt');
    if (!localNum) {
      alert('⚠️ Tafadhali weka namba ya simu ya mzazi kwanza!');
      return;
    }

    // 1. KAMA NI NDANI YA MIT APP INVENTOR (.APK): Tuma kupitia laini ya ofisi (+255615000305)
    if (window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      window.AppInventor.setWebViewString('SEND_SMS|' + localNum + '|' + msgText);
      if (stEl) stEl.innerHTML = '✅ SMS imetumwa kutoka laini ya ofisi (<b>' + OFFICIAL_OFFICE_SIM + '</b>) kwenda <b>' + localNum + '</b>!';
      return;
    }

    // 2. KAMA NI KWENYE PC: Tuma kupitia Gateway ya Simu ya Ofisi (+255615000305) iliyounganishwa na PC
    const gwUrl = (localStorage.getItem('sgb_office_sim_gw_url') || '').trim();
    const gwTok = (localStorage.getItem('sgb_office_sim_gw_tok') || '').trim();
    if (gwUrl) {
      try {
        if (stEl) stEl.innerHTML = '⏳ Inatuma SMS kupitia laini ya ofisi (' + OFFICIAL_OFFICE_SIM + ')...';
        const res = await fetch(gwUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(gwTok ? { 'Authorization': gwTok } : {})
          },
          body: JSON.stringify({ to: localNum, from: OFFICIAL_OFFICE_SIM, message: msgText, text: msgText })
        });
        if (res.ok) {
          if (stEl) stEl.innerHTML = '✅ SMS imetumwa moja kwa moja kutoka laini ya ofisi (<b>' + OFFICIAL_OFFICE_SIM + '</b>) kwenda <b>' + localNum + '</b>!';
          return;
        }
      } catch (e) {}
    }

    if (stEl) {
      stEl.innerHTML = '⚠️ Ili PC itume moja kwa moja kupitia <b>' + OFFICIAL_OFFICE_SIM + '</b>, unganisha Gateway ya simu ya ofisi hapa chini (au fungua App ya Simu .APK).';
    }
  };

  window.saveOfficeSimGateway = function() {
    localStorage.setItem('sgb_office_sim_gw_url', (document.getElementById('offGwUrlInp')?.value || '').trim());
    localStorage.setItem('sgb_office_sim_gw_tok', (document.getElementById('offGwTokInp')?.value || '').trim());
    alert('✅ Muunganiko wa laini ya ofisi (' + OFFICIAL_OFFICE_SIM + ') umehifadhiwa!');
  };

  window.showPureSmsParentModal = function(paymentObj) {
    const old = document.getElementById('sgbPureSmsModal');
    if (old) old.remove();

    const rawPhone = formatLocalSmsPhone(paymentObj.parent_phone || findParentPhoneForStudent(paymentObj.student_name));
    const msgText = buildPaymentSmsMessage(paymentObj);
    const savedUrl = localStorage.getItem('sgb_office_sim_gw_url') || '';
    const savedTok = localStorage.getItem('sgb_office_sim_gw_tok') || '';

    const modal = document.createElement('div');
    modal.id = 'sgbPureSmsModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.85);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:470px;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:\'Segoe UI\',sans-serif;border-top:6px solid #1d4ed8;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #cbd5e1;padding-bottom:8px;margin-bottom:10px;">' +
          '<strong style="color:#0f294a;font-size:14.5px;">📱 TUMA SMS KUTOKA LAINI YA OFISI (' + OFFICIAL_OFFICE_SIM + ')</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbPureSmsModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 9px;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div style="background:#eff6ff;border:1px solid #93c5fd;padding:8px 10px;border-radius:7px;font-size:12px;color:#1e3a8a;margin-bottom:10px;">' +
          '✅ Malipo ya <b>' + String(paymentObj.student_name || '').toUpperCase() + '</b> (<b>TZS ' + Number(paymentObj.amount_paid || paymentObj.amount || 0).toLocaleString() + '/=</b>) yamehifadhiwa!' +
        '</div>' +

        '<div style="margin-bottom:8px;">' +
          '<label style="font-size:11.5px;font-weight:bold;color:#0f294a;display:block;margin-bottom:3px;">📞 Namba ya Mzazi (Mpokeaji):</label>' +
          '<input type="tel" id="pureSmsPhoneInp" value="' + rawPhone + '" placeholder="Andika namba ya mzazi (mf. 0754XXXXXX)..." style="width:100%;padding:9px;border:1.5px solid #93c5fd;border-radius:6px;font-size:14px;font-weight:bold;">' +
        '</div>' +

        '<div style="margin-bottom:10px;">' +
          '<label style="font-size:11.5px;font-weight:bold;color:#0f294a;display:block;margin-bottom:3px;">✉️ Ujumbe wa SMS (Kutoka ' + OFFICIAL_OFFICE_SIM + '):</label>' +
          '<textarea id="pureSmsBodyInp" rows="4" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;line-height:1.45;">' + msgText + '</textarea>' +
        '</div>' +

        '<div id="pureSmsStatusTxt" style="font-size:12px;color:#059669;margin-bottom:8px;text-align:center;"></div>' +

        '<button type="button" onclick="sendPureSmsFromOfficeSim(document.getElementById(\'pureSmsPhoneInp\').value, document.getElementById(\'pureSmsBodyInp\').value)" style="width:100%;background:#1d4ed8;color:#fff;border:none;padding:12px;border-radius:7px;font-weight:bold;font-size:13.5px;cursor:pointer;margin-bottom:8px;">' +
          '📱 Tuma SMS Sasa (' + OFFICIAL_OFFICE_SIM + ')' +
        '</button>' +

        '<details style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px;border-radius:6px;font-size:11.5px;">' +
          '<summary style="cursor:pointer;font-weight:bold;color:#1e3a8a;">⚙️ Unganisha Simu ya Ofisi (' + OFFICIAL_OFFICE_SIM + ') na PC (SMS Gateway)</summary>' +
          '<div style="margin-top:6px;display:flex;flex-direction:column;gap:6px;">' +
            '<span>Weka App ya <b>Traccar SMS Gateway</b> kwenye simu yenye laini ya <b>' + OFFICIAL_OFFICE_SIM + '</b>, kisha weka IP/URL & Token hapa ili PC itume SMS moja kwa moja:</span>' +
            '<input type="text" id="offGwUrlInp" value="' + savedUrl + '" placeholder="Mfano: http://192.168.1.105:8082" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<input type="text" id="offGwTokInp" value="' + savedTok + '" placeholder="Authorization Token" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<button type="button" onclick="saveOfficeSimGateway()" style="background:#059669;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold;cursor:pointer;">💾 Hifadhi Muunganiko</button>' +
          '</div>' +
        '</details>' +
      '</div>';

    document.body.appendChild(modal);

    // Kama ni ndani ya App ya Simu (.APK) na namba ya mzazi ipo, tuma moja kwa moja kupitia +255615000305!
    if (rawPhone && window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      setTimeout(function() {
        sendPureSmsFromOfficeSim(rawPhone, msgText);
      }, 300);
    }
  };

  let hookInstalled = false;
  const hookTimer = setInterval(function() {
    if (hookInstalled || typeof SGB === 'undefined' || typeof SGB.insert !== 'function') return;
    hookInstalled = true;
    clearInterval(hookTimer);

    const origInsert = SGB.insert.bind(SGB);
    SGB.insert = function(table, record) {
      const res = origInsert(table, record);
      const tLow = String(table || '').toLowerCase();
      if ((tLow.includes('receipt') || tLow.includes('payment') || tLow.includes('fee')) && record && (record.student_name || record.amount_paid || record.amount)) {
        setTimeout(function() {
          showPureSmsParentModal(record);
        }, 250);
      }
      return res;
    };
  }, 200);
})();
