// SANGABUYE SIS - SHARED WI-FI GATEWAY & CLOUD-TO-OFFICE-SIM (+255615000305) SMS SYSTEM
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

  function getSharedWifiGatewayConfig() {
    let url = (localStorage.getItem('sgb_office_sim_gw_url') || '').trim();
    let tok = (localStorage.getItem('sgb_office_sim_gw_tok') || '').trim();
    if (!url && typeof SGB !== 'undefined' && SGB.select) {
      const cfgs = SGB.select('office_sms_config') || [];
      if (cfgs.length > 0) {
        const last = cfgs[cfgs.length - 1];
        url = (last.gw_url || '').trim();
        tok = (last.gw_tok || '').trim();
        if (url) localStorage.setItem('sgb_office_sim_gw_url', url);
        if (tok) localStorage.setItem('sgb_office_sim_gw_tok', tok);
      }
    }
    return { url, tok };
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

    // 1. KAMA NI NDANI YA APP YA SIMU (MIT APP INVENTOR .APK): Tuma moja kwa moja kupitia +255615000305
    if (window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      window.AppInventor.setWebViewString('SEND_SMS|' + localNum + '|' + msgText);
      if (stEl) stEl.innerHTML = '✅ SMS imetumwa kutoka laini ya ofisi (<b>' + OFFICIAL_OFFICE_SIM + '</b>) kwenda <b>' + localNum + '</b>!';
      return;
    }

    // 2. KAMA NI KWENYE PC (Wi-Fi Moja na Simu ya Ofisi): Tuma kupitia IP ya Wi-Fi iliyohifadhiwa
    const cfg = getSharedWifiGatewayConfig();
    if (cfg.url) {
      try {
        if (stEl) stEl.innerHTML = '⏳ Inatuma SMS kupitia Wi-Fi kwenda laini ya ofisi (' + OFFICIAL_OFFICE_SIM + ')...';
        const res = await fetch(cfg.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(cfg.tok ? { 'Authorization': cfg.tok } : {})
          },
          body: JSON.stringify({ to: localNum, from: OFFICIAL_OFFICE_SIM, message: msgText, text: msgText })
        });
        if (res.ok) {
          if (stEl) stEl.innerHTML = '✅ SMS imetumwa moja kwa moja kupitia Wi-Fi na laini ya ofisi (<b>' + OFFICIAL_OFFICE_SIM + '</b>) kwenda <b>' + localNum + '</b>!';
          return;
        }
      } catch (e) {}
    }

    // 3. MBADALA WA CLOUD (Firebase Outbox): Tuma kwenye foleni ya Cloud ili Simu ya Ofisi (.APK) itume papo hapo!
    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('sms_outbox', {
        to_phone: localNum,
        from_sim: OFFICIAL_OFFICE_SIM,
        message: msgText,
        status: 'PENDING',
        tx_date: new Date().toISOString()
      });
      if (stEl) {
        stEl.innerHTML = '📡 Ombi la SMS limetumwa kwenye Cloud! Simu ya ofisi (<b>' + OFFICIAL_OFFICE_SIM + '</b>) yenye App ya Sangabuye italituma kwenda <b>' + localNum + '</b> mara moja.';
      }
    }
  };

  window.saveOfficeSimGateway = function() {
    const url = (document.getElementById('offGwUrlInp')?.value || '').trim();
    const tok = (document.getElementById('offGwTokInp')?.value || '').trim();
    localStorage.setItem('sgb_office_sim_gw_url', url);
    localStorage.setItem('sgb_office_sim_gw_tok', tok);
    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('office_sms_config', { gw_url: url, gw_tok: tok, updated_at: new Date().toISOString() });
    }
    alert('✅ Anwani ya Wi-Fi ya laini ya ofisi (' + OFFICIAL_OFFICE_SIM + ') imehifadhiwa kwenye mfumo na Cloud!');
  };

  window.showPureSmsParentModal = function(paymentObj) {
    const old = document.getElementById('sgbPureSmsModal');
    if (old) old.remove();

    const rawPhone = formatLocalSmsPhone(paymentObj.parent_phone || findParentPhoneForStudent(paymentObj.student_name));
    const msgText = buildPaymentSmsMessage(paymentObj);
    const cfg = getSharedWifiGatewayConfig();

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
          '<summary style="cursor:pointer;font-weight:bold;color:#1e3a8a;">📶 Mipangilio ya Wi-Fi Moja (Hifadhi Mara Moja Tu Kwenye Cloud)</summary>' +
          '<div style="margin-top:6px;display:flex;flex-direction:column;gap:6px;">' +
            '<span>Weka IP ya Wi-Fi (kutoka App ya <b>Traccar SMS Gateway</b> kwenye simu ya <b>' + OFFICIAL_OFFICE_SIM + '</b>) & Token ili PC zote kwenye Wi-Fi zitume moja kwa moja:</span>' +
            '<input type="text" id="offGwUrlInp" value="' + cfg.url + '" placeholder="Mfano: http://192.168.43.1:8082" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<input type="text" id="offGwTokInp" value="' + cfg.tok + '" placeholder="Authorization Token" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<button type="button" onclick="saveOfficeSimGateway()" style="background:#059669;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold;cursor:pointer;">💾 Hifadhi Kwenye Mfumo & Cloud</button>' +
          '</div>' +
        '</details>' +
      '</div>';

    document.body.appendChild(modal);

    if (rawPhone && window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      setTimeout(function() {
        sendPureSmsFromOfficeSim(rawPhone, msgText);
      }, 300);
    }
  };

  // KAMA HII NI SIMU YA OFISI (.APK): Sikiliza foleni ya Cloud (sms_outbox) na utume SMS zinazotumwa kutoka PC!
  setInterval(async function() {
    if (!window.AppInventor || typeof window.AppInventor.setWebViewString !== 'function') return;
    if (typeof SGB === 'undefined' || !SGB.pullFromCloud || !SGB.select) return;
    try {
      await SGB.pullFromCloud('sms_outbox');
      const pending = (SGB.select('sms_outbox') || []).find(x => x.status === 'PENDING' && x.to_phone && x.message);
      if (pending) {
        SGB.update('sms_outbox', pending.id, { status: 'SENT', sent_at: new Date().toISOString() });
        window.AppInventor.setWebViewString('SEND_SMS|' + pending.to_phone + '|' + pending.message);
      }
    } catch (e) {}
  }, 4000);

  let hookInstalled = false;
  const hookTimer = setInterval(function() {
    if (hookInstalled || typeof SGB === 'undefined' || typeof SGB.insert !== 'function') return;
    hookInstalled = true;
    clearInterval(hookTimer);

    if (SGB.pullFromCloud) SGB.pullFromCloud('office_sms_config').catch(() => {});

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
