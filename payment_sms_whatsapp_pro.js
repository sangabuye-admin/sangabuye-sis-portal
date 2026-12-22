// SANGABUYE SIS - INSTANT PARENT SMS (SIM CARD) & WHATSAPP DISPATCHER FOR PC & MOBILE APK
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

  // Fungua App ya SMS ya Simu (Laini ya Simu) kwa Android / iOS / WebView
  window.triggerNativeSimSms = function(rawPhone, msgText) {
    const localNum = formatLocalSmsPhone(rawPhone);
    const encoded = encodeURIComponent(msgText);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const sep = isIOS ? '&' : '?';
    const smsUri = 'sms:' + localNum + sep + 'body=' + encoded;

    const a = document.createElement('a');
    a.href = smsUri;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 300);
  };

  // Fungua WhatsApp ya Mtumiaji (Mobile App au WhatsApp Web kwenye PC)
  window.triggerDirectWhatsApp = function(rawPhone, msgText) {
    const waNum = formatTzPhone(rawPhone);
    const encoded = encodeURIComponent(msgText);
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const url = waNum
      ? (isMobile ? 'https://whatsapp.com' + waNum + '&text=' + encoded : 'https://whatsapp.com' + waNum + '&text=' + encoded)
      : 'https://whatsapp.com' + encoded;

    const win = window.open(url, '_blank');
    if (!win) window.location.href = url;
  };
  window.showInstantParentReceiptDispatchModal = function(paymentObj) {
    const old = document.getElementById('sgbParentSmsDispatchModal');
    if (old) old.remove();

    const rawPhone = paymentObj.parent_phone || findParentPhoneForStudent(paymentObj.student_name);
    const msgText = buildPaymentSmsMessage(paymentObj);
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    const modal = document.createElement('div');
    modal.id = 'sgbParentSmsDispatchModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.84);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:490px;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:\'Segoe UI\',sans-serif;border-top:6px solid #059669;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #cbd5e1;padding-bottom:8px;margin-bottom:10px;">' +
          '<strong style="color:#065f46;font-size:15px;">📲 TUMA TAARIFA YA MALIPO KWA MZAZI PAPO HAPO</strong>' +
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
          '<button type="button" onclick="sendDispatchSimSms()" style="background:#1d4ed8;color:#fff;border:none;padding:10px;border-radius:7px;font-weight:bold;font-size:12.5px;cursor:pointer;">' +
            '📱 Tuma SMS (Laini ya Simu)' +
          '</button>' +
          '<button type="button" onclick="sendDispatchWhatsApp()" style="background:#059669;color:#fff;border:none;padding:10px;border-radius:7px;font-weight:bold;font-size:12.5px;cursor:pointer;">' +
            '💬 Tuma Kwa WhatsApp' +
          '</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<button type="button" onclick="openGoogleMessagesWebForPc()" style="background:#0f294a;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;font-size:11.5px;cursor:pointer;">' +
            '💻 SMS Kwenye PC (Messages Web)' +
          '</button>' +
          '<button type="button" onclick="copyDispatchSmsText()" style="background:#475569;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;font-size:11.5px;cursor:pointer;">' +
            '📋 Nakili Ujumbe (Copy SMS)' +
          '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    // Kama ni Simu / APK, fungua moja kwa moja App ya SMS ya Laini ya Simu papo hapo!
    if (isMobile && rawPhone) {
      setTimeout(function() {
        triggerNativeSimSms(rawPhone, msgText);
      }, 350);
    }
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
    window.open('https://google.com', '_blank');
  };

  window.copyDispatchSmsText = function() {
    const txt = (document.getElementById('dispParentMsgText')?.value || '').trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(() => alert('✅ Ujumbe wa SMS umenakiliwa!')).catch(() => {});
    }
  };

  // Nasa kila malipo mapya yanayohifadhiwa kwenye SGB.insert (accounting_receipts / fee_payments)
  let hookInstalled = false;
  const hookTimer = setInterval(function() {
    if (hookInstalled || typeof SGB === 'undefined' || typeof SGB.insert !== 'function') return;
    hookInstalled = true;
    clearInterval(hookTimer);

    const origInsert = SGB.insert.bind(SGB);
    SGB.insert = function(table, record) {
      const res = origInsert(table, record);
      const tLow = String(table || '').toLowerCase();
      if ((tLow === 'accounting_receipts' || tLow === 'fee_payments') && record && record.student_name) {
        setTimeout(function() {
          showInstantParentReceiptDispatchModal(record);
        }, 250);
      }
      return res;
    };

    // Pia rekebisha SGB.sendWhatsApp ya zamani ili ifanye kazi vizuri kwenye PC na Mobile APK
    SGB.sendWhatsApp = function(phone, text) {
      triggerDirectWhatsApp(phone, text);
    };
  }, 250);
})();
