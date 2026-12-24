// SANGABUYE SIS - DEPUTY HEADMASTER EXECUTIVE PRO (TANZANIA GOV LETTERHEAD, FOOTER ADDRESS & INDEPENDENT DEPUTY SIGNATURE/STAMP)
(function() {
  const DEP_REPORTS_12 = [
    { id: 1, title: '1. Taarifa Kuu ya Utendaji wa Ofisi ya Makamu Mkuu (Executive Summary)' },
    { id: 2, title: '2. Daftari la Mahudhurio ya Walimu & Watumishi (Staff Attendance Log)' },
    { id: 3, title: '3. Orodha ya Watumishi Waliochelewa / Waliokosa Kazini (Late & Absent Staff)' },
    { id: 4, title: '4. Ripoti ya Ufundishaji wa Vipindi Darasani (Lesson Coverage Report)' },
    { id: 5, title: '5. Orodha ya Vipindi Vilivyokosa Walimu (Missed Periods Audit)' },
    { id: 6, title: '6. Ratiba ya Zamu za Walimu (Teachers on Duty Roster A4)' },
    { id: 7, title: '7. Muhtasari wa Ripoti za Walimu wa Zamu (TOD Daily Reports)' },
    { id: 8, title: '8. Daftari la Kesi za Nidhamu za Wanafunzi (Discipline Cases Log)' },
    { id: 9, title: '9. Kumbukumbu za Maombi ya Ruhusa za Walimu (Staff Leave Requests)' },
    { id: 10, title: '10. Ripoti ya Ukaguzi wa Usafi, Mabweni & Miundombinu (Inspection Log)' },
    { id: 11, title: '11. Daftari la Wageni Rasmi, Wakaguzi & Wazazi (Visitors Register)' },
    { id: 12, title: '12. Hali ya Clearance za Wanafunzi (Student Clearance Audit A4)' }
  ];

  function formatSwahiliOrdinalDate(dt) {
    const d = dt ? new Date(dt) : new Date();
    if (isNaN(d.getTime())) return String(dt || '');
    const months = ['Januari', 'Februari', 'Machi', 'Aprili', 'Mei', 'Juni', 'Julai', 'Agosti', 'Septemba', 'Oktoba', 'Novemba', 'Desemba'];
    return d.getDate() + ' ' + months[d.getMonth()] + ', ' + d.getFullYear();
  }

  // Kichwa cha Barua cha Serikali (Nembo ya Taifa Kushoto, Maandishi Katikati, Nembo ya Shule Kulia)
  window.govHeaderDep = function(refNo, dt) {
    const dStr = formatSwahiliOrdinalDate(dt);
    return `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:10px;">
        <img src="nembo_taifa.png" alt="Nembo ya Taifa" style="width:20mm; height:20mm; object-fit:contain;" onerror="this.src='coat_of_arms.png'; this.onerror=function(){this.style.display='none';};">
        <div style="text-align:center; flex:1; line-height:1.3;">
          <div style="font-weight:bold; font-size:12px;">JAMHURI YA MUUNGANO WA TANZANIA</div>
          <div style="font-weight:bold; font-size:11.5px;">OFISI YA RAIS — TAWALA ZA MIKOA NA SERIKALI ZA MITAA (TAMISEMI)</div>
          <div style="font-weight:bold; font-size:11.5px;">HALMASHAURI YA MANISPAA YA ILEMELA</div>
          <div style="font-weight:bold; font-size:16px; margin-top:2px;">SHULE YA SEKONDARI SANGABUYE</div>
        </div>
        <img src="shule2.jpg" alt="Nembo ya Shule" style="width:20mm; height:20mm; object-fit:contain; border-radius:4px;" onerror="this.style.display='none';">
      </div>
      <div style="display:flex; justify-content:space-between; margin-bottom:14px; font-size:12.5px; font-weight:bold;">
        <div>Kumb. Na: ${refNo}</div>
        <div>Tarehe: ${dStr}</div>
      </div>`;
  };

  // Sehemu ya Saini & Muhuri wa Makamu Mkuu wa Shule Pekee + Anuani ya Chini (Footer kama TCRA)
  function depIndependentSignAndFooterHtml() {
    const prof = (typeof getDepProfile === 'function') ? getDepProfile() : { full_name: 'MAKAMU MKUU WA SHULE' };
    return `
      <div style="margin-top:28px; page-break-inside:avoid;">
        <div style="width:270px; margin:0 auto; text-align:center;">
          <div style="margin-bottom:4px;">Wako katika ujenzi wa Taifa,</div>
          <img src="deputy_stamp.png" alt="Muhuri wa Makamu Mkuu" style="max-height:74px; display:block; margin:4px auto;" onerror="this.src='hm_stamp.png'; this.onerror=function(){this.style.display='none';this.nextElementSibling.style.display='inline-block';};">
          <div style="display:none; border:2px solid #1e3a8a; padding:4px 12px; color:#1e3a8a; font-family:'Courier New',monospace; font-weight:bold; font-size:11px; line-height:1.25; margin:6px auto;">DEPUTY HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P.O. BOX 11898, ILEMELA-MWANZA</div>
          <div style="margin-top:22px; font-weight:bold; text-decoration:underline;">${prof.full_name.toUpperCase()}</div>
          <div style="font-weight:bold; font-size:12px;">MAKAMU MKUU WA SHULE</div>
        </div>
      </div>

      <div style="border-top:1.5px solid #000; margin-top:26px; padding-top:6px; text-align:center; font-size:10.5px; line-height:1.35; color:#000;">
        Ofisi ya Makamu Mkuu wa Shule, Shule ya Sekondari Sangabuye, 19 Br. ya Angelina Mabula, 33209 Sangabuye.<br>
        S.L.P 11898, Ilemela – Mwanza | Simu: +255 784 755 173 | Barua pepe: gervasmgumba@gmail.com
      </div>`;
  }

  function readDepTableSafe(tbl) {
    let arr = [];
    if (typeof SGB !== 'undefined' && typeof SGB.select === 'function') {
      const res = SGB.select(tbl);
      if (Array.isArray(res)) arr = arr.concat(res);
    }
    if (!arr.length) {
      try {
        const raw = JSON.parse(localStorage.getItem('sgb_' + tbl) || '[]');
        if (Array.isArray(raw)) arr = arr.concat(raw);
      } catch (e) {}
    }
    return arr;
  }

  function getUnifiedDeputyStudents() {
    const map = new Map();
    [...readDepTableSafe('academic_students'), ...readDepTableSafe('students'), ...readDepTableSafe('users_profile').filter(u => String(u.role || '').toLowerCase() === 'student')].forEach(s => {
      const nm = String(s.full_name || s.name || '').trim();
      if (!nm) return;
      if (!map.has(nm.toLowerCase())) {
        map.set(nm.toLowerCase(), {
          full_name: nm,
          class_name: s.class_name || s.form || '-',
          prem_no: s.prem_no || s.username || '-',
          gender: s.gender || '-',
          parent_phone: s.parent_phone || s.phone_number || s.phone || ''
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.full_name.localeCompare(b.full_name));
  }

  // Sasisha Barua za Watumishi (Kichupo cha 7) ziwe na muundo wa Serikali + Makamu Mkuu pekee
  window.buildStaffMemoA4 = function() {
    const tName = document.getElementById('mmStaff').value;
    const mType = document.getElementById('mmType').value;
    const mDate = document.getElementById('mmDate').value;
    const bodyHtml = document.getElementById('mmWordEditor').innerHTML;
    document.getElementById('memoPreviewArea').innerHTML = `
      <div class="no-print" style="text-align:right; max-width:210mm; margin:0 auto 8px;"><button class="btn b-green" onclick="window.print()">🖨️ Chapisha Barua (A4)</button></div>
      <div class="a4-doc">
        ${govHeaderDep('SGB/DEP/MEMO/' + Date.now().toString().slice(-4), mDate)}
        <p style="margin-bottom:12px;"><b>${tName.toUpperCase()}</b>,<br>Shule ya Sekondari Sangabuye,<br>S.L.P 11898,<br><b>ILEMELA – MWANZA.</b></p>
        <p style="font-weight:bold; text-decoration:underline; text-align:center; margin:14px 0;">YAH: ${mType}</p>
        <div style="text-align:justify;">${bodyHtml}</div>
        ${depIndependentSignAndFooterHtml()}
      </div>`;
  };

  // Sasisha Ratiba ya Zamu A4 (Kichupo cha 2) iwe na saini/muhuri wa Makamu Mkuu pekee + Footer
  window.printDutyRosterA4 = function() {
    const rosters = readDepTableSafe('tod_rosters');
    document.getElementById('rosterPrintArea').innerHTML = `
      <div class="a4-doc">
        ${govHeaderDep('SGB/DEP/TOD/' + new Date().getFullYear() + '/01', new Date().toISOString().slice(0, 10))}
        <div style="text-align:center; font-weight:bold; text-decoration:underline; font-size:13.5px; margin:8px 0 12px;">
          YAH: RATIBA RASMI YA ZAMU ZA WALIMU (TEACHERS ON DUTY ROSTER)
        </div>
        <p style="font-size:12.5px; text-align:justify; margin-bottom:10px;">
          Walimu waliotajwa kwenye jedwali hapa chini wanapaswa kusimamia usafi wa mazingira, mahudhurio ya asubuhi, chakula cha wanafunzi, nidhamu, na kuwasilisha ripoti ya siku katika <b>Ofisi ya Makamu Mkuu wa Shule</b>.
        </p>
        <table>
          <thead><tr><th style="width:75px;">Wiki</th><th style="width:135px;">Tarehe</th><th>Mwalimu wa Zamu</th><th>Wasaidizi (Kama Wapo)</th><th>Tukio / Msisitizo</th></tr></thead>
          <tbody>
            ${rosters.map(r => {
              const helpers = [r.teacher_2, r.teacher_3].filter(x => x && x.trim() !== '').join(', ');
              return `<tr><td><b>${r.week_label}</b></td><td>${r.date_range}</td><td><b>${r.teacher_1}</b></td><td>${helpers || '-'}</td><td>${r.focus_note || 'Uangalizi wa kawaida'}</td></tr>`;
            }).join('') || '<tr><td colspan="5">Hakuna ratiba iliyopangwa bado.</td></tr>'}
          </tbody>
        </table>
        ${depIndependentSignAndFooterHtml()}
      </div>`;
    setTimeout(() => window.print(), 300);
  };
  const origOpenDepTab = window.openDepTab;
  window.openDepTab = function(tab, btn) {
    if (tab !== 'dep_discipline' && tab !== 'dep_reports12') {
      if (typeof origOpenDepTab === 'function') origOpenDepTab(tab, btn);
      return;
    }

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    if (window.innerWidth <= 768) document.getElementById('depSidebar')?.classList.add('collapsed');

    const area = document.getElementById('depArea');
    if (!area) return;

    if (tab === 'dep_discipline') {
      const sts = getUnifiedDeputyStudents();
      const logs = readDepTableSafe('discipline_logs');
      area.innerHTML =
        '<div class="card no-print" style="border-left:4px solid #dc2626;">' +
          '<h3 style="margin:0 0 8px;color:#991b1b;">⚖️ 14. Usimamizi wa Nidhamu & Barua za Wito wa Wazazi (A4 + SMS)</h3>' +
          '<form onsubmit="saveDeputyDisciplineCase(event)" style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:8px;margin-bottom:10px;">' +
            '<div><label style="font-size:11px;font-weight:bold;">Chagua Mwanafunzi (Kutoka Taaluma):</label>' +
              '<input type="text" id="depDiscStName" list="depDiscStList" oninput="onDepDiscStudentPicked()" required placeholder="Andika herufi chache za jina...">' +
              '<datalist id="depDiscStList">' + sts.map(s => '<option value="' + s.full_name + '">' + s.class_name + ' | PREM: ' + s.prem_no + '</option>').join('') + '</datalist>' +
            '</div>' +
            '<div><label style="font-size:11px;font-weight:bold;">Aina ya Hatua / Kosa:</label>' +
              '<select id="depDiscType">' +
                '<option value="WITO WA MZAZI OFISI YA MAKAMU MKUU">📩 Wito wa Mzazi Shuleni</option>' +
                '<option value="ONYO KALI LA KINIDHAMU (FINAL WARNING)">⚠️ Onyo Kali la Kinidhamu</option>' +
                '<option value="KUSIMAMISHWA MASOMO (SUSPENSION)">⛔ Kusimamishwa Masomo</option>' +
                '<option value="UTORO SUGU DARASANI">🚨 Utoro Sugu Darasani</option>' +
                '<option value="PONGEZI ZA NIDHAMU BORA">🌟 Pongezi za Nidhamu Bora</option>' +
              '</select>' +
            '</div>' +
            '<div><label style="font-size:11px;font-weight:bold;">Tarehe ya Kikao / Tukio:</label>' +
              '<input type="date" id="depDiscDate" value="' + new Date().toISOString().slice(0, 10) + '" required>' +
            '</div>' +
            '<div style="grid-column:span 2;"><input type="text" id="depDiscNotes" required placeholder="Eleza kosa kwa kina, tarehe ya mzazi kufika shuleni, na masharti..."></div>' +
            '<button type="submit" class="btn b-red">💾 Hifadhi & Zalisha Barua ya A4</button>' +
          '</form>' +
          '<div id="depDiscStBadge"></div>' +
        '</div>' +

        '<div class="card no-print">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<h3 style="margin:0;">📋 Kumbukumbu za Nidhamu Shuleni (' + logs.length + ')</h3>' +
            '<input type="text" id="depDiscSearchInp" oninput="filterDepDiscRows()" placeholder="🔍 Tafuta jina la mwanafunzi au kosa..." style="width:230px;">' +
          '</div>' +
          '<table><thead><tr><th>Tarehe</th><th>Mwanafunzi</th><th>Kidato</th><th>Hatua / Aina</th><th>Maelezo</th><th>Barua & SMS</th></tr></thead>' +
          '<tbody id="depDiscTbody">' + renderDepDiscRowsHtml(logs) + '</tbody></table>' +
        '</div>' +
        '<div id="depDiscLetterArea"></div>';
      return;
    }

    // TAB 15: RIPOTI 12 ZA MAKAMU MKUU WA SHULE (A4)
    area.innerHTML =
      '<div class="card no-print" style="border-left:4px solid #1d4ed8;">' +
        '<h3 style="margin:0 0 10px;color:#0f294a;">📊 15. Ripoti 12 Rasmi za Ofisi ya Makamu Mkuu wa Shule (A4)</h3>' +
        '<div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:8px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti (1 - 12):</label><select id="depR12Select" onchange="renderDeputy12ReportDoc()">' +
            DEP_REPORTS_12.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="depR12Start" onchange="renderDeputy12ReportDoc()"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="depR12End" onchange="renderDeputy12ReportDoc()"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Tafuta Jina / Darasa:</label><input type="text" id="depR12Query" oninput="renderDeputy12ReportDoc()" placeholder="Andika jina..."></div>' +
          '<button type="button" class="btn b-blue" onclick="renderDeputy12ReportDoc()">🔄 Zalisha</button>' +
        '</div>' +
      '</div>' +
      '<div id="depR12PreviewArea"></div>';

    renderDeputy12ReportDoc();
  };

  window.onDepDiscStudentPicked = function() {
    const val = (document.getElementById('depDiscStName')?.value || '').trim();
    const box = document.getElementById('depDiscStBadge');
    if (!box) return;
    if (!val) { box.innerHTML = ''; return; }
    const st = getUnifiedDeputyStudents().find(s => s.full_name.toLowerCase() === val.toLowerCase());
    if (st) {
      box.innerHTML = '<div style="background:#eff6ff;border:1px solid #93c5fd;padding:6px 10px;border-radius:6px;font-size:12px;color:#1e3a8a;">✅ <b>Mwanafunzi:</b> ' + st.full_name.toUpperCase() + ' | <b>Kidato:</b> ' + st.class_name + ' | <b>PREM:</b> ' + st.prem_no + ' | <b>Simu ya Mzazi:</b> ' + (st.parent_phone || 'Haijajazwa') + '</div>';
    } else {
      box.innerHTML = '';
    }
  };

  function renderDepDiscRowsHtml(list) {
    return list.map((d, idx) =>
      '<tr>' +
        '<td>' + (d.created_at || d.tx_date || '-') + '</td>' +
        '<td><b>' + (d.student_name || '-') + '</b></td>' +
        '<td>' + (d.class_name || '-') + '</td>' +
        '<td><b>' + (d.incident_type || '-') + '</b></td>' +
        '<td>' + (d.notes || '-') + '</td>' +
        '<td style="white-space:nowrap;">' +
          '<button type="button" class="btn b-blue" style="padding:4px 7px;font-size:11px;" onclick="printDepDisciplineSummonsA4(' + idx + ')">📄 Barua A4</button> ' +
          '<button type="button" class="btn b-green" style="padding:4px 7px;font-size:11px;" onclick="sendDepParentSummonsSms(' + idx + ')">📱 SMS Mzazi</button>' +
        '</td>' +
      '</tr>'
    ).join('') || '<tr><td colspan="6">Hakuna rekodi za nidhamu zilizohifadhiwa bado.</td></tr>';
  }

  window.filterDepDiscRows = function() {
    const q = (document.getElementById('depDiscSearchInp')?.value || '').trim().toLowerCase();
    const list = readDepTableSafe('discipline_logs').filter(d =>
      !q || (d.student_name || '').toLowerCase().includes(q) || (d.incident_type || '').toLowerCase().includes(q) || (d.notes || '').toLowerCase().includes(q)
    );
    const tb = document.getElementById('depDiscTbody');
    if (tb) tb.innerHTML = renderDepDiscRowsHtml(list);
  };

  window.saveDeputyDisciplineCase = function(e) {
    e.preventDefault();
    const name = document.getElementById('depDiscStName').value.trim();
    const type = document.getElementById('depDiscType').value;
    const dt = document.getElementById('depDiscDate').value;
    const notes = document.getElementById('depDiscNotes').value.trim();
    const st = getUnifiedDeputyStudents().find(s => s.full_name.toLowerCase() === name.toLowerCase());
    const prof = (typeof getDepProfile === 'function') ? getDepProfile() : { full_name: 'Makamu Mkuu wa Shule' };

    if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('discipline_logs', {
        student_name: st ? st.full_name : name,
        class_name: st ? st.class_name : '-',
        parent_phone: st ? st.parent_phone : '',
        incident_type: type,
        notes: notes,
        created_at: dt,
        reported_by: prof.full_name
      });
    }
    alert('✅ Taarifa ya nidhamu imehifadhiwa!');
    openDepTab('dep_discipline');
  };

  window.printDepDisciplineSummonsA4 = function(idx) {
    const logs = readDepTableSafe('discipline_logs');
    const item = logs[idx];
    if (!item) return;
    const refNo = 'SGB/DEP/NIDH/' + Date.now().toString().slice(-4);
    const area = document.getElementById('depDiscLetterArea');
    if (!area) return;

    area.innerHTML =
      '<div class="no-print" style="text-align:right;max-width:210mm;margin:10px auto 6px;"><button type="button" class="btn b-green" onclick="window.print()">🖨️ Chapisha Barua Rasmi (A4)</button></div>' +
      '<div class="a4-doc">' +
        govHeaderDep(refNo, item.created_at) +
        '<p style="margin-bottom:12px;">Mzazi / Mlezi wa <b>' + String(item.student_name || '').toUpperCase() + '</b>,<br>Kidato cha <b>' + (item.class_name || '-') + '</b>,<br>Shule ya Sekondari Sangabuye,<br>S.L.P 11898,<br><b>ILEMELA – MWANZA.</b></p>' +
        '<p style="font-weight:bold;text-decoration:underline;text-align:center;font-size:13.5px;margin:14px 0;">YAH: ' + String(item.incident_type || 'TAARIFA YA KINIDHAMU').toUpperCase() + '</p>' +
        '<p style="text-align:justify;">Tafadhali husika na kichwa cha habari hapo juu. Ofisi ya Makamu Mkuu wa Shule ya Sekondari Sangabuye inapenda kukutaarifu kuhusu mwenendo na nidhamu ya mwanao tajwa hapo juu:</p>' +
        '<div style="border:1.5px solid #000;background:#f8fafc;padding:10px 12px;margin:12px 0;"><b>Maelezo Kamili ya Kesi / Maagizo:</b><br>' + (item.notes || '-') + '</div>' +
        '<p style="text-align:justify;">Unaombwa kufika shuleni bila kukosa katika <b>Ofisi ya Makamu Mkuu wa Shule</b> ili tujadili na kumaliza suala hili kwa mustakabali mwema wa elimu ya mwanao.</p>' +
        depIndependentSignAndFooterHtml() +
      '</div>';
    area.scrollIntoView({ behavior: 'smooth' });
  };

  window.sendDepParentSummonsSms = function(idx) {
    const item = readDepTableSafe('discipline_logs')[idx];
    if (!item) return;
    const st = getUnifiedDeputyStudents().find(s => s.full_name.toLowerCase() === String(item.student_name || '').toLowerCase());
    let phone = item.parent_phone || (st ? st.parent_phone : '');
    if (!phone) phone = prompt('Weka namba ya simu ya Mzazi/Mlezi wa ' + item.student_name + ':', '');
    if (!phone) return;
    const cleanPhone = phone.startsWith('+255') ? ('0' + phone.slice(4)) : phone;
    const msg = 'SHULE YA SEKONDARI SANGABUYE (+255615000305): Mzazi/Mlezi wa ' + String(item.student_name).toUpperCase() + ' (' + (item.class_name || '-') + '), unaombwa kufika Ofisi ya Makamu Mkuu wa Shule kuhusu: ' + item.incident_type + ' (' + item.notes + '). Asante.';

    if (window.AppInventor && typeof window.AppInventor.setWebViewString === 'function') {
      window.AppInventor.setWebViewString('SEND_SMS|' + cleanPhone + '|' + msg);
      alert('✅ SMS ya wito imetumwa kutoka laini ya ofisi (+255615000305) kwenda ' + cleanPhone + '!');
    } else if (typeof SGB !== 'undefined' && SGB.insert) {
      SGB.insert('sms_outbox', { to_phone: cleanPhone, from_sim: '+255615000305', message: msg, status: 'PENDING', tx_date: new Date().toISOString() });
      alert('📡 Ombi la SMS limetumwa kwenye Cloud! Simu ya ofisi (+255615000305) itatuma wito kwenda ' + cleanPhone + ' mara moja.');
    }
  };

  window.renderDeputy12ReportDoc = function() {
    const id = Number(document.getElementById('depR12Select')?.value || 1);
    const sDate = document.getElementById('depR12Start')?.value || '';
    const eDate = document.getElementById('depR12End')?.value || '';
    const q = (document.getElementById('depR12Query')?.value || '').trim().toLowerCase();
    const meta = DEP_REPORTS_12.find(x => x.id === id) || DEP_REPORTS_12[0];

    const inRange = (dt) => (!sDate || !dt || dt >= sDate) && (!eDate || !dt || dt <= eDate);
    const att = readDepTableSafe('staff_attendance').filter(x => inRange(x.tx_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const lessons = readDepTableSafe('lesson_coverage_logs').filter(x => inRange(x.tx_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const rosters = readDepTableSafe('tod_rosters').filter(x => !q || JSON.stringify(x).toLowerCase().includes(q));
    const tods = readDepTableSafe('tod_duty_reports').filter(x => inRange(x.duty_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const discs = readDepTableSafe('discipline_logs').filter(x => inRange(x.created_at) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const leaves = readDepTableSafe('leave_requests').filter(x => inRange(x.leave_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const insp = readDepTableSafe('deputy_inspections').filter(x => inRange(x.tx_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const vis = readDepTableSafe('deputy_visitors').filter(x => inRange(x.tx_date) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    const clrs = readDepTableSafe('student_clearances').filter(x => !q || JSON.stringify(x).toLowerCase().includes(q));

    const tbl = (heads, rows) =>
      '<table><thead><tr>' + heads.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.join('') : '<tr><td colspan="' + heads.length + '" style="text-align:center;">Hakuna rekodi zilizopatikana.</td></tr>') + '</tbody></table>';

    let bodyHtml = '';
    if (id === 1) {
      bodyHtml = tbl(['Na.', 'Kipengele cha Utendaji wa Shule', 'Idadi / Takwimu'], [
        '<tr><td>1</td><td>Kumbukumbu za Mahudhurio ya Watumishi</td><td><b>' + att.length + '</b></td></tr>',
        '<tr><td>2</td><td>Vipindi Vilivyofuatiliwa Darasani</td><td><b>' + lessons.length + '</b> (Vilivyokosa: <b>' + lessons.filter(l => (l.status || '').includes('Hajakufundishwa')).length + '</b>)</td></tr>',
        '<tr><td>3</td><td>Kesi za Nidhamu Zilizorekodiwa</td><td><b>' + discs.length + '</b></td></tr>',
        '<tr><td>4</td><td>Ripoti za Walimu wa Zamu (TOD)</td><td><b>' + tods.length + '</b></td></tr>',
        '<tr><td>5</td><td>Maombi ya Ruhusa za Watumishi</td><td><b>' + leaves.length + '</b></td></tr>',
        '<tr><td>6</td><td>Fomu za Clearance za Wanafunzi</td><td><b>' + clrs.length + '</b></td></tr>'
      ]);
    } else if (id === 2 || id === 3) {
      const sub = id === 3 ? att.filter(a => !(a.status || '').includes('Yupo')) : att;
      bodyHtml = tbl(['Na.', 'Tarehe', 'Mtumishi', 'Hali ya Mahudhurio', 'Aliyerekodi'],
        sub.map((a, i) => '<tr><td>' + (i + 1) + '</td><td>' + (a.tx_date || '-') + '</td><td><b>' + (a.staff_name || '-') + '</b></td><td>' + (a.status || '-') + '</td><td>' + (a.recorded_by || '-') + '</td></tr>'));
    } else if (id === 4 || id === 5) {
      const sub = id === 5 ? lessons.filter(l => (l.status || '').includes('Hajakufundishwa')) : lessons;
      bodyHtml = tbl(['Na.', 'Tarehe', 'Mwalimu', 'Darasa & Somo', 'Hali', 'Maelezo / Mbadala'],
        sub.map((l, i) => '<tr><td>' + (i + 1) + '</td><td>' + (l.tx_date || '-') + '</td><td><b>' + (l.teacher_name || '-') + '</b></td><td>' + (l.class_subject || '-') + '</td><td>' + (l.status || '-') + '</td><td>' + (l.cover_note || '-') + '</td></tr>'));
    } else if (id === 6) {
      bodyHtml = tbl(['Wiki', 'Tarehe', 'Mwalimu wa Zamu', 'Wasaidizi', 'Msisitizo'],
        rosters.map(r => '<tr><td><b>' + r.week_label + '</b></td><td>' + (r.date_range || '-') + '</td><td><b>' + r.teacher_1 + '</b></td><td>' + ([r.teacher_2, r.teacher_3].filter(Boolean).join(', ') || '-') + '</td><td>' + (r.focus_note || '-') + '</td></tr>'));
    } else if (id === 7) {
      bodyHtml = tbl(['Tarehe', 'Mwalimu wa Zamu', 'Usafi', 'Bweni & Chakula', 'Muhtasari'],
        tods.map(t => '<tr><td>' + (t.duty_date || '-') + '</td><td><b>' + (t.teacher_name || '-') + '</b></td><td>' + (t.cleanliness || '-') + '</td><td>' + (t.boarding_status || '-') + '</td><td>' + (t.summary || '-') + '</td></tr>'));
    } else if (id === 8) {
      bodyHtml = tbl(['Na.', 'Tarehe', 'Mwanafunzi', 'Kidato', 'Hatua / Kosa', 'Maelezo'],
        discs.map((d, i) => '<tr><td>' + (i + 1) + '</td><td>' + (d.created_at || '-') + '</td><td><b>' + (d.student_name || '-') + '</b></td><td>' + (d.class_name || '-') + '</td><td><b>' + (d.incident_type || '-') + '</b></td><td>' + (d.notes || '-') + '</td></tr>'));
    } else if (id === 9) {
      bodyHtml = tbl(['Tarehe', 'Mwalimu', 'Sababu ya Ruhusa', 'Hali'],
        leaves.map(r => '<tr><td>' + (r.leave_date || '-') + '</td><td><b>' + (r.teacher_name || '-') + '</b></td><td>' + (r.reason || '-') + '</td><td><b>' + (r.status || '-') + '</b></td></tr>'));
    } else if (id === 10) {
      bodyHtml = tbl(['Tarehe', 'Eneo Lililokaguliwa', 'Hali & Hatua'],
        insp.map(i => '<tr><td>' + (i.tx_date || '-') + '</td><td><b>' + (i.area || '-') + '</b></td><td>' + (i.note || '-') + '</td></tr>'));
    } else if (id === 11) {
      bodyHtml = tbl(['Tarehe', 'Jina la Mgeni / Mzazi', 'Taasisi / Mwanafunzi', 'Lengo la Ziara'],
        vis.map(v => '<tr><td>' + (v.tx_date || '-') + '</td><td><b>' + (v.visitor_name || '-') + '</b></td><td>' + (v.org || '-') + '</td><td>' + (v.purpose || '-') + '</td></tr>'));
    } else {
      bodyHtml = tbl(['Mwanafunzi', 'Kidato', 'Nidhamu', 'Maktaba', 'Taaluma', 'Makamu Mkuu', 'Mkuu wa Shule'],
        clrs.map(c => '<tr><td><b>' + c.student_name + '</b></td><td>' + (c.class_name || '-') + '</td><td>' + (c.disc_status || '⏳') + '</td><td>' + (c.lib_status || '⏳') + '</td><td>' + (c.acad_status || '⏳') + '</td><td>' + (c.dep_status || '⏳') + '</td><td>' + (c.hm_status || '⏳') + '</td></tr>'));
    }

    const box = document.getElementById('depR12PreviewArea');
    if (!box) return;
    box.innerHTML =
      '<div class="no-print" style="text-align:right;max-width:210mm;margin:0 auto 8px;"><button type="button" class="btn b-green" onclick="window.print()">🖨️ Chapisha / Hifadhi PDF (A4)</button></div>' +
      '<div class="a4-doc">' +
        govHeaderDep('SGB/DEP/RPT/' + Date.now().toString().slice(-4), new Date().toISOString().slice(0, 10)) +
        '<h3 style="text-align:center;text-decoration:underline;margin:8px 0 12px;">' + meta.title.toUpperCase() + '</h3>' +
        bodyHtml +
        depIndependentSignAndFooterHtml() +
      '</div>';
  };

  function injectDeputyExtraTabs() {
    const menu = document.querySelector('.sb-menu');
    if (!menu || document.getElementById('depTab14Btn')) return;

    const btn14 = document.createElement('button');
    btn14.id = 'depTab14Btn';
    btn14.type = 'button';
    btn14.className = 'tab-btn';
    btn14.innerHTML = '⚖️ 14. Nidhamu & Barua za Wito';
    btn14.onclick = function() { openDepTab('dep_discipline', btn14); };

    const btn15 = document.createElement('button');
    btn15.id = 'depTab15Btn';
    btn15.type = 'button';
    btn15.className = 'tab-btn';
    btn15.innerHTML = '📊 15. Ripoti 12 za Makamu Mkuu';
    btn15.onclick = function() { openDepTab('dep_reports12', btn15); };

    menu.appendChild(btn14);
    menu.appendChild(btn15);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectDeputyExtraTabs);
  } else {
    injectDeputyExtraTabs();
  }
})();
