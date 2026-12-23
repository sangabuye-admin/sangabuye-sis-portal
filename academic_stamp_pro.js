// SANGABUYE SIS - ACADEMIC MASTER & HEADMASTER STAMPS FOR PROGRESS REPORTS + ALL EXAM BROADSHEET PDF
(function() {
  function buildStampHtml(type, compact) {
    const isHm = type === 'HM';
    const imgSrc = isHm ? 'hm_stamp.png' : 'academic_stamp.png';
    const titleLine = isHm ? 'HEADMASTER' : 'ACADEMIC MASTER';
    const h = compact ? '38px' : '72px';
    const fontSz = compact ? '8px' : '11.5px';
    const pad = compact ? '2px 6px' : '4px 14px';

    return (
      '<span class="sgb-acad-stamp-wrap" style="display:inline-block;vertical-align:middle;margin:2px 6px;text-align:center;">' +
        '<span class="sgb-acad-stamp-img" style="display:inline-block;">' +
          '<img src="' + imgSrc + '" alt="' + titleLine + '" style="max-height:' + h + ';display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
          '<span style="display:none;border:2px solid #3730a3;padding:' + pad + ';color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:' + fontSz + ';line-height:1.18;letter-spacing:0.4px;transform:rotate(-1deg);background:rgba(238,242,255,0.2);">' +
            titleLine + '<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.' +
          '</span>' +
        '</span>' +
      '</span>'
    );
  }

  function injectStampsIntoAcademicSheets() {
    // 1. Kwenye Ripoti za Maendeleo ya Mwanafunzi (#a4ReportsContainer .a4-sheet)
    const repBox = document.getElementById('a4ReportsContainer');
    if (repBox && repBox.querySelector('.a4-sheet') && !repBox.querySelector('#acadBatchStampCtrlBar')) {
      const ctrl = document.createElement('div');
      ctrl.id = 'acadBatchStampCtrlBar';
      ctrl.className = 'no-print';
      ctrl.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;max-width:790px;margin:0 auto 10px;padding:8px 12px;background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;';
      ctrl.innerHTML =
        '<button type="button" id="acadToggleAllStampsBtn" onclick="toggleAllAcademicSheetStamps()" style="background:#475569;color:#fff;border:none;padding:6px 12px;border-radius:6px;font-weight:bold;font-size:11.5px;cursor:pointer;">🚫 Ondoa Mihuri Kwenye Ripoti Zote</button>' +
        '<button type="button" class="btn btn-green" onclick="printA4Sheets(\'a4ReportsContainer\')">🖨️ Chapisha Ripoti Zenye Mihuri (A4)</button>';
      repBox.prepend(ctrl);
    }

    document.querySelectorAll('.a4-sheet').forEach(sheet => {
      if (sheet.dataset.acadStamped === '1') return;
      sheet.dataset.acadStamped = '1';

      // A. Kwenye Ripoti ya Maendeleo ya Mwanafunzi (Mtaaluma & Mkuu wa Shule)
      const divs = Array.from(sheet.querySelectorAll('div'));
      const acadDiv = divs.find(d => /Maoni ya Mwalimu wa Darasa \/ Mtaaluma:/i.test(d.innerText || '') && !d.querySelector('div'));
      const hmDiv = divs.find(d => /Maoni ya Mkuu wa Shule:/i.test(d.innerText || '') && !d.querySelector('div'));

      if (acadDiv) {
        acadDiv.innerHTML = acadDiv.innerHTML.replace(
          /(Saini:\s*_+)/i,
          '$1 ' + buildStampHtml('ACAD', true)
        );
      }
      if (hmDiv) {
        hmDiv.innerHTML = hmDiv.innerHTML.replace(
          /(Saini\s*&\s*Muhuri:\s*_+)/i,
          '$1 ' + buildStampHtml('HM', true)
        );
      }

      // B. Kwenye Cheti cha Kuhitimu Shule (renderLeavingCert)
      const lcHmBox = divs.find(d => /Sahihi\s*&\s*Muhuri\s*wa\s*Mkuu\s*wa\s*Shule/i.test(d.innerText || '') && !d.querySelector('div'));
      if (lcHmBox && !lcHmBox.querySelector('.sgb-acad-stamp-wrap')) {
        lcHmBox.innerHTML = lcHmBox.innerHTML.replace(
          /(<b>\s*MKUU WA SHULE\s*<\/b>)/i,
          '$1<br>' + buildStampHtml('HM', false)
        );
      }
    });
  }

  window.toggleAllAcademicSheetStamps = function() {
    const btn = document.getElementById('acadToggleAllStampsBtn');
    const stamps = document.querySelectorAll('#a4ReportsContainer .sgb-acad-stamp-img');
    if (!stamps.length) return;
    const hide = stamps[0].style.display !== 'none';
    stamps.forEach(s => { s.style.display = hide ? 'none' : 'inline-block'; });
    if (btn) {
      btn.innerHTML = hide ? '🖋️ Weka Mihuri Kwenye Ripoti Zote' : '🚫 Ondoa Mihuri Kwenye Ripoti Zote';
      btn.style.background = hide ? '#1d4ed8' : '#475569';
    }
  };

  const obs = new MutationObserver(injectStampsIntoAcademicSheets);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    injectStampsIntoAcademicSheets();
  } else {
    document.addEventListener('DOMContentLoaded', function() {
      obs.observe(document.body, { childList: true, subtree: true });
      injectStampsIntoAcademicSheets();
    });
  }
  // 2. KITOVU CHA MATOKEO YOTE YA DARASA / SHULE (ALL EXAM RESULTS BROADSHEET A4 PDF + MIHURI)
  window.renderAllResultsBroadsheetA4 = function() {
    const scope = document.getElementById('bsScopeSel')?.value || 'ALL_SCHOOL';
    const ex1 = document.getElementById('bsEx1Sel')?.value || 'ALL';
    const ex2 = document.getElementById('bsEx2Sel')?.value || 'NONE';

    if (typeof computeScopeSummaries !== 'function') {
      return alert('⚠️ Injini ya matokeo haijakamilika kupakia.');
    }

    const list = computeScopeSummaries(scope, ex1, ex2);
    const allUsers = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('users_profile') || []) : [];
    const hmUser = allUsers.find(u => ['headmaster', 'super_admin'].includes((u.role || '').toLowerCase()));
    const acUser = allUsers.find(u => (u.role || '').toLowerCase() === 'academic') || {};
    const hmName = (hmUser ? (hmUser.full_name || hmUser.username) : 'MKUU WA SHULE').toUpperCase();
    const acName = (acUser.full_name || acUser.username || 'MTAALUMA WA SHULE').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });

    const divCounts = { 'Div I': 0, 'Div II': 0, 'Div III': 0, 'Div IV': 0, 'Div 0': 0, 'INC': 0, 'ABS': 0 };
    list.forEach(s => {
      if (s.statusFlag === 'INC') divCounts['INC']++;
      else if (s.statusFlag === 'ABS') divCounts['ABS']++;
      else if (divCounts[s.div] !== undefined) divCounts[s.div]++;
    });

    const isCombined = ex2 && ex2 !== 'NONE' && ex1 !== 'ALL';
    const examTitle = ex1 === 'ALL' ? 'MATOKEO YA JUMLA YA MITIHANI YOTE' : (isCombined ? `${ex1} + ${ex2}` : ex1);

    const preview = document.getElementById('bsA4PreviewArea');
    if (!preview) return;

    preview.innerHTML =
      '<div id="bsPrintableSheet" style="background:#fff;border:2px solid #0f294a;padding:18px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:960px;margin:10px auto;">' +
        '<div class="no-print-bs" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:12px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI MATOKEO YOTE (A4 BROADSHEET):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="bsToggleStampsBtn" onclick="toggleBroadsheetStamps()" style="background:#475569;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🚫 Ondoa Mihuri Yote</button>' +
            '<button type="button" onclick="printBroadsheetCleanA4()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:10px;">' +
          '<div style="font-weight:bold;font-size:12.5px;">JAMHURI YA MUUNGANO WA TANZANIA — OFISI YA RAIS (TAMISEMI)</div>' +
          '<div style="font-weight:bold;font-size:17px;color:#064e3b;margin:2px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:11.5px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA</div>' +
          '<div style="font-weight:bold;font-size:13.5px;margin-top:6px;text-decoration:underline;">ORODHA KUU YA MATOKEO YA MITIHANI (EXAMINATION BROADSHEET)</div>' +
          '<div style="font-size:12px;margin-top:3px;"><b>Wigo / Darasa:</b> ' + scope + ' &nbsp;|&nbsp; <b>Mtihani:</b> ' + examTitle + ' &nbsp;|&nbsp; <b>Tarehe:</b> ' + todayStr + '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:space-around;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1px solid #000;padding:6px;margin-bottom:10px;font-size:11.5px;">' +
          '<span><b>Watahiniwa:</b> ' + list.length + '</span>' +
          '<span><b>Div I:</b> ' + divCounts['Div I'] + '</span>' +
          '<span><b>Div II:</b> ' + divCounts['Div II'] + '</span>' +
          '<span><b>Div III:</b> ' + divCounts['Div III'] + '</span>' +
          '<span><b>Div IV:</b> ' + divCounts['Div IV'] + '</span>' +
          '<span><b>Div 0:</b> ' + divCounts['Div 0'] + '</span>' +
          '<span><b>INC/ABS:</b> ' + (divCounts['INC'] + divCounts['ABS']) + '</span>' +
        '</div>' +

        '<table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:14px;">' +
          '<thead><tr style="background:#f1f5f9;">' +
            '<th style="border:1px solid #000;padding:5px;width:36px;">Nafasi</th>' +
            '<th style="border:1px solid #000;padding:5px;">Jina la Mwanafunzi</th>' +
            '<th style="border:1px solid #000;padding:5px;width:36px;">Jinsia</th>' +
            '<th style="border:1px solid #000;padding:5px;width:72px;">Kidato</th>' +
            '<th style="border:1px solid #000;padding:5px;">Alama za Masomo (Subject Grades)</th>' +
            '<th style="border:1px solid #000;padding:5px;width:54px;">Jumla</th>' +
            '<th style="border:1px solid #000;padding:5px;width:56px;">Wastani</th>' +
            '<th style="border:1px solid #000;padding:5px;width:44px;">Pts</th>' +
            '<th style="border:1px solid #000;padding:5px;width:68px;">Division</th>' +
          '</tr></thead>' +
          '<tbody>' +
            (list.length ? list.map(st => {
              const subTxt = st.subjects.length
                ? st.subjects.map(sb => `${sb.subject.slice(0, 4).toUpperCase()}: <b>${sb.score}</b>(${sb.grade})`).join(', ')
                : '<i>Hakufanya Mtihani (ABS)</i>';
              return '<tr>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;"><b>' + st.rank + '</b></td>' +
                '<td style="border:1px solid #000;padding:4px;"><b>' + st.name.toUpperCase() + '</b></td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;">' + (st.gender || '-') + '</td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;">' + st.cls + '</td>' +
                '<td style="border:1px solid #000;padding:4px;font-size:10px;">' + subTxt + '</td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;">' + st.total + '</td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;"><b>' + st.avg + '%</b></td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;">' + st.totalPts + '</td>' +
                '<td style="border:1px solid #000;padding:4px;text-align:center;"><b>' + st.div + '</b></td>' +
              '</tr>';
            }).join('') : '<tr><td colspan="9" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna matokeo yaliyopatikana katika darasa hili.</td></tr>') +
          '</tbody>' +
        '</table>' +

        '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-top:20px;padding-top:8px;page-break-inside:avoid;">' +
          '<div style="text-align:center;width:46%;">' +
            '<div class="bs-stamp-slot" style="display:block;margin-bottom:4px;">' + buildStampHtml('ACAD', false) + '</div>' +
            '<div style="margin-top:12px;font-size:12px;">Sahihi: ___________________________<br><b>' + acName + '</b><br><i>Mtaaluma wa Shule — S.S. Sangabuye</i><br>Tarehe: <b>' + todayStr + '</b></div>' +
          '</div>' +
          '<div style="text-align:center;width:46%;">' +
            '<div class="bs-stamp-slot" style="display:block;margin-bottom:4px;">' + buildStampHtml('HM', false) + '</div>' +
            '<div style="margin-top:12px;font-size:12px;">Sahihi: ___________________________<br><b>' + hmName + '</b><br><i>Mkuu wa Shule — S.S. Sangabuye</i><br>Tarehe: <b>' + todayStr + '</b></div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.toggleBroadsheetStamps = function() {
    const btn = document.getElementById('bsToggleStampsBtn');
    const slots = document.querySelectorAll('#bsPrintableSheet .bs-stamp-slot');
    if (!slots.length) return;
    const hide = slots[0].style.display !== 'none';
    slots.forEach(s => { s.style.display = hide ? 'none' : 'block'; });
    if (btn) {
      btn.innerHTML = hide ? '🖋️ Weka Mihuri Yote' : '🚫 Ondoa Mihuri Yote';
      btn.style.background = hide ? '#1d4ed8' : '#475569';
    }
  };

  window.printBroadsheetCleanA4 = function() {
    const sheet = document.getElementById('bsPrintableSheet');
    if (!sheet) return;
    const clone = sheet.cloneNode(true);
    const bar = clone.querySelector('.no-print-bs');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=980,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Matokeo Yote - S.S. Sangabuye</title><style>body{margin:0;padding:8mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#bsPrintableSheet{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 landscape;margin:8mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.openAllExamBroadsheetModal = function() {
    const old = document.getElementById('sgbExamBroadsheetModal');
    if (old) old.remove();

    const scopeOpts = (typeof scopeOptionsHtml === 'function')
      ? scopeOptionsHtml('ALL_SCHOOL')
      : '<option value="ALL_SCHOOL">Shule Nzima (All School)</option><option value="Form 1A">Form 1A</option><option value="Form 2A">Form 2A</option><option value="Form 3A">Form 3A</option><option value="Form 4A">Form 4A</option>';
    const exOpts = (typeof examOptionsHtml === 'function')
      ? '<option value="ALL">Mitihani Yote (Overall)</option>' + examOptionsHtml('Terminal')
      : '<option value="ALL">Mitihani Yote</option><option value="Terminal">Terminal</option><option value="Annual">Annual</option>';

    const modal = document.createElement('div');
    modal.id = 'sgbExamBroadsheetModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.84);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';
    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:1020px;max-height:94vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">' +
          '<strong style="color:#0f294a;font-size:15px;">📊 MATOKEO YOTE YA DARASA / SHULE (EXAMINATION BROADSHEET A4 PDF)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbExamBroadsheetModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1.5fr 1.5fr 1.5fr auto;gap:8px;background:#eff6ff;padding:10px;border:1px solid #93c5fd;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">1. Chagua Darasa / Shule:</label><select id="bsScopeSel" onchange="renderAllResultsBroadsheetA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' + scopeOpts + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">2. Chagua Mtihani wa 1:</label><select id="bsEx1Sel" onchange="renderAllResultsBroadsheetA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' + exOpts + '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">3. Unganisha Mtihani 2 (Hiari):</label><select id="bsEx2Sel" onchange="renderAllResultsBroadsheetA4()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="NONE">-- Mtihani Mmoja --</option>' + exOpts + '</select></div>' +
          '<button type="button" onclick="renderAllResultsBroadsheetA4()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha Matokeo</button>' +
        '</div>' +

        '<div id="bsA4PreviewArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderAllResultsBroadsheetA4();
  };

  // Weka kitufe cha Matokeo Yote JUU YA MENU YA KUSHOTO (.menu-btn parent)
  let tries = 0;
  const sideTmr = setInterval(function() {
    tries++;
    if (document.getElementById('sgbAcadBroadsheetBtn')) { clearInterval(sideTmr); return; }
    const sampleBtn = document.querySelector('.menu-btn');
    if (sampleBtn && sampleBtn.parentElement) {
      const btn = document.createElement('button');
      btn.id = 'sgbAcadBroadsheetBtn';
      btn.type = 'button';
      btn.className = 'menu-btn';
      btn.innerHTML = '📊 Matokeo Yote (Broadsheet PDF)';
      btn.style.cssText = 'background:linear-gradient(90deg,#1d4ed8,#059669);color:#fff;font-weight:bold;margin-bottom:6px;border:1px solid #93c5fd;width:100%;text-align:left;';
      btn.onclick = openAllExamBroadsheetModal;
      sampleBtn.parentElement.prepend(btn);
      clearInterval(sideTmr);
    } else if (tries >= 10) {
      clearInterval(sideTmr);
    }
  }, 300);
})();


// 3. SEARCH BAR & VICHUJIO (JINA, DARASA, JINSIA, KATEGORI) KWENYE SAJILI, HARIRI & FUTA WANAFUNZI
(function() {
  function buildAcadSearchClassesHtml() {
    let opts = '<option value="ALL">Madarasa Yote (F1–6)</option>' +
      '<optgroup label="Ngazi ya Kidato (Forms)">' +
        '<option value="FORM_1">Kidato cha 1 (Form 1 Yote)</option>' +
        '<option value="FORM_2">Kidato cha 2 (Form 2 Yote)</option>' +
        '<option value="FORM_3">Kidato cha 3 (Form 3 Yote)</option>' +
        '<option value="FORM_4">Kidato cha 4 (Form 4 Yote)</option>' +
        '<option value="FORM_5">Kidato cha 5 (Form 5 Yote)</option>' +
        '<option value="FORM_6">Kidato cha 6 (Form 6 Yote)</option>' +
      '</optgroup><optgroup label="Mikondo Maalum (A–F)">';
    for (let f = 1; f <= 6; f++) {
      ['A', 'B', 'C', 'D', 'E', 'F'].forEach(sec => {
        opts += '<option value="Form ' + f + sec + '">Form ' + f + sec + '</option>';
      });
    }
    return opts + '</optgroup>';
  }

  window.filterAcademicRegisteredStudents = function() {
    const q = (document.getElementById('acadStSearchInp')?.value || '').trim().toLowerCase();
    const cls = document.getElementById('acadStClassFilter')?.value || 'ALL';
    const gen = document.getElementById('acadStGenderFilter')?.value || 'ALL';
    const cat = document.getElementById('acadStCatFilter')?.value || 'ALL';

    const tbl = document.querySelector('#viewArea table');
    if (!tbl) return;

    let shownCount = 0;
    const rows = Array.from(tbl.querySelectorAll('tbody tr'));
    rows.forEach(tr => {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 6) return;

      const nameTxt = (tds[0]?.innerText || '').trim().toLowerCase();
      const genderTxt = (tds[1]?.innerText || '').trim().toUpperCase();
      const classTxt = (tds[2]?.innerText || '').trim().toUpperCase();
      const premTxt = (tds[4]?.innerText || '').trim().toLowerCase();
      const catTxt = (tds[6]?.innerText || 'Kutwa').trim().toLowerCase();

      const matchName = !q || nameTxt.includes(q) || premTxt.includes(q);
      let matchClass = true;
      if (cls !== 'ALL') {
        if (cls.startsWith('FORM_')) {
          const n = cls.split('_')[1];
          matchClass = classTxt.includes('FORM ' + n) || classTxt.includes('KIDATO CHA ' + n);
        } else {
          matchClass = classTxt === cls.toUpperCase();
        }
      }
      const matchGen = gen === 'ALL' || genderTxt === gen;
      const matchCat = cat === 'ALL' || catTxt.includes(cat.toLowerCase());

      const show = matchName && matchClass && matchGen && matchCat;
      tr.style.display = show ? '' : 'none';
      if (show) shownCount++;
    });

    const cntEl = document.getElementById('acadStMatchCount');
    if (cntEl) cntEl.innerText = 'Wanafunzi Wanaoonekana: ' + shownCount;
  };

  window.resetAcademicStudentSearch = function() {
    if (document.getElementById('acadStSearchInp')) document.getElementById('acadStSearchInp').value = '';
    if (document.getElementById('acadStClassFilter')) document.getElementById('acadStClassFilter').value = 'ALL';
    if (document.getElementById('acadStGenderFilter')) document.getElementById('acadStGenderFilter').value = 'ALL';
    if (document.getElementById('acadStCatFilter')) document.getElementById('acadStCatFilter').value = 'ALL';
    filterAcademicRegisteredStudents();
  };

  function injectAcademicStudentSearchBar() {
    const stFullInput = document.getElementById('stFull');
    const tbl = document.querySelector('#viewArea table');
    if (!stFullInput || !tbl || document.getElementById('acadStudentSearchBarBox')) return;

    const allSts = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('academic_students') || []) : [];
    const bar = document.createElement('div');
    bar.id = 'acadStudentSearchBarBox';
    bar.style.cssText = 'background:#eff6ff;border:1.5px solid #93c5fd;padding:10px;border-radius:8px;margin-bottom:10px;';
    bar.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">' +
        '<strong style="font-size:12px;color:#1e3a8a;">🔍 Tafuta Mwanafunzi Aliyesajiliwa (Kwa Jina, Darasa, Jinsia au Kategori):</strong>' +
        '<span id="acadStMatchCount" style="font-size:11.5px;font-weight:bold;color:#059669;">Wanafunzi Wote: ' + allSts.length + '</span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:2fr 1.1fr 0.8fr 1fr auto auto;gap:6px;align-items:center;">' +
        '<input type="text" id="acadStSearchInp" list="acadStNamesList" oninput="filterAcademicRegisteredStudents()" placeholder="Andika jina la mwanafunzi au PREM No..." style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12.5px;">' +
        '<datalist id="acadStNamesList">' + allSts.map(s => '<option value="' + (s.full_name || '') + '">' + (s.class_name || '') + '</option>').join('') + '</datalist>' +
        '<select id="acadStClassFilter" onchange="filterAcademicRegisteredStudents()" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' + buildAcadSearchClassesHtml() + '</select>' +
        '<select id="acadStGenderFilter" onchange="filterAcademicRegisteredStudents()" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          '<option value="ALL">Jinsia Zote</option>' +
          '<option value="M">M (Wavulana)</option>' +
          '<option value="F">F (Wasichana)</option>' +
        '</select>' +
        '<select id="acadStCatFilter" onchange="filterAcademicRegisteredStudents()" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
          '<option value="ALL">Kategori Zote</option>' +
          '<option value="Kutwa">Kutwa</option>' +
          '<option value="Hostel">Hostel</option>' +
          '<option value="Kambi ya Masomo">Kambi ya Masomo</option>' +
        '</select>' +
        '<button type="button" class="btn btn-blue" onclick="filterAcademicRegisteredStudents()">🔍 Tafuta</button>' +
        '<button type="button" class="btn btn-amber" onclick="resetAcademicStudentSearch()">🔄 Onyesha Wote</button>' +
      '</div>';

    tbl.parentNode.insertBefore(bar, tbl);
  }

  const searchObs = new MutationObserver(injectAcademicStudentSearchBar);
  if (document.body) {
    searchObs.observe(document.body, { childList: true, subtree: true });
    injectAcademicStudentSearchBar();
  }
})();
