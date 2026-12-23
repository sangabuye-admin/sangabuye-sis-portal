// SANGABUYE SIS - ANDROID APK INTENT SMS (NO ERR_UNKNOWN_URL_SCHEME) & DIRECT WA.ME DISPATCHER
(function() {
  function formatTzPhone(raw) {
    let p = String(raw || '').replace(/[^\d+]/g, '');
    if (!p) return '';
    if (p.startsWith('+')) p = p.slice(1);
    if (p.startsWith('0') && p.length >= 10) p = '255' + p.slice(1);
    if (!p.startsWith('255') && p.length === 9) p = '255' + p;
    return p;
  }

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
      'SHULE YA SEKONDARI SANGABUYE: Mzazi/Mlezi wa ' + stName + ' (' + cls + '), ' +
      'tumepokea malipo ya TZS ' + amt + '/= kwa ajili ya ' + item + '. ' +
      'Risiti Na: ' + rcpt + ' | Tarehe: ' + dt + balTxt + '. Asante!'
    );
  }

  // 1. Tuma SMS kupitia Laini ya Simu (Inatumia Android Intent ili APK WebView isipate ERR_UNKNOWN_URL_SCHEME!)
  window.triggerNativeSimSms = async function(rawPhone, msgText) {
    const localNum = formatLocalSmsPhone(rawPhone);
    const intlNum = '+' + formatTzPhone(rawPhone);
    const encoded = encodeURIComponent(msgText);
    const isAndroid = /Android/i.test(navigator.userAgent);
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    // A. Kama kuna SMS Gateway (Simu imeunganishwa na PC), tuma moja kwa moja kupitia laini ya simu
    const gwUrl = (localStorage.getItem('sgb_sim_gateway_url') || '').trim();
    const gwToken = (localStorage.getItem('sgb_sim_gateway_token') || '').trim();
    if (gwUrl) {
      try {
        const res = await fetch(gwUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(gwToken ? { 'Authorization': gwToken } : {})
          },
          body: JSON.stringify({ to: intlNum, phone: localNum, message: msgText, text: msgText })
        });
        if (res.ok) {
          alert('✅ SMS imetumwa moja kwa moja kupitia LAINI YA SIMU YAKO kwenda ' + localNum + '!');
          return;
        }
      } catch (e) {}
    }

    // B. Kwenye PC (Kompyuta): Fungua Google Messages for Web (laini ya simu yako) + nakili ujumbe
    if (!isMobile) {
      if (navigator.clipboard) navigator.clipboard.writeText(msgText).catch(() => {});
      alert('📋 Ujumbe wa SMS umenakiliwa! Sasa inafungua Google Messages for Web (google.com) kutuma kwa laini ya simu yako kwenda ' + localNum + '.');
      window.open('https://google.com', '_blank', 'noopener');
      return;
    }

    // C. Kwenye Android / APK: Tumia intent:// scheme (haileti net::ERR_UNKNOWN_URL_SCHEME kwenye WebView!)
    if (navigator.clipboard) navigator.clipboard.writeText(msgText).catch(() => {});
    if (isAndroid) {
      const intentUri = 'intent://' + localNum + '?body=' + encoded + '#Intent;scheme=smsto;action=android.intent.action.SENDTO;end';
      window.location.href = intentUri;
      return;
    }

    // D. Kwenye iPhone / iOS
    window.location.href = 'sms:' + localNum + '&body=' + encoded;
  };

  // 2. Fungua WhatsApp Halisi kupitia https://wa.me (Salama 100% kwenye APK WebView, Simu & PC!)
  window.triggerDirectWhatsApp = function(rawPhone, msgText) {
    const waNum = formatTzPhone(rawPhone);
    const encoded = encodeURIComponent(msgText);
    const waUrl = waNum
      ? ('https://wa.me' + waNum + '?text=' + encoded)
      : ('https://wa.me' + encoded);

    const win = window.open(waUrl, '_blank', 'noopener');
    if (!win) {
      window.location.href = waUrl;
    }
  };
  window.showInstantParentReceiptDispatchModal = function(paymentObj) {
    const old = document.getElementById('sgbParentSmsDispatchModal');
    if (old) old.remove();

    const rawPhone = paymentObj.parent_phone || findParentPhoneForStudent(paymentObj.student_name);
    const msgText = buildPaymentSmsMessage(paymentObj);
    const savedGwUrl = localStorage.getItem('sgb_sim_gateway_url') || '';
    const savedGwTok = localStorage.getItem('sgb_sim_gateway_token') || '';

    const modal = document.createElement('div');
    modal.id = 'sgbParentSmsDispatchModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.86);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:510px;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:\'Segoe UI\',sans-serif;border-top:6px solid #059669;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #cbd5e1;padding-bottom:8px;margin-bottom:10px;">' +
          '<strong style="color:#065f46;font-size:15px;">📲 TUMA SMS & WHATSAPP KWA MZAZI PAPO HAPO</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbParentSmsDispatchModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:4px 9px;border-radius:6px;font-weight:bold;cursor:pointer;">✕</button>' +
        '</div>' +

        '<div style="background:#ecfdf5;border:1px solid #6ee7b7;padding:8px 10px;border-radius:7px;font-size:12px;color:#065f46;margin-bottom:10px;">' +
          '✅ Malipo ya <b>' + String(paymentObj.student_name || '').toUpperCase() + '</b> (<b>TZS ' + Number(paymentObj.amount_paid || paymentObj.amount || 0).toLocaleString() + '/=</b>) yamehifadhiwa!' +
        '</div>' +

        '<div style="margin-bottom:8px;">' +
          '<label style="font-size:11.5px;font-weight:bold;color:#0f294a;display:block;margin-bottom:3px;">📞 Namba ya Simu ya Mzazi (Kutoka Taaluma — Unaweza Kuhariri):</label>' +
          '<input type="tel" id="dispParentPhoneInp" value="' + rawPhone + '" placeholder="Andika namba ya mzazi (mf. 0754XXXXXX)..." style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;font-weight:bold;">' +
        '</div>' +

        '<div style="margin-bottom:12px;">' +
          '<label style="font-size:11.5px;font-weight:bold;color:#0f294a;display:block;margin-bottom:3px;">✉️ Ujumbe wa Risiti Utakaotumwa Kwa Mzazi:</label>' +
          '<textarea id="dispParentMsgText" rows="4" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;line-height:1.45;">' + msgText + '</textarea>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">' +
          '<button type="button" onclick="sendDispatchSimSms()" style="background:#1d4ed8;color:#fff;border:none;padding:11px;border-radius:7px;font-weight:bold;font-size:12.5px;cursor:pointer;">' +
            '📱 Tuma SMS (Laini ya Simu)' +
          '</button>' +
          '<button type="button" onclick="sendDispatchWhatsApp()" style="background:#059669;color:#fff;border:none;padding:11px;border-radius:7px;font-weight:bold;font-size:12.5px;cursor:pointer;">' +
            '💬 Tuma Kwa WhatsApp' +
          '</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">' +
          '<button type="button" onclick="openGoogleMessagesWebForPc()" style="background:#0f294a;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;font-size:11.5px;cursor:pointer;">' +
            '💻 SMS Kwenye PC (Messages Web)' +
          '</button>' +
          '<button type="button" onclick="copyDispatchSmsText()" style="background:#475569;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;font-size:11.5px;cursor:pointer;">' +
            '📋 Nakili Ujumbe (Copy SMS)' +
          '</button>' +
        '</div>' +

        '<details style="background:#f8fafc;border:1px solid #cbd5e1;padding:8px;border-radius:6px;font-size:11.5px;">' +
          '<summary style="cursor:pointer;font-weight:bold;color:#1e3a8a;">⚙️ Unganisha Laini ya Simu Yako na PC (Android SMS Gateway - Hiari)</summary>' +
          '<div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">' +
            '<span>Weka App ya <b>Traccar SMS Gateway</b> kwenye simu yako ya Android kisha bandika URL & Token hapa ili PC itume SMS moja kwa moja kupitia laini ya simu yako:</span>' +
            '<input type="text" id="gwUrlInp" value="' + savedGwUrl + '" placeholder="Mfano: http://192.168.1.105:8082" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<input type="text" id="gwTokInp" value="' + savedGwTok + '" placeholder="Authorization Token kutoka kwenye App ya Simu" style="padding:6px;border:1px solid #cbd5e1;border-radius:4px;">' +
            '<button type="button" onclick="saveSimGatewayConfig()" style="background:#059669;color:#fff;border:none;padding:6px;border-radius:4px;font-weight:bold;cursor:pointer;">💾 Hifadhi Muunganiko wa Laini</button>' +
          '</div>' +
        '</details>' +
      '</div>';

    document.body.appendChild(modal);
  };

  window.saveSimGatewayConfig = function() {
    localStorage.setItem('sgb_sim_gateway_url', (document.getElementById('gwUrlInp')?.value || '').trim());
    localStorage.setItem('sgb_sim_gateway_token', (document.getElementById('gwTokInp')?.value || '').trim());
    alert('✅ Muunganiko wa Laini ya Simu umehifadhiwa!');
  };

  window.sendDispatchSimSms = function() {
    const ph = (document.getElementById('dispParentPhoneInp')?.value || '').trim();
    const txt = (document.getElementById('dispParentMsgText')?.value || '').trim();
    if (!ph) return alert('⚠️ Tafadhali weka namba ya simu ya mzazi kwanza!');
    triggerNativeSimSms(ph, txt);
  };

  window.sendDispatchWhatsApp = function() {
    const ph = (document.getElementById('dispParentPhoneInp')?.value || '').trim();
    const txt = (document.getElementById('dispParentMsgText')?.value || '').trim();
    triggerDirectWhatsApp(ph, txt);
  };

  window.openGoogleMessagesWebForPc = function() {
    const txt = (document.getElementById('dispParentMsgText')?.value || '').trim();
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    alert('📋 Ujumbe umenakiliwa! Sasa inafungua Google Messages for Web (google.com) ambapo unaweza kutuma SMS kutumia laini ya simu yako moja kwa moja kwenye PC.');
    window.open('https://google.com', '_blank', 'noopener');
  };

  window.copyDispatchSmsText = function() {
    const txt = (document.getElementById('dispParentMsgText')?.value || '').trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(() => alert('✅ Ujumbe wa SMS umenakiliwa!')).catch(() => {});
    }
  };

  // Nasa KILA malipo mapya yanayohifadhiwa kwenye jedwali lolote la malipo/risiti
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
          showInstantParentReceiptDispatchModal(record);
        }, 250);
      }
      return res;
    };

    SGB.sendWhatsApp = function(phone, text) {
      triggerDirectWhatsApp(phone, text);
    };
  }, 200);
})();
