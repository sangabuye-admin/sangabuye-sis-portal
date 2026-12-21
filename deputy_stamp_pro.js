// SANGABUYE SIS - DEPUTY HEADMASTER EXACT SIGNATURE STAMP + 15 MODERN A4 PDF REPORTS
(function() {
  function buildDeputyStampHtml(compact) {
    const h = compact ? '44px' : '74px';
    const fontSz = compact ? '8.5px' : '11.5px';
    const pad = compact ? '2px 6px' : '4px 14px';
    return (
      '<div class="sgb-dep-stamp-wrap" style="margin:6px 0 4px;display:inline-block;text-align:center;">' +
        '<div class="sgb-dep-stamp-img" style="display:block;">' +
          '<img src="deputy_stamp.png" alt="Muhuri wa Makamu Mkuu" style="max-height:' + h + ';display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
          '<div style="display:none;border:2.5px solid #3730a3;padding:' + pad + ';color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:' + fontSz + ';line-height:1.22;letter-spacing:0.5px;transform:rotate(-1deg);background:rgba(238,242,255,0.2);">' +
            'DEPUTY HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function injectDeputyStampIntoA4Docs() {
    document.querySelectorAll('.a4-doc').forEach(doc => {
      if (doc.dataset.depStamped === '1') return;
      doc.dataset.depStamped = '1';

      // 1. Upau wa chaguo la kuweka/kuondoa muhuri juu ya waraka (hauonekani wakati wa print: .no-print)
      const bar = document.createElement('div');
      bar.className = 'no-print';
      bar.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #cbd5e1;';
      bar.innerHTML =
        '<button type="button" class="btn b-blue" data-dep-toggle-stamp="1" style="padding:5px 10px;font-size:11px;background:#475569;">🚫 Ondoa Muhuri wa Makamu Mkuu</button>' +
        '<button type="button" class="btn b-green" onclick="window.print()" style="padding:5px 10px;font-size:11px;">🖨️ Chapisha / Hifadhi PDF (A4)</button>';
      doc.prepend(bar);

      // 2. Kama ni Fomu ya Clearance (safu ya 6: Makamu Mkuu wa Shule)
      const rows = Array.from(doc.querySelectorAll('tr'));
      const clrDepRow = rows.find(r => /Makamu Mkuu wa Shule/i.test(r.innerText || '') && r.querySelectorAll('td').length >= 4);
      if (clrDepRow) {
        const sigCell = clrDepRow.querySelectorAll('td')[3];
        if (sigCell && !sigCell.querySelector('.sgb-dep-stamp-wrap')) {
          sigCell.style.textAlign = 'center';
          sigCell.innerHTML = buildDeputyStampHtml(true);
        }
        return;
      }

      // 3. Tafuta mstari halisi wa sahihi (_______) ulioko chini ya barua au waraka (na SI juu/katikati!)
      const leafBlocks = Array.from(doc.querySelectorAll('div, p')).filter(el => {
        const txt = el.innerText || '';
        const hasChildBlocks = el.querySelector('div, p, table');
        return !hasChildBlocks && /_{6,}|MAKAMU MKUU|Kny:\s*MKUU WA SHULE/i.test(txt);
      });

      const sigBlock = leafBlocks.length > 0 ? leafBlocks[leafBlocks.length - 1] : null;
      if (sigBlock && !sigBlock.querySelector('.sgb-dep-stamp-wrap')) {
        // Kama mstari wa sahihi (_______) uko ndani ya sigBlock, chomeka muhuri HAPO HAPO juu ya mstari wa sahihi!
        const rawHtml = sigBlock.innerHTML;
        if (/_{6,}/.test(rawHtml)) {
          sigBlock.innerHTML = rawHtml.replace(/(<b>\s*_{6,}\s*<\/b>|<sub>\s*_{6,}\s*<\/sub>|<u>\s*_{6,}\s*<\/u>|_{6,})/, buildDeputyStampHtml(false) + '<br>$1');
        } else {
          const holder = document.createElement('div');
          holder.innerHTML = buildDeputyStampHtml(false);
          sigBlock.prepend(holder.firstElementChild);
        }
      }
    });
  }

  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest('button[data-dep-toggle-stamp]');
    if (!btn) return;
    const doc = btn.closest('.a4-doc');
    if (!doc) return;
    doc.querySelectorAll('.sgb-dep-stamp-img').forEach(st => {
      const hide = st.style.display !== 'none';
      st.style.display = hide ? 'none' : 'block';
      btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Makamu Mkuu' : '🚫 Ondoa Muhuri wa Makamu Mkuu';
      btn.style.background = hide ? '#1d4ed8' : '#475569';
    });
  });

  const obs = new MutationObserver(injectDeputyStampIntoA4Docs);
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    injectDeputyStampIntoA4Docs();
  } else {
    document.addEventListener('DOMContentLoaded', function() {
      obs.observe(document.body, { childList: true, subtree: true });
      injectDeputyStampIntoA4Docs();
    });
  }
  // 4. KITOVU CHA RIPOTI 15 ZA KISASA ZA MAKAMU MKUU WA SHULE (A4 PDF + MUHURI)
  const DEPUTY_15_REPORTS = [
    { id: 1, title: '1. Taarifa Kuu ya Utendaji wa Ofisi ya Makamu Mkuu (Executive Summary)' },
    { id: 2, title: '2. Ratiba Kamili ya Zamu za Walimu (Teachers On Duty Roster)' },
    { id: 3, title: '3. Muhtasari wa Ripoti za Kila Siku za Walimu wa Zamu (TOD Reports)' },
    { id: 4, title: '4. Daftari la Mahudhurio ya Watumishi (Staff Attendance Register)' },
    { id: 5, title: '5. Uchambuzi wa Watumishi Waliochelewa & Wasiokuwepo (Late/Absent)' },
    { id: 6, title: '6. Taarifa ya Ufundishaji wa Vipindi Darasani (Lesson Coverage)' },
    { id: 7, title: '7. Orodha ya Vipindi Vilivyokosa Walimu (Missed Periods Alert)' },
    { id: 8, title: '8. Ripoti ya Walimu Wabadala Waliosaidia Vipindi (Relief Teaching)' },
    { id: 9, title: '9. Daftari la Maombi ya Ruhusa Fupi za Walimu (Short Leave Log)' },
    { id: 10, title: '10. Ruhusa Zilizoidhinishwa vs Zilizokataliwa (Leave Decisions)' },
    { id: 11, title: '11. Taarifa ya Ukaguzi wa Usafi, Mabweni & Miundombinu' },
    { id: 12, title: '12. Daftari la Wageni Rasmi, Wakaguzi & Wazazi (Visitors Book)' },
    { id: 13, title: '13. Kumbukumbu za Matangazo & Maagizo ya Paredi (Assembly Log)' },
    { id: 14, title: '14. Hali ya Saini za Clearance za Wanafunzi (Clearance Status)' },
    { id: 15, title: '15. Muhtasari wa Nidhamu & Maadili ya Shule (Discipline Summary)' }
  ];

  window.applyDepReportPreset = function() {
    const p = document.getElementById('depRptPreset')?.value || 'ALL';
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d1 = document.getElementById('depRptStart');
    const d2 = document.getElementById('depRptEnd');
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

  function depInDateRange(rawDate, sDate, eDate) {
    if (!sDate && !eDate) return true;
    const dt = String(rawDate || '').slice(0, 10);
    if (!dt || dt.length < 10) return true;
    if (sDate && dt < sDate) return false;
    if (eDate && dt > eDate) return false;
    return true;
  }

  function buildDeputyReportBody(repId, sDate, eDate) {
    const sel = (t) => (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select(t) || []) : [];
    const rosters = sel('tod_rosters');
    const tods = sel('tod_duty_reports').filter(x => depInDateRange(x.duty_date || x.created_at, sDate, eDate));
    const atts = sel('staff_attendance').filter(x => depInDateRange(x.tx_date || x.created_at, sDate, eDate));
    const lessons = sel('lesson_coverage_logs').filter(x => depInDateRange(x.tx_date || x.created_at, sDate, eDate));
    const leaves = sel('leave_requests').filter(x => depInDateRange(x.leave_date || x.created_at, sDate, eDate));
    const insp = sel('deputy_inspections').filter(x => depInDateRange(x.tx_date || x.created_at, sDate, eDate));
    const vis = sel('deputy_visitors').filter(x => depInDateRange(x.tx_date || x.created_at, sDate, eDate));
    const anns = sel('school_announcements').filter(x => depInDateRange(x.created_at, sDate, eDate));
    const clrs = sel('student_clearances');
    const discs = sel('discipline_cases').filter(x => depInDateRange(x.tx_date || x.created_at, sDate, eDate));

    const tbl = (headers, rows, note) =>
      '<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">' +
        '<thead><tr style="background:#f1f5f9;">' + headers.map(h => '<th style="border:1px solid #000;padding:5.5px;">' + h + '</th>').join('') + '</tr></thead>' +
        '<tbody>' + (rows.length ? rows.join('') : '<tr><td colspan="' + headers.length + '" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi katika kipindi hiki.</td></tr>') + '</tbody>' +
      '</table>' +
      (note ? '<div style="background:#f8fafc;border:1px solid #000;padding:7px;font-size:12px;font-weight:bold;margin-bottom:12px;">' + note + '</div>' : '');

    switch (Number(repId)) {
      case 1:
        return tbl(['Na.', 'Eneo la Usimamizi wa Makamu Mkuu', 'Takwimu / Idadi'], [
          '<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Kumbukumbu za Mahudhurio ya Watumishi</td><td style="border:1px solid #000;padding:6px;"><b>' + atts.length + '</b> (Waliopo: ' + atts.filter(a => (a.status || '').includes('Yupo')).length + ')</td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Ufuatiliaji wa Vipindi Darasani</td><td style="border:1px solid #000;padding:6px;"><b>' + lessons.length + '</b> (Vimefundishwa: ' + lessons.filter(l => (l.status || '').includes('Kimefundishwa')).length + ')</td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Ripoti za Walimu wa Zamu (TOD)</td><td style="border:1px solid #000;padding:6px;"><b>' + tods.length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Maombi ya Ruhusa Fupi za Watumishi</td><td style="border:1px solid #000;padding:6px;"><b>' + leaves.length + '</b></td></tr>',
          '<tr><td style="border:1px solid #000;padding:6px;">5</td><td style="border:1px solid #000;padding:6px;">Ukaguzi wa Usafi & Miundombinu / Wageni</td><td style="border:1px solid #000;padding:6px;">Ukaguzi: <b>' + insp.length + '</b> | Wageni: <b>' + vis.length + '</b></td></tr>'
        ], 'MUHTASARI UMEANDALIWA NA KUTHIBITISHWA NA OFISI YA MAKAMU MKUU WA SHULE');

      case 2:
        return tbl(['Na.', 'Wiki', 'Tarehe', 'Mwalimu wa Zamu', 'Wasaidizi', 'Msisitizo'],
          rosters.map((r, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (r.week_label || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (r.date_range || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (r.teacher_1 || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + ([r.teacher_2, r.teacher_3].filter(Boolean).join(', ') || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (r.focus_note || '-') + '</td></tr>'),
          'JUMLA YA WIKI ZILIZOPANGIWA ZAMU: ' + rosters.length);

      case 3:
        return tbl(['Na.', 'Tarehe', 'Mwalimu wa Zamu', 'Usafi', 'Bweni / Chakula', 'Muhtasari wa Siku'],
          tods.map((t, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (t.duty_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (t.teacher_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (t.cleanliness || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (t.boarding_status || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (t.summary || '-') + '</td></tr>'),
          'JUMLA YA RIPOTI ZA ZAMU KIPINDI HIKI: ' + tods.length);

      case 4:
      case 5: {
        const list = repId === 5 ? atts.filter(a => !(a.status || '').includes('Yupo')) : atts;
        return tbl(['Na.', 'Tarehe', 'Jina la Mtumishi', 'Hali ya Mahudhurio', 'Aliyerekodi'],
          list.map((a, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (a.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (a.staff_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (a.status || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (a.recorded_by || '-') + '</td></tr>'),
          'JUMLA YA REKODI ZA MAHUDHURIO: ' + list.length);
      }

      case 6:
      case 7:
      case 8: {
        const list = repId === 7 ? lessons.filter(l => (l.status || '').includes('Hajakufundishwa')) : (repId === 8 ? lessons.filter(l => (l.status || '').includes('Mbadala')) : lessons);
        return tbl(['Na.', 'Tarehe', 'Mwalimu', 'Darasa & Somo', 'Hali ya Kipindi', 'Maelezo / Mwalimu Mbadala'],
          list.map((l, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (l.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (l.teacher_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (l.class_subject || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (l.status || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (l.cover_note || '-') + '</td></tr>'),
          'JUMLA YA VIPINDI VILIVYOREKODIWA: ' + list.length);
      }

      case 9:
      case 10: {
        const list = repId === 10 ? leaves.filter(l => !(l.status || '').toLowerCase().includes('pending')) : leaves;
        return tbl(['Na.', 'Mwalimu / Mtumishi', 'Sababu ya Ruhusa', 'Tarehe', 'Uamuzi wa Makamu Mkuu'],
          list.map((r, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (r.teacher_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (r.reason || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (r.leave_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (r.status || 'Pending') + '</b></td></tr>'),
          'JUMLA YA MAOMBI YA RUHUSA: ' + list.length);
      }

      case 11:
        return tbl(['Na.', 'Tarehe', 'Eneo Lililokaguliwa', 'Hali Iliyobainika & Hatua'],
          insp.map((x, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (x.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (x.area || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (x.note || '-') + '</td></tr>'),
          'JUMLA YA KAGUZI ZILIZOFANYIKA: ' + insp.length);

      case 12:
        return tbl(['Na.', 'Tarehe', 'Jina la Mgeni / Mzazi', 'Taasisi / Mzazi wa', 'Lengo la Ziara & Hatua'],
          vis.map((v, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (v.tx_date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (v.visitor_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (v.org || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (v.purpose || '-') + '</td></tr>'),
          'JUMLA YA WAGENI WALIOFIKA SHULENI: ' + vis.length);

      case 13:
        return tbl(['Na.', 'Tarehe', 'Kichwa cha Tangazo la Paredi', 'Mtoa Tangazo'],
          anns.map((a, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (a.created_at || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (a.title || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (a.author || '-') + '</td></tr>'),
          'JUMLA YA MATANGAZO YA PAREDI: ' + anns.length);

      case 14:
        return tbl(['Na.', 'Mwanafunzi', 'Kidato', 'Nidhamu', 'Maktaba', 'Taaluma', 'Darasa', 'Makamu Mkuu', 'Mkuu'],
          clrs.map((c, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (c.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (c.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.disc_status === 'SIGNED' ? '✅' : '⏳') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.lib_status === 'SIGNED' ? '✅' : '⏳') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.acad_status === 'SIGNED' ? '✅' : '⏳') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.class_status === 'SIGNED' ? '✅' : '⏳') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.dep_status === 'SIGNED' ? '✅' : '⏳') + '</td><td style="border:1px solid #000;padding:5px;text-align:center;">' + (c.hm_status === 'SIGNED' ? '✅' : '⏳') + '</td></tr>'),
          'JUMLA YA FOMU ZA CLEARANCE ZILIZOANZISHWA: ' + clrs.length);

      default:
        return tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Kosa', 'Hatua Iliyochukuliwa'],
          discs.map((d, i) => '<tr><td style="border:1px solid #000;padding:5px;">' + (i + 1) + '</td><td style="border:1px solid #000;padding:5px;">' + (d.tx_date || d.date || '-') + '</td><td style="border:1px solid #000;padding:5px;"><b>' + (d.student_name || '-') + '</b></td><td style="border:1px solid #000;padding:5px;">' + (d.class_name || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (d.offense || d.description || '-') + '</td><td style="border:1px solid #000;padding:5px;">' + (d.action_taken || d.status || '-') + '</td></tr>'),
          'JUMLA YA KESI ZA NIDHAMU: ' + discs.length);
    }
  }
  window.renderSelectedDeputyReport = function() {
    const repId = Number(document.getElementById('depRptCatalog')?.value || 1);
    const sDate = document.getElementById('depRptStart')?.value || '';
    const eDate = document.getElementById('depRptEnd')?.value || '';
    const meta = DEPUTY_15_REPORTS.find(x => x.id === repId) || DEPUTY_15_REPORTS[0];

    const prof = (typeof getDepProfile === 'function') ? getDepProfile() : { full_name: 'MAKAMU MKUU WA SHULE' };
    const depName = String(prof.full_name || 'MAKAMU MKUU WA SHULE').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodTxt = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Kipindi Chote cha Mfumo (All Time)';

    const bodyHtml = buildDeputyReportBody(repId, sDate, eDate);
    const box = document.getElementById('depReportA4Preview');
    if (!box) return;

    box.innerHTML =
      '<div id="depPrintableReportSheet" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:850px;margin:10px auto;">' +
        '<div class="no-print-dep" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA MAKAMU MKUU (A4):</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="depRptStampBtn" onclick="toggleDepReportStamp()" style="background:#475569;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🚫 Ondoa Muhuri wa Makamu Mkuu</button>' +
            '<button type="button" onclick="printDepReportClean()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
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
            '<div id="depRptStampSlot" style="display:block;margin-bottom:4px;">' +
              '<img src="deputy_stamp.png" alt="Muhuri wa Makamu Mkuu" style="max-height:74px;display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
              '<div style="display:none;border:2.5px solid #3730a3;padding:4px 14px;color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:11.5px;line-height:1.25;letter-spacing:0.6px;transform:rotate(-1deg);">DEPUTY HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.</div>' +
            '</div>' +
            '<div style="margin-top:16px;line-height:1.55;font-size:12.5px;">' +
              'Sahihi: ___________________________<br>' +
              '<b>' + depName + '</b><br>' +
              '<i>Makamu Mkuu wa Shule — S.S. Sangabuye</i><br>' +
              'Tarehe: <b>' + todayStr + '</b>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.toggleDepReportStamp = function() {
    const slot = document.getElementById('depRptStampSlot');
    const btn = document.getElementById('depRptStampBtn');
    if (!slot || !btn) return;
    const hide = slot.style.display !== 'none';
    slot.style.display = hide ? 'none' : 'block';
    btn.innerHTML = hide ? '🖋️ Weka Muhuri wa Makamu Mkuu' : '🚫 Ondoa Muhuri wa Makamu Mkuu';
    btn.style.background = hide ? '#1d4ed8' : '#475569';
  };

  window.printDepReportClean = function() {
    const doc = document.getElementById('depPrintableReportSheet');
    if (!doc) return;
    const clone = doc.cloneNode(true);
    const bar = clone.querySelector('.no-print-dep');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=920,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Ripoti ya Makamu Mkuu - S.S. Sangabuye</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#depPrintableReportSheet{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.openDeputyReportsHub = function() {
    const old = document.getElementById('sgbDepReportsHubModal');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'sgbDepReportsHubModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';
    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:960px;max-height:94vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">' +
          '<strong style="color:#0f294a;font-size:15px;">📊 RIPOTI 15 ZA KISASA ZA MAKAMU MKUU WA SHULE (A4 PDF + MUHURI)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbDepReportsHubModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:2fr 1.2fr 1fr 1fr auto;gap:8px;background:#f8fafc;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti (1 - 15):</label><select id="depRptCatalog" onchange="renderSelectedDeputyReport()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            DEPUTY_15_REPORTS.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kipindi (Mwezi/Robo/Muhula):</label><select id="depRptPreset" onchange="applyDepReportPreset();renderSelectedDeputyReport();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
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
          '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="depRptStart" onchange="renderSelectedDeputyReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="depRptEnd" onchange="renderSelectedDeputyReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<button type="button" onclick="renderSelectedDeputyReport()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha</button>' +
        '</div>' +

        '<div id="depReportA4Preview"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderSelectedDeputyReport();
  };

  // Weka kitufe cha Ripoti 15 JUU YA MENU YA KUSHOTO (.sb-menu)
  let tCount = 0;
  const sideTimer = setInterval(function() {
    tCount++;
    if (document.getElementById('sgbDep15ReportsBtn')) { clearInterval(sideTimer); return; }
    const sbMenu = document.querySelector('.sb-menu');
    if (sbMenu) {
      const btn = document.createElement('button');
      btn.id = 'sgbDep15ReportsBtn';
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.innerHTML = '📊 Ripoti 15 za Makamu (PDF)';
      btn.style.cssText = 'background:linear-gradient(90deg,#1d4ed8,#059669);color:#fff;font-weight:bold;margin-bottom:6px;border:1px solid #93c5fd;';
      btn.onclick = openDeputyReportsHub;
      sbMenu.prepend(btn);
      clearInterval(sideTimer);
    } else if (tCount >= 10) {
      clearInterval(sideTimer);
    }
  }, 300);
})();
