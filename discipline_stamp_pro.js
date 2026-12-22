// SANGABUYE SIS - DISCIPLINE OFFICE & K.N.Y HEADMASTER STAMPS + 12 MODERN A4 PDF REPORTS
(function() {
  function buildStampWidget(type, compact) {
    const isHm = type === 'HM';
    const imgSrc = isHm ? 'hm_stamp.png' : 'discipline_stamp.png';
    const titleLine = isHm ? 'HEADMASTER' : 'DISCIPLINE MASTER';
    const h = compact ? '42px' : '74px';
    const fontSz = compact ? '8.5px' : '11.5px';
    const pad = compact ? '2px 6px' : '4px 14px';

    return (
      '<div class="sgb-disc-stamp-wrap" style="margin:6px 0 4px;display:inline-block;text-align:center;">' +
        '<div class="sgb-disc-stamp-img" style="display:block;">' +
          '<img src="' + imgSrc + '" alt="' + titleLine + '" style="max-height:' + h + ';display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
          '<div style="display:none;border:2.5px solid #3730a3;padding:' + pad + ';color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:' + fontSz + ';line-height:1.22;letter-spacing:0.5px;transform:rotate(-1deg);background:rgba(238,242,255,0.2);">' +
            titleLine + '<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function injectStampsIntoDisciplineLetters() {
    document.querySelectorAll('.letter-a4').forEach(doc => {
      if (doc.dataset.discStamped === '1') return;
      doc.dataset.discStamped = '1';

      // 1. Upau wa chaguo la kuweka/kuondoa muhuri juu ya barua (hauonekani wakati wa print: .no-print)
      const bar = document.createElement('div');
      bar.className = 'no-print';
      bar.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;';
      bar.innerHTML =
        '<button type="button" class="btn b-blue" data-disc-toggle-stamp="1" style="padding:5px 10px;font-size:11px;background:#475569;">🚫 Ondoa Muhuri</button>' +
        '<button type="button" class="btn b-green" onclick="window.print()" style="padding:5px 10px;font-size:11px;">🖨️ Chapisha / Hifadhi PDF (A4)</button>';
      doc.prepend(bar);

      // 2. Kama ni Hati ya Ahadi (ina jedwali lenye safu za "3. Kny: Mkuu wa Shule (Nidhamu)" na "4. Mkuu wa Shule (Muhuri)")
      const rows = Array.from(doc.querySelectorAll('tr'));
      const bondNidRow = rows.find(r => /Kny:\s*Mkuu wa Shule\s*\(Nidhamu\)/i.test(r.innerText || '') && r.querySelectorAll('td').length >= 3);
      const bondHmRow = rows.find(r => /4\.\s*Mkuu wa Shule/i.test(r.innerText || '') && r.querySelectorAll('td').length >= 3);
      if (bondNidRow || bondHmRow) {
        if (bondNidRow) {
          const td = bondNidRow.querySelectorAll('td')[2];
          if (td) { td.style.textAlign = 'center'; td.innerHTML = buildStampWidget('DISC', true); }
        }
        if (bondHmRow) {
          const td = bondHmRow.querySelectorAll('td')[2];
          if (td) { td.style.textAlign = 'center'; td.innerHTML = buildStampWidget('HM', true); }
        }
        return;
      }

      // 3. Kwa Barua za Wito (buildSummonsLetter) na Kusimamishwa (buildSuspensionLetter) zenye "Kny: MKUU WA SHULE"
      const leafBlocks = Array.from(doc.querySelectorAll('div, p')).filter(el => {
        const txt = el.innerText || '';
        const hasChildBlocks = el.querySelector('div, p, table');
        return !hasChildBlocks && /_{6,}|Kny:\s*MKUU WA SHULE/i.test(txt);
      });

      const sigBlock = leafBlocks.length > 0 ? leafBlocks[leafBlocks.length - 1] : null;
      if (sigBlock && !sigBlock.querySelector('.sgb-disc-stamp-wrap')) {
        const isKnyHm = /Kny:\s*MKUU WA SHULE/i.test(sigBlock.innerText || '');
        const stampType = isKnyHm ? 'HM' : 'DISC';
        const rawHtml = sigBlock.innerHTML;
        if (/_{6,}/.test(rawHtml)) {
          sigBlock.innerHTML = rawHtml.replace(/(<b>\s*_{6,}\s*<\/b>|<u>\s*_{6,}\s*<\/u>|_{6,})/, buildStampWidget(stampType, false) + '<br>$1');
        } else {
          const holder = document.createElement('div');
          holder.innerHTML = buildStampWidget(stampType, false);
          sigBlock.prepend(holder.firstElementChild);
        }
      }
    });
  }

  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest('button[data-disc-toggle-stamp]');
    if (!btn) return;
    const doc = btn.closest('.letter-a4');
    if (!doc) return;
    doc.querySelectorAll('.sgb-disc-stamp-img').forEach(st => {
      const hide = st.style.display !== 'none';
      st.style.display = hide ? 'none' : 'block';
      btn.innerHTML = hide ? '🖋️ Weka Muhuri' : '🚫 Ondoa Muhuri';
      btn.style.background = hide ? '#1d4ed8' : '#475569';
    });
  });

  const obs = new MutationObserver(injectStampsIntoDisciplineLetters);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    injectStampsIntoDisciplineLetters();
  } else {
    document.addEventListener('DOMContentLoaded', function() {
      obs.observe(document.body, { childList: true, subtree: true });
      injectStampsIntoDisciplineLetters();
    });
  }
  // 4. KITOVU CHA RIPOTI 12 ZA KISASA ZA OFISI YA NIDHAMU (A4 PDF + MUHURI)
  const DISC_12_REPORTS = [
    { id: 1, title: '1. Taarifa Kuu ya Nidhamu & Maadili ya Shule (Executive Summary)' },
    { id: 2, title: '2. Daftari la Kesi Zote za Kinidhamu (All Discipline Cases)' },
    { id: 3, title: '3. Orodha ya Wanafunzi Wenye Kizuizi cha Clearance (Blocked)' },
    { id: 4, title: '4. Orodha ya Wanafunzi Waliomaliza Adhabu (Cleared Cases)' },
    { id: 5, title: '5. Taarifa ya Kesi Kubwa & Kamati ya Nidhamu (Severe Cases)' },
    { id: 6, title: '6. Orodha ya Wanafunzi Waliopewa Pongezi & Tuzo (Commendations)' },
    { id: 7, title: '7. Muhtasari wa Vikao vya Kamati ya Nidhamu (Committee Minutes)' },
    { id: 8, title: '8. Uchambuzi wa Kesi za Nidhamu Kwa Kila Kidato (Form 1 - 6)' },
    { id: 9, title: '9. Orodha Kamili ya Baraza la Viongozi wa Wanafunzi (Prefects)' },
    { id: 10, title: '10. Taarifa ya Saini za Clearance za Ofisi ya Nidhamu' },
    { id: 11, title: '11. Ripoti ya Nidhamu Kwa Wanafunzi wa Bweni vs Kutwa' },
    { id: 12, title: '12. Taarifa ya Mwenendo wa Wanafunzi Kwa Mkuu wa Shule (A4)' }
  ];

  window.applyDiscRptPreset = function() {
    const p = document.getElementById('discRptPreset')?.value || 'ALL';
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d1 = document.getElementById('discRptStart');
    const d2 = document.getElementById('discRptEnd');
    if (!d1 || !d2) return;

    if (p === 'MONTH') { d1.value = `${y}-${m}-01`; d2.value = `${y}-${m}-31`; }
    else if (p === 'Q1') { d1.value = `${y}-01-01`; d2.value = `${y}-03-31`; }
    else if (p === 'Q2') { d1.value = `${y}-04-01`; d2.value = `${y}-06-30`; }
    else if (p === 'Q3') { d1.value = `${y}-07-01`; d2.value = `${y}-09-30`; }
    else if (p === 'Q4') { d1.value = `${y}-10-01`; d2.value = `${y}-12-31`; }
    else if (p === 'TERM1') { d1.value = `${y}-01-01`; d2.value = `${y}-06-30`; }
    else if (p === 'TERM2') { d1.value = `${y}-07-01`; d2.value = `${y}-12-31`; }
    else if (p === 'YEAR') { d1.value = `${y}-01-01`; d2.value = `${y}-12-31`; }
    else { d1.value = ''; d2.value = ''; }
  };

  function discInRange(rawDate, sDate, eDate) {
    if (!sDate && !eDate) return true;
    const dt = String(rawDate || '').slice(0, 10);
    if (!dt || dt.length < 10) return true;
    if (sDate && dt < sDate) return false;
    if (eDate && dt > eDate) return false;
    return true;
  }

  function buildDisciplineReportBody(repId, sDate, eDate) {
    const sel = (t) => (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select(t) || []) : [];
    const cases = sel('discipline_cases').filter(x => discInRange(x.tx_date, sDate, eDate));
    const meetings = sel('discipline_committee_logs').filter(x => discInRange(x.tx_date, sDate, eDate));
    const prefects = sel('school_prefects');
    const clrs = sel('student_clearances');

    const tbl = (headers, rows, note) =>
      '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">' +
        '<thead><tr style="background:#fef2f2;">' + headers.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana katika kipindi hiki.</td></tr>') + '</tbody>' +
      '</table>' +
      (note ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + note + '</div>' : '');

    const offenses = cases.filter(c => c.record_type !== 'PONGEZI');
    const praises = cases.filter(c => c.record_type === 'PONGEZI');

    switch (Number(repId)) {
      case 1:
      case 12:
        return tbl(['Na.', 'Kipengele cha Nidhamu & Maadili', 'Takwimu / Idadi'], [
          '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Kesi za Kinidhamu Zilizorekodiwa</td><td style="border:1px solid #000;padding:6px;"><b>' + offenses.length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Kesi Zinazozuia Clearance (Bado Zinaendelea)</td><td style="border:1px solid #000;padding:6px;"><b>' + offenses.filter(c => c.clearance_status !== 'CLEARED').length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Kesi Zilizomalizika (Cleared)</td><td style="border:1px solid #000;padding:6px;"><b>' + offenses.filter(c => c.clearance_status === 'CLEARED').length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Wanafunzi Waliopewa Pongezi / Tabia Njema</td><td style="border:1px solid #000;padding:6px;"><b>' + praises.length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">5</td><td style="border:1px solid #000;padding:6px;">Vikao vya Kamati ya Nidhamu / Baraza la Viongozi</td><td style="border:1px solid #000;padding:6px;">Vikao: <b>' + meetings.length + '</b> | Viongozi: <b>' + prefects.length + '</b></td></tr>'
        ], 'TAARIFA IMEANDALIWA NA KUTHUBITISHWA NA OFISI YA NIDHAMU YA SHULE');

      case 2:
      case 3:
      case 4:
      case 5:
      case 6: {
        let list = offenses;
        if (repId === 3) list = offenses.filter(c => c.clearance_status !== 'CLEARED');
        else if (repId === 4) list = offenses.filter(c => c.clearance_status === 'CLEARED');
        else if (repId === 5) list = offenses.filter(c => /kubwa|kamati/i.test(String(c.severity || '')));
        else if (repId === 6) list = praises;

        return tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Maelezo', 'Adhabu / Hatua', 'Clearance'],
          list.map((c, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (c.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (c.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (c.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (c.offense || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (c.action_taken || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (c.clearance_status || '-') + '</b></td></tr>'),
          'JUMLA YA REKODI KATIKA ORODHA HII: ' + list.length);
      }

      case 7:
        return tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Wajumbe & Mashahidi', 'Uamuzi wa Kamati'],
          meetings.map((m, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (m.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (m.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (m.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (m.witnesses || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (m.verdict || '-') + '</td></tr>'),
          'JUMLA YA VIKAO VYA KAMATI YA NIDHAMU: ' + meetings.length);

      case 8: {
        const byCls = {};
        offenses.forEach(c => { const k = c.class_name || 'Haijatajwa'; byCls[k] = (byCls[k] || 0) + 1; });
        return tbl(['Na.', 'Kidato / Mkondo', 'Idadi ya Kesi'],
          Object.entries(byCls).map(([k, v], i) => '<tr><td style="border:1px solid #000;padding:6px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:6px;"><b>' + k + '</b></td><td style="border:1px solid #000;padding:6px;text-align:center;"><b>' + v + '</b></td></tr>'),
          'JUMLA YA KESI MADARASA YOTE: ' + offenses.length);
      }

      case 9:
        return tbl(['Na.', 'Jina la Kiongozi', 'Kidato', 'Wadhifa / Cheo', 'Tarehe ya Uteuzi'],
          prefects.map((p, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (p.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (p.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (p.title || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (p.tx_date || '-') + '</td></tr>'),
          'JUMLA YA VIONGOZI WA BARAZA LA WANAFUNZI: ' + prefects.length);

      default:
        return tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Hali ya Nidhamu', 'Maoni ya Ofisi', 'Aliyesaini'],
          clrs.map((c, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (c.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (c.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (c.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (c.disc_status || 'PENDING') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (c.disc_comment || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (c.disc_signed_by || '-') + '</td></tr>'),
          'JUMLA YA FOMU ZA CLEARANCE ZILIZOHAKIKIWA: ' + clrs.length);
    }
  }

  window.renderSelectedDiscReport = function() {
    const repId = Number(document.getElementById('discRptCatalog')?.value || 1);
    const sDate = document.getElementById('discRptStart')?.value || '';
    const eDate = document.getElementById('discRptEnd')?.value || '';
    const meta = DISC_12_REPORTS.find(x => x.id === repId) || DISC_12_REPORTS[0];

    const prof = (typeof getMyProfile === 'function') ? getMyProfile() : { full_name: 'MWALIMU MKUU WA NIDHAMU' };
    const discName = String(prof.full_name || 'MWALIMU MKUU WA NIDHAMU').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodTxt = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Kipindi Chote cha Mfumo (All Time)';

    const bodyHtml = buildDisciplineReportBody(repId, sDate, eDate);
    const box = document.getElementById('discReportA4Preview');
    if (!box) return;

    box.innerHTML =
      '<div id="discPrintableReportSheet" style="background:#fff;border:2px solid #7f1d1d;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:850px;margin:10px auto;">' +
        '<div class="no-print-disc" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#fef2f2;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#7f1d1d;font-size:12.5px;">📄 HAKIKI RIPOTI YA OFISI YA NIDHAMU (A4):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="discRptStampSwitchBtn" onclick="switchDiscReportStampType()" style="background:#1d4ed8;color:#fff;border:none;padding:6px 10px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">🔄 Badili Muhuri (Nidhamu ↔ Mkuu wa Shule)</button>' +
            '<button type="button" id="discRptStampVisBtn" onclick="toggleDiscReportStampVis()" style="background:#475569;color:#fff;border:none;padding:6px 10px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11px;">🚫 Ondoa Muhuri</button>' +
            '<button type="button" onclick="printDiscReportClean()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:12px;margin-top:3px;"><b>Muda wa Taarifa:</b> ' + periodTxt + ' &nbsp;|&nbsp; <b>Tarehe ya Kutolewa:</b> ' + todayStr + '</div>' +
        '</div>' +

        bodyHtml +

        '<div style="display:flex;justify-content:flex-end;margin-top:24px;padding-top:8px;page-break-inside:avoid;">' +
          '<div style="text-align:center;min-width:270px;">' +
            '<div id="discRptStampSlot" data-stamp-mode="DISC" style="display:block;margin-bottom:4px;">' +
              buildStampWidget('DISC', false) +
            '</div>' +
            '<div style="margin-top:16px;line-height:1.55;font-size:12.5px;">' +
              'Sahihi: ___________________________<br>' +
              '<b>' + discName + '</b><br>' +
              '<i>Mwalimu Mkuu wa Nidhamu</i><br>' +
              '<b>K.n.y. MKUU WA SHULE</b><br>' +
              'Tarehe: <b>' + todayStr + '</b>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.switchDiscReportStampType = function() {
    const slot = document.getElementById('discRptStampSlot');
    if (!slot) return;
    const nextMode = slot.dataset.stampMode === 'HM' ? 'DISC' : 'HM';
    slot.dataset.stampMode = nextMode;
    slot.innerHTML = buildStampWidget(nextMode, false);
  };

  window.toggleDiscReportStampVis = function() {
    const slot = document.getElementById('discRptStampSlot');
    const btn = document.getElementById('discRptStampVisBtn');
    if (!slot || !btn) return;
    const hide = slot.style.display !== 'none';
    slot.style.display = hide ? 'none' : 'block';
    btn.innerHTML = hide ? '🖋️ Weka Muhuri' : '🚫 Ondoa Muhuri';
    btn.style.background = hide ? '#1d4ed8' : '#475569';
  };

  window.printDiscReportClean = function() {
    const doc = document.getElementById('discPrintableReportSheet');
    if (!doc) return;
    const clone = doc.cloneNode(true);
    const bar = clone.querySelector('.no-print-disc');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=920,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Ripoti ya Nidhamu - S.S. Sangabuye</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#discPrintableReportSheet{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.openDisciplineReportsHub = function() {
    const old = document.getElementById('sgbDiscReportsHubModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbDiscReportsHubModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';
    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:960px;max-height:94vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7f1d1d;padding-bottom:8px;margin-bottom:12px;">' +
          '<strong style="color:#7f1d1d;font-size:15px;">📊 RIPOTI 12 ZA KISASA ZA OFISI YA NIDHAMU (A4 PDF + MUHURI)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbDiscReportsHubModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:2fr 1.2fr 1fr 1fr auto;gap:8px;background:#fef2f2;padding:10px;border:1px solid #fecaca;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti (1 - 12):</label><select id="discRptCatalog" onchange="renderSelectedDiscReport()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            DISC_12_REPORTS.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kipindi (Mwezi/Robo/Muhula):</label><select id="discRptPreset" onchange="applyDiscRptPreset();renderSelectedDiscReport();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            '<option value="ALL">Muda Wote (All Time)</option>' +
            '<option value="MONTH">Mwezi Huu</option>' +
            '<option value="Q1">Robo ya 1 (Jan - Mar)</option>' +
            '<option value="Q2">Robo ya 2 (Apr - Jun)</option>' +
            '<option value="Q3">Robo ya 3 (Jul - Sep)</option>' +
            '<option value="Q4">Robo ya 4 (Okt - Des)</option>' +
            '<option value="TERM1">Muhula wa I (Jan - Jun)</option>' +
            '<option value="TERM2">Muhula wa II (Jul - Des)</option>' +
            '<option value="YEAR">Mwaka Mzima</option>' +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="discRptStart" onchange="renderSelectedDiscReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="discRptEnd" onchange="renderSelectedDiscReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<button type="button" onclick="renderSelectedDiscReport()" style="background:#b91c1c;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha</button>' +
        '</div>' +

        '<div id="discReportA4Preview"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderSelectedDiscReport();
  };

  // Weka kitufe cha Ripoti 12 JUU YA MENU YA KUSHOTO (.sb-menu)
  let tries = 0;
  const sideTimer = setInterval(function() {
    tries++;
    if (document.getElementById('sgbDisc12ReportsBtn')) { clearInterval(sideTimer); return; }
    const sbMenu = document.querySelector('.sb-menu');
    if (sbMenu) {
      const btn = document.createElement('button');
      btn.id = 'sgbDisc12ReportsBtn';
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.innerHTML = '📊 Ripoti 12 za Nidhamu (PDF)';
      btn.style.cssText = 'background:linear-gradient(90deg,#991b1b,#1d4ed8);color:#fff;font-weight:bold;margin-bottom:6px;border:1px solid #fca5a5;';
      btn.onclick = openDisciplineReportsHub;
      sbMenu.prepend(btn);
      clearInterval(sideTimer);
    } else if (tries >= 10) {
      clearInterval(sideTimer);
    }
  }, 300);
})();
