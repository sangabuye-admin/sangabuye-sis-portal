// SANGABUYE SIS - OFFICIAL DEPUTY HEADMASTER STAMP & SIGNED DOCUMENTS ENGINE
(function() {
  function getDeputyFullName() {
    const curr = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    if (curr.full_name || curr.name) return String(curr.full_name || curr.name).toUpperCase();
    const users = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('users_profile') || []) : [];
    const dep = users.find(u => /deputy|makamu/i.test(String(u.role || u.job_title || ''))) || {};
    return String(dep.full_name || dep.name || 'MAKAMU MKUU WA SHULE').toUpperCase();
  }

  function buildDeputySignatureBlockHtml(customDate) {
    const depName = getDeputyFullName();
    const dt = customDate || new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    return (
      '<div class="sgb-deputy-official-footer" style="margin-top:24px;padding-top:10px;display:flex;justify-content:flex-end;page-break-inside:avoid;break-inside:avoid;font-family:\'Times New Roman\',Georgia,serif;color:#000;">' +
        '<div style="text-align:center;min-width:270px;">' +
          '<div class="sgb-dep-stamp-visual" style="display:block;margin-bottom:6px;">' +
            '<img src="deputy_stamp.png" alt="Muhuri wa Makamu Mkuu wa Shule" style="max-height:76px;display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
            '<div style="display:none;border:2.5px solid #3730a3;padding:4px 14px;color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:11.5px;line-height:1.25;letter-spacing:0.6px;transform:rotate(-1deg);background:rgba(238,242,255,0.2);">' +
              'DEPUTY HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:16px;line-height:1.5;font-size:12.5px;">' +
            'Sahihi: ___________________________<br>' +
            '<b>' + depName + '</b><br>' +
            '<i>Makamu Mkuu wa Shule — S.S. Sangabuye</i><br>' +
            'Tarehe: <b>' + dt + '</b>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  // 1. AUTO-STAMP ENGINE: Inachomeka muhuri wa Makamu Mkuu kwenye waraka wowote unaofunguliwa kuchapishwa
  const origWinOpen = window.open;
  window.open = function(url, name, specs) {
    const win = origWinOpen.apply(this, arguments);
    if (win && (!url || url === '' || url === 'about:blank')) {
      const origWrite = win.document.write.bind(win.document);
      win.document.write = function(htmlStr) {
        let content = String(htmlStr || '');
        if (!content.includes('sgb-deputy-official-footer')) {
          const stampBlock = buildDeputySignatureBlockHtml();
          if (/<\/body>/i.test(content)) {
            content = content.replace(/<\/body>/i, stampBlock + '</body>');
          } else {
            content += stampBlock;
          }
        }
        return origWrite(content);
      };
    }
    return win;
  };

  // Pia kagua visanduku vyovyote vya kuchapisha ndani ya ukurasa wa deputy.html
  setInterval(function() {
    document.querySelectorAll('[id*="Print"], [id*="print"], [id*="Letter"], [id*="Report"], [id*="Slip"], .print-box, .a4-sheet').forEach(el => {
      if (el.innerHTML.trim().length > 80 && !el.querySelector('.sgb-deputy-official-footer') && !el.closest('#sgbDeputyDocsModal')) {
        const wrap = document.createElement('div');
        wrap.innerHTML = buildDeputySignatureBlockHtml();
        el.appendChild(wrap.firstElementChild);
      }
    });
  }, 900);

  // 2. NYARAKA 8 RASMI ZA OFISI YA MAKAMU MKUU WA SHULE (A4 PDF + MUHURI)
  const DEPUTY_DOCS = [
    { id: 1, title: '1. Taarifa ya Mahudhurio ya Watumishi (Staff Attendance Report)' },
    { id: 2, title: '2. Taarifa ya Ufundishaji wa Vipindi (Lesson Coverage Report)' },
    { id: 3, title: '3. Ratiba & Taarifa ya Walimu wa Zamu (TOD Roster & Duty Report)' },
    { id: 4, title: '4. Orodha ya Vibali na Likizo za Watumishi (Staff Leave Log)' },
    { id: 5, title: '5. Taarifa ya Ukaguzi wa Usafi na Mazingira (School Inspection)' },
    { id: 6, title: '6. Daftari la Wageni Waliofika Shuleni (Official Visitors Book)' },
    { id: 7, title: '7. Muhtasari wa Kesi za Nidhamu & Kamati (Discipline Summary)' },
    { id: 8, title: '8. Barua Rasmi ya Ofisi ya Makamu Mkuu (Official Memo / Permit)' }
  ];
  function getDeputyDocBodyHtml(docId) {
    const sel = (t) => (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select(t) || []) : [];
    const tbl = (headers, rows) =>
      '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;">' +
        '<thead><tr style="background:#f1f5f9;">' + headers.map(h => '<th style="border:1px solid #000;padding:6px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizosajiliwa bado.</td></tr>') + '</tbody>' +
      '</table>';

    switch (Number(docId)) {
      case 1: {
        const list = sel('staff_attendance');
        return tbl(['Na.', 'Tarehe', 'Jina la Mtumishi', 'Muda Kufika', 'Hali / Maelezo'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.staff_name || x.name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.time_in || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.status || 'Yupo') + '</td></tr>'));
      }
      case 2: {
        const list = sel('lesson_coverage_logs');
        return tbl(['Na.', 'Tarehe', 'Mwalimu', 'Somo & Kidato', 'Vipindi', 'Hali'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.teacher_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.subject || '-') + ' (' + (x.class_name || '-') + ')</td><td style="border:1px solid #000;padding:5px;">' + (x.periods || '1') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.status || 'Kimefundishwa') + '</td></tr>'));
      }
      case 3: {
        const list = sel('tod_rosters').concat(sel('tod_duty_reports'));
        return tbl(['Na.', 'Wiki / Tarehe', 'Walimu wa Zamu (TOD)', 'Taarifa / Matukio'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.week_label || x.duty_date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.teachers || x.teacher_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.report_summary || x.notes || 'Zamu imetekelezwa') + '</td></tr>'));
      }
      case 4: {
        const list = sel('leave_requests');
        return tbl(['Na.', 'Mtumishi', 'Aina ya Ruhusa / Likizo', 'Kuanzia - Hadi', 'Uamuzi / Hali'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.staff_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.reason || x.leave_type || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.start_date || '-') + ' hadi ' + (x.end_date || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.status || '-') + '</td></tr>'));
      }
      case 5: {
        const list = sel('deputy_inspections');
        return tbl(['Na.', 'Tarehe', 'Eneo Lililokaguliwa', 'Matokeo & Mapendekezo'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.area || x.title || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.findings || x.notes || '-') + '</td></tr>'));
      }
      case 6: {
        const list = sel('deputy_visitors');
        return tbl(['Na.', 'Tarehe', 'Jina la Mgeni', 'Taasisi / Anapotoka', 'Sababu ya Ujio', 'Simu'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.visit_date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.visitor_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.organization || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.purpose || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.phone || '-') + '</td></tr>'));
      }
      case 7: {
        const list = sel('discipline_cases');
        return tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Kosa', 'Adhabu / Hatua'],
          list.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.date || x.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.offense || x.description || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (x.action_taken || x.status || '-') + '</td></tr>'));
      }
      default:
        return (
          '<div style="border:1px solid #cbd5e1;padding:12px;margin-bottom:14px;font-size:13px;line-height:1.7;">' +
            '<b>KUMB. NA:</b> SGB/DHM/' + new Date().getFullYear() + '/' + String(Date.now()).slice(-3) + '<br>' +
            '<b>YAH: TAARIFA / KIBALI RASMI KUTOKA OFISI YA MAKAMU MKUU WA SHULE</b><br><br>' +
            '<div contenteditable="true" style="min-height:110px;border:1px dashed #94a3b8;padding:10px;background:#f8fafc;">' +
              'Bofya hapa kuandika ujumbe wa barua, kibali cha ruhusa, au maelekezo rasmi ya Ofisi ya Makamu Mkuu wa Shule kabla ya kuchapisha...' +
            '</div>' +
          '</div>'
        );
    }
  }

  window.renderDeputyOfficialDoc = function() {
    const docId = Number(document.getElementById('depDocSelect')?.value || 1);
    const meta = DEPUTY_DOCS.find(x => x.id === docId) || DEPUTY_DOCS[0];
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const area = document.getElementById('depA4PreviewBox');
    if (!area) return;

    area.innerHTML =
      '<div id="depPrintableA4Sheet" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:850px;margin:10px auto;">' +
        '<div class="no-print-dep" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 WARAKA RASMI WA MAKAMU MKUU (A4):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="depStampToggleBtn" onclick="toggleDeputyModalStamp()" style="background:#475569;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🚫 Ondoa Muhuri wa Makamu Mkuu</button>' +
            '<button type="button" onclick="printDeputyA4Clean()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:12px;margin-top:3px;"><b>Ofisi:</b> Makamu Mkuu wa Shule &nbsp;|&nbsp; <b>Tarehe:</b> ' + todayStr + '</div>' +
        '</div>' +

        getDeputyDocBodyHtml(docId) +
        buildDeputySignatureBlockHtml(todayStr) +
      '</div>';
  };

  window.toggleDeputyModalStamp = function() {
    const slot = document.querySelector('#depPrintableA4Sheet .sgb-dep-stamp-visual');
    const btn = document.getElementById('depStampToggleBtn');
    if (!slot || !btn) return;
    const hide = slot.style.display !== 'none';
    slot.style.display = hide ? 'none' : 'block';
    btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Makamu Mkuu' : '🚫 Ondoa Muhuri wa Makamu Mkuu';
    btn.style.background = hide ? '#1d4ed8' : '#475569';
  };

  window.printDeputyA4Clean = function() {
    const sheet = document.getElementById('depPrintableA4Sheet');
    if (!sheet) return;
    const clone = sheet.cloneNode(true);
    const bar = clone.querySelector('.no-print-dep');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=920,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Waraka wa Makamu Mkuu - S.S. Sangabuye</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#depPrintableA4Sheet{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.openDeputyDocsHub = function() {
    const old = document.getElementById('sgbDeputyDocsModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbDeputyDocsModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';
    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:940px;max-height:94vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">' +
          '<strong style="color:#0f294a;font-size:15px;">🖋️ NYARAKA & RIPOTI ZA MAKAMU MKUU WA SHULE (ZENYE MUHURI)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbDeputyDocsModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-bottom:12px;">' +
          '<select id="depDocSelect" onchange="renderDeputyOfficialDoc()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">' +
            DEPUTY_DOCS.map(d => '<option value="' + d.id + '">' + d.title + '</option>').join('') +
          '</select>' +
          '<button type="button" onclick="renderDeputyOfficialDoc()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">🔄 Onyesha</button>' +
        '</div>' +
        '<div id="depA4PreviewBox"></div>' +
      '</div>';
    document.body.appendChild(modal);
    renderDeputyOfficialDoc();
  };

  // Weka kitufe JUU YA MENU YA KUSHOTO ya Makamu Mkuu
  let tries = 0;
  const tmr = setInterval(function() {
    tries++;
    if (document.getElementById('sgbDeputyDocsBtn')) { clearInterval(tmr); return; }
    const sideBtn = document.querySelector('.sidebar button, aside button, nav button, button[onclick*="Tab"]');
    if (sideBtn && sideBtn.parentElement) {
      const b = document.createElement('button');
      b.id = 'sgbDeputyDocsBtn';
      b.type = 'button';
      b.className = sideBtn.className || '';
      b.innerHTML = '🖋️ Nyaraka & Muhuri (PDF)';
      b.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#1d4ed8,#059669);color:#fff;border:1px solid #93c5fd;padding:10px 12px;margin-bottom:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      b.onclick = openDeputyDocsHub;
      sideBtn.parentElement.prepend(b);
      clearInterval(tmr);
    } else if (tries >= 10) {
      clearInterval(tmr);
      const b = document.createElement('button');
      b.id = 'sgbDeputyDocsBtn';
      b.type = 'button';
      b.innerHTML = '🖋️ Nyaraka & Muhuri (PDF)';
      b.style.cssText = 'position:fixed;top:74px;left:16px;z-index:2147483645;background:linear-gradient(90deg,#0f294a,#1d4ed8);color:#fff;border:2px solid #fff;padding:8px 14px;border-radius:25px;font-weight:bold;font-size:12px;cursor:pointer;';
      b.onclick = openDeputyDocsHub;
      document.body.appendChild(b);
    }
  }, 350);
})();
