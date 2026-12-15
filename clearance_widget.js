// SANGABUYE SIS - UNIVERSAL MULTI-DEPARTMENT CLEARANCE WIDGET + DIRECT A4 PDF DOWNLOAD
(function() {
  const path = window.location.pathname.toLowerCase();
  let deptKey = 'class';
  let deptTitle = 'Mlezi wa Darasa / Bweni (Class Teacher / Matron)';
  let isMasterView = false;

  if (path.includes('library') || path.includes('librarian')) {
    deptKey = 'lib';
    deptTitle = 'Maktaba ya Shule (School Library)';
  } else if (path.includes('academic')) {
    deptKey = 'acad';
    deptTitle = 'Ofisi ya Mtaaluma (Academic Office)';
  } else if (path.includes('accountant') || path.includes('bursar')) {
    deptKey = 'acc';
    deptTitle = 'Ofisi ya Mhasibu (Accounts Office)';
    isMasterView = true;
  } else if (path.includes('headmaster')) {
    deptKey = 'hm';
    deptTitle = 'Ofisi ya Mkuu wa Shule (Headmaster Final Approval)';
    isMasterView = true;
  }

  function getTaalumaStudents() {
    if (typeof SGB === 'undefined' || !SGB.select) return [];
    const a = SGB.select('academic_students') || [];
    const b = SGB.select('students') || [];
    const c = (SGB.select('users_profile') || []).filter(u => (u.role || '').toLowerCase() === 'student');
    const map = new Map();
    [...a, ...b, ...c].forEach(s => {
      const name = (s.full_name || s.name || '').trim();
      if (name && !map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), {
          full_name: name, class_name: s.class_name || s.form || '-',
          prem_no: s.prem_no || s.reg_or_staff_no || '-', student_category: s.student_category || 'Kutwa',
          gender: s.gender || '-', photo: s.photo || s.avatar || ''
        });
      }
    });
    return Array.from(map.values()).sort((x, y) => x.full_name.localeCompare(y.full_name));
  }
  window.openDeptClearanceModal = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await SGB.pullFromCloud('academic_students');
      await SGB.pullFromCloud('students');
      await SGB.pullFromCloud('student_clearances');
    }
    let modal = document.getElementById('sgbUniversalClrModal');
    if (modal) modal.remove();

    const sts = getTaalumaStudents();
    const clrs = (typeof SGB !== 'undefined' && SGB.select) ? SGB.select('student_clearances') : [];

    modal = document.createElement('div');
    modal.id = 'sgbUniversalClrModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;';

    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:980px;max-height:92vh;overflow-y:auto;border-radius:12px;padding:18px;box-shadow:0 15px 40px rgba(0,0,0,0.3);font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">
          <strong style="color:#0f294a;font-size:15px;">📜 CLEARANCE YA MWANAFUNZI — ${deptTitle.toUpperCase()}</strong>
          <button onclick="document.getElementById('sgbUniversalClrModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;cursor:pointer;font-weight:bold;">✕ Funga</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;padding:12px;border-radius:8px;margin-bottom:12px;">
          <div style="font-size:12px;font-weight:bold;color:#1e3a8a;margin-bottom:6px;">✍️ Weka Maoni & Saini Sehemu ya ${deptTitle}:</div>
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;">
            <input type="text" id="wClrStName" list="wClrStList" placeholder="Andika herufi chache za jina la mwanafunzi (Taaluma)..." style="padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">
            <datalist id="wClrStList">${sts.map(s => `<option value="${s.full_name}">${s.class_name} | PREM: ${s.prem_no}</option>`).join('')}</datalist>
            <input type="text" id="wClrComment" placeholder="Maoni yako (mf. Nimeidhinisha rasmi)" style="padding:8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12.5px;">
            <button onclick="submitDeptClearanceSign()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">✅ Saini Sehemu Yangu</button>
          </div>
          ${isMasterView ? `
            <div style="margin-top:10px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
              <button type="button" onclick="downloadClearanceA4Pdf()" style="background:#1d4ed8;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-size:12px;font-weight:bold;cursor:pointer;">🖨️ Pakua / Print Fomu ya Mwanafunzi Huyu (PDF A4)</button>
              <a href="clearance_form.html" target="_blank" style="display:inline-block;background:#0f294a;color:#fff;padding:7px 14px;border-radius:6px;text-decoration:none;font-size:12px;font-weight:bold;">📄 Fungua Ukurasa Kamili wa A4</a>
            </div>` : ''}
        </div>

        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;">
            <thead>
              <tr style="background:#eff6ff;color:#0f294a;">
                <th style="border:1px solid #cbd5e1;padding:6px;">Mwanafunzi</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Kidato</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Mhasibu</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Maktaba</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Nidhamu</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Mtaaluma</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Darasa</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Makamu</th>
                <th style="border:1px solid #cbd5e1;padding:6px;">Mkuu</th>
                ${isMasterView ? '<th style="border:1px solid #cbd5e1;padding:6px;">Pakua PDF (A4)</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${clrs.map(c => `<tr>
                <td style="border:1px solid #cbd5e1;padding:6px;"><b>${c.student_name}</b></td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.class_name || '-'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.acc_status === 'SIGNED' ? '✅' : '⏳'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.lib_status === 'SIGNED' ? '✅' : '⏳'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.disc_status === 'SIGNED' ? '✅' : (c.disc_status === 'BLOCKED' ? '⛔' : '⏳')}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.acad_status === 'SIGNED' ? '✅' : '⏳'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.class_status === 'SIGNED' ? '✅' : '⏳'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.dep_status === 'SIGNED' ? '✅' : '⏳'}</td>
                <td style="border:1px solid #cbd5e1;padding:6px;">${c.hm_status === 'SIGNED' ? '✅' : '⏳'}</td>
                ${isMasterView ? `<td style="border:1px solid #cbd5e1;padding:6px;text-align:center;"><button type="button" onclick="downloadClearanceA4Pdf('${c.student_name}')" style="background:#059669;color:#fff;border:none;padding:4px 9px;border-radius:5px;font-size:11px;font-weight:bold;cursor:pointer;">📥 PDF A4</button></td>` : ''}
              </tr>`).join('') || `<tr><td colspan="${isMasterView ? 10 : 9}" style="padding:10px;text-align:center;">Hakuna fomu za clearance bado.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;
    document.body.appendChild(modal);
  };
  window.downloadClearanceA4Pdf = function(passedName) {
    const name = (passedName || document.getElementById('wClrStName')?.value || '').trim();
    if (!name) return alert('⚠️ Tafadhali andika au chagua jina la mwanafunzi kwanza!');
    const st = getTaalumaStudents().find(s => s.full_name.toLowerCase() === name.toLowerCase()) || { full_name: name, class_name: '-', prem_no: '-', gender: '-', student_category: 'Kutwa', photo: '' };
    const rec = SGB.select('student_clearances').find(c => (c.student_name || '').toLowerCase() === st.full_name.toLowerCase()) || {};

    const receipts = SGB.select('accounting_receipts').filter(r => (r.student_name || '').toLowerCase() === st.full_name.toLowerCase());
    const paid = receipts.reduce((s, r) => s + Number(r.amount_paid || 0), 0);
    const fees = SGB.select('fee_structures').filter(f => (f.source_fund === st.student_category) && (f.target_class === 'ALL' || f.target_class === st.class_name));
    const debt = Math.max(0, fees.reduce((s, f) => s + Number(f.amount || 0), 0) - paid);

    const statusTxt = (stV, cmV, sgV, dtV) => stV === 'SIGNED'
      ? `<b style="color:#065f46;">✅ IMESAINIWA</b> — ${cmV || 'Safi'} <i>(${sgV || ''}, ${dtV || ''})</i>`
      : (stV === 'BLOCKED' ? `<b style="color:#b91c1c;">⛔ IMEZUILIWA</b> — ${cmV || ''}` : `<i>⏳ Bado hajasainiwa</i>`);

    const photoHtml = st.photo ? `<img src="${st.photo}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="font-size:9px;text-align:center;">PICHA YA<br>PASIPOTI</div>`;
    const refNo = 'SGB/CLR/' + new Date().getFullYear() + '/' + String(st.prem_no).slice(-4);

    const win = window.open('', '_blank', 'width=850,height=950');
    if (!win) return alert('⚠️ Ruhusu Pop-ups kwenye kivinjari chako ili kupakua PDF!');
    win.document.write(`<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Clearance_${st.full_name}.pdf</title>
      <style>
        *{box-sizing:border-box;font-family:'Times New Roman',Georgia,serif;}
        body{margin:0;padding:10mm 14mm;color:#000;background:#fff;font-size:12px;}
        table{width:100%;border-collapse:collapse;margin:7px 0;}
        th,td{border:1px solid #000;padding:6px 8px;text-align:left;vertical-align:middle;}
        th{background:#f1f5f9;}
        @page{size:A4 portrait;margin:8mm;}
      </style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px double #000;padding-bottom:6px;margin-bottom:8px;">
        <img src="shule2.jpg" style="width:20mm;height:20mm;object-fit:contain;" onerror="this.style.display='none'">
        <div style="text-align:center;flex:1;">
          <div style="font-weight:bold;font-size:11.5px;">JAMHURI YA MUUNGANO WA TANZANIA — OFISI YA RAIS (TAMISEMI)</div>
          <div style="font-weight:bold;font-size:11px;">HALMASHAURI YA MANISPAA YA ILEMELA</div>
          <div style="font-weight:bold;font-size:16.5px;color:#064e3b;">SHULE YA SEKONDARI SANGABUYE</div>
          <div style="font-size:10.5px;">S.L.P 11898, ILEMELA – MWANZA | Simu: 0784 755 173</div>
        </div>
        <div style="width:28mm;height:33mm;border:1.5px solid #000;display:flex;align-items:center;justify-content:center;overflow:hidden;">${photoHtml}</div>
      </div>
      <div style="text-align:center;font-weight:bold;border:1.5px solid #000;background:#f1f5f9;padding:5px;margin-bottom:8px;font-size:13px;">FOMU RASMI YA CLEARANCE YA MWANAFUNZI (A4 PAGE 1)</div>
      <table>
        <tr><td><b>Jina la Mwanafunzi:</b> ${st.full_name.toUpperCase()}</td><td><b>Namba ya PREM:</b> ${st.prem_no}</td></tr>
        <tr><td><b>Kidato / Mkondo:</b> ${st.class_name} (${st.student_category})</td><td><b>Kumb. Na:</b> ${refNo} | <b>Tarehe:</b> ${new Date().toLocaleDateString('sw-TZ')}</td></tr>
      </table>
      <table>
        <thead><tr><th style="width:24px;">Na.</th><th style="width:155px;">Idara / Ofisi</th><th>Uhakiki wa Mfumo & Maoni</th><th style="width:115px;">Sahihi & Muhuri</th></tr></thead>
        <tbody>
          <tr><td><b>1.</b></td><td><b>Ofisi ya Mhasibu</b></td><td>${debt === 0 ? `<b style="color:#065f46;">✅ SAFI — Amelipa TZS ${paid.toLocaleString()} (Deni: 0)</b>` : `<b style="color:#b91c1c;">⛔ ANADAIWA TZS ${debt.toLocaleString()}</b>`}</td><td style="height:32px;"></td></tr>
          <tr><td><b>2.</b></td><td><b>Maktaba ya Shule</b></td><td>${statusTxt(rec.lib_status, rec.lib_comment, rec.lib_signed_by, rec.lib_signed_at)}</td><td style="height:32px;"></td></tr>
          <tr><td><b>3.</b></td><td><b>Ofisi ya Nidhamu</b></td><td>${statusTxt(rec.disc_status, rec.disc_comment, rec.disc_signed_by, rec.disc_signed_at)}</td><td style="height:32px;"></td></tr>
          <tr><td><b>4.</b></td><td><b>Ofisi ya Mtaaluma</b></td><td>${statusTxt(rec.acad_status, rec.acad_comment, rec.acad_signed_by, rec.acad_signed_at)}</td><td style="height:32px;"></td></tr>
          <tr><td><b>5.</b></td><td><b>Mlezi wa Darasa / Bweni</b></td><td>${statusTxt(rec.class_status, rec.class_comment, rec.class_signed_by, rec.class_signed_at)}</td><td style="height:32px;"></td></tr>
          <tr><td><b>6.</b></td><td><b>Makamu Mkuu wa Shule</b></td><td>${statusTxt(rec.dep_status, rec.dep_comment, rec.dep_signed_by, rec.dep_signed_at)}</td><td style="height:32px;"></td></tr>
        </tbody>
      </table>
      <div style="border:1.5px solid #000;padding:9px 11px;margin-top:8px;">
        <b>7. IDHINI YA MWISHO YA MKUU WA SHULE (HEADMASTER FINAL APPROVAL):</b><br>
        <div style="margin:4px 0;">${statusTxt(rec.hm_status, rec.hm_comment, rec.hm_signed_by, rec.hm_signed_at)}</div>
        <p style="margin:4px 0 16px;">Ninathibitisha kuwa mwanafunzi <b>${st.full_name.toUpperCase()}</b> amekamilisha taratibu zote za Clearance za Shule ya Sekondari Sangabuye na ameruhusiwa rasmi.</p>
        <div style="display:flex;justify-content:space-between;margin-top:18px;">
          <div>Jina la Mkuu wa Shule: _____________________</div><div>Sahihi & Muhuri Rasmi: _____________________</div>
        </div>
      </div>
      <script>window.onload=function(){setTimeout(function(){window.print();},350);};<\/script></body></html>`);
    win.document.close();
  };

  window.submitDeptClearanceSign = function() {
    const rawName = (document.getElementById('wClrStName')?.value || '').trim();
    const comment = (document.getElementById('wClrComment')?.value || '').trim() || 'Safi, nimeidhinisha';
    const st = getTaalumaStudents().find(s => s.full_name.toLowerCase() === rawName.toLowerCase());
    if (!st) return alert('⚠️ Tafadhali chagua jina halali la mwanafunzi kutoka orodha ya Ofisi ya Taaluma!');

    const user = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || { full_name: deptTitle }) : { full_name: deptTitle };
    const allClr = SGB.select('student_clearances');
    const existing = allClr.find(x => (x.student_name || '').toLowerCase() === st.full_name.toLowerCase());

    const patch = {
      student_name: st.full_name, class_name: st.class_name, prem_no: st.prem_no,
      student_category: st.student_category, gender: st.gender,
      [deptKey + '_status']: 'SIGNED',
      [deptKey + '_comment']: comment,
      [deptKey + '_signed_by']: user.full_name || deptTitle,
      [deptKey + '_signed_at']: new Date().toLocaleDateString('sw-TZ')
    };

    if (existing) SGB.update('student_clearances', existing.id, patch);
    else SGB.insert('student_clearances', { ...patch, tx_date: new Date().toISOString().slice(0, 10) });

    alert('✅ Saini na maoni ya ' + deptTitle + ' vimehifadhiwa kwenye Fomu Kuu ya Clearance!');
    openDeptClearanceModal();
  };

  window.addEventListener('DOMContentLoaded', function() {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.innerHTML = '📜 Saini Clearance';
    fab.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:9998;background:linear-gradient(90deg,#0f294a,#059669);color:#fff;border:2px solid #fff;padding:10px 16px;border-radius:30px;font-weight:bold;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,0.3);cursor:pointer;';
    fab.onclick = openDeptClearanceModal;
    document.body.appendChild(fab);
  });
})();
