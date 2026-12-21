// SANGABUYE SIS - UNIFIED PROCUREMENT, PAYMENT VOUCHER (PV) & PAYROLL APPROVAL
(function() {
  const path = window.location.pathname.toLowerCase();
  const isHM = path.includes('headmaster');
  const isAcc = path.includes('accountant') || path.includes('bursar');
  let activeModule = 'PROCUREMENT'; // 'PROCUREMENT' | 'PV' | 'PAYROLL'
  let reqCart = [];

  window.switchFinanceApprovalTab = function(mod) {
    activeModule = mod;
    reqCart = [];
    openProcurementPortalModal();
  };

  window.addFinanceItemToCart = function() {
    const name = (document.getElementById('prItemName')?.value || '').trim();
    const qty = activeModule === 'PROCUREMENT' ? Number(document.getElementById('prItemQty')?.value || 1) : 1;
    const unit = activeModule === 'PROCUREMENT' ? (document.getElementById('prItemUnit')?.value || 'Pcs').trim() : (activeModule === 'PV' ? 'PV' : 'Mwezi');
    const price = Number(document.getElementById('prItemPrice')?.value || 0);
    const source = document.getElementById('prItemSource')?.value || 'Kutwa';
    const extra = (document.getElementById('prItemExtra')?.value || '').trim();

    if (!name || price <= 0 || qty <= 0) {
      return alert('⚠️ Tafadhali jaza maelezo/jina na kiasi sahihi cha fedha!');
    }
    reqCart.push({
      id: 'ITM-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      name, qty, unit, unit_price: price, total: qty * price, source, extra, status: 'PENDING'
    });
    document.getElementById('prItemName').value = '';
    if (document.getElementById('prItemQty')) document.getElementById('prItemQty').value = '1';
    document.getElementById('prItemPrice').value = '';
    if (document.getElementById('prItemExtra')) document.getElementById('prItemExtra').value = '';
    renderProcCartPreview();
  };

  window.removeProcCartItem = function(idx) {
    reqCart.splice(idx, 1);
    renderProcCartPreview();
  };

  function renderProcCartPreview() {
    const box = document.getElementById('prCartPreviewBox');
    if (!box) return;
    if (!reqCart.length) {
      box.innerHTML = '<div style="font-size:12px;color:#64748b;padding:8px;">Orodha ni tupu. Ongeza kipengele hapo juu kabla ya kutuma kwa Mkuu wa Shule.</div>';
      return;
    }
    const grandTotal = reqCart.reduce((s, x) => s + x.total, 0);
    const col1Label = activeModule === 'PAYROLL' ? 'Jina la Mtumishi' : (activeModule === 'PV' ? 'Mlipwaji / Kasma ya PV' : 'Hitaji');
    box.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:6px;">
        <thead>
          <tr style="background:#eff6ff;color:#0f294a;">
            <th style="border:1px solid #cbd5e1;padding:5px;">Na.</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">${col1Label}</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Maelezo / Idadi</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Kiasi (TZS)</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Chanzo</th>
            <th style="border:1px solid #cbd5e1;padding:5px;">Futa</th>
          </tr>
        </thead>
        <tbody>
          ${reqCart.map((it, i) => `<tr>
            <td style="border:1px solid #cbd5e1;padding:5px;">${i + 1}</td>
            <td style="border:1px solid #cbd5e1;padding:5px;"><b>${it.name}</b></td>
            <td style="border:1px solid #cbd5e1;padding:5px;">${activeModule === 'PROCUREMENT' ? `${it.qty} ${it.unit} @ ${it.unit_price.toLocaleString()}` : (it.extra || '-')}</td>
            <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;">${it.total.toLocaleString()}</td>
            <td style="border:1px solid #cbd5e1;padding:5px;">${it.source}</td>
            <td style="border:1px solid #cbd5e1;padding:5px;text-align:center;"><button type="button" onclick="removeProcCartItem(${i})" style="background:#dc2626;color:#fff;border:none;padding:2px 7px;border-radius:4px;cursor:pointer;">✕</button></td>
          </tr>`).join('')}
          <tr style="background:#f8fafc;font-weight:bold;">
            <td colspan="3" style="border:1px solid #cbd5e1;padding:6px;text-align:right;">JUMLA KUU YA KIFURUSHI HIKI:</td>
            <td colspan="3" style="border:1px solid #cbd5e1;padding:6px;color:#059669;font-size:13px;">TZS ${grandTotal.toLocaleString()}/=</td>
          </tr>
        </tbody>
      </table>`;
  }

  window.submitFinanceApprovalBatch = function() {
    if (!reqCart.length) return alert('⚠️ Ongeza angalau kipengele kimoja kwenye orodha kwanza!');
    const defaultTitles = {
      PROCUREMENT: 'Maombi ya Manunuzi ya Shule',
      PV: 'Hati za Malipo (Payment Vouchers - PV)',
      PAYROLL: 'Malipo ya Mishahara & Posho za Watumishi'
    };
    const title = (document.getElementById('prReqTitle')?.value || '').trim() || defaultTitles[activeModule];
    const user = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || { full_name: 'Ofisi ya Mhasibu' }) : { full_name: 'Ofisi ya Mhasibu' };
    const grandTotal = reqCart.reduce((s, x) => s + x.total, 0);
    const prefix = activeModule === 'PV' ? 'PV-' : (activeModule === 'PAYROLL' ? 'PAY-' : 'REQ-');

    SGB.insert('procurement_requests', {
      req_no: prefix + new Date().getFullYear() + '-' + String(Date.now()).slice(-4),
      module_type: activeModule,
      title: title,
      items_json: JSON.stringify(reqCart),
      total_requested: grandTotal,
      total_approved: 0,
      overall_status: 'PENDING',
      requested_by: user.full_name || 'Mhasibu',
      created_at: new Date().toISOString().slice(0, 10)
    });

    reqCart = [];
    alert('✅ Kifurushi (' + title + ') kimetumwa kikamilifu kwenda kwa Mkuu wa Shule kwa idhini!');
    openProcurementPortalModal();
  };
  function postApprovedItemToLedger(req, item) {
    if (typeof SGB === 'undefined' || !SGB.insert) return;
    const mod = req.module_type || 'PROCUREMENT';
    if (mod === 'PAYROLL') {
      SGB.insert('payroll_records', {
        staff_name: item.name,
        role_or_notes: item.extra || req.title,
        amount_paid: Number(item.total || 0),
        source_fund: item.source || 'Kutwa',
        voucher_no: req.req_no,
        tx_date: new Date().toISOString().slice(0, 10),
        approved_by: 'Mkuu wa Shule'
      });
    } else {
      SGB.insert('ffars_vouchers', {
        voucher_no: req.req_no,
        payee_or_item: item.name + (mod === 'PROCUREMENT' ? ` (${item.qty} ${item.unit})` : ''),
        description: item.extra || req.title,
        amount: Number(item.total || 0),
        source_fund: item.source || 'Kutwa',
        status: 'APPROVED',
        tx_date: new Date().toISOString().slice(0, 10),
        approved_by: 'Mkuu wa Shule'
      });
    }
  }

  window.hmDecideSingleItem = function(reqId, itemIdx, decision) {
    const reqs = SGB.select('procurement_requests') || [];
    const req = reqs.find(x => String(x.id) === String(reqId));
    if (!req) return;

    let items = [];
    try { items = JSON.parse(req.items_json || '[]'); } catch (e) {}
    if (!items[itemIdx]) return;

    const wasApproved = items[itemIdx].status === 'APPROVED';
    items[itemIdx].status = decision;
    if (decision === 'APPROVED' && !wasApproved) {
      postApprovedItemToLedger(req, items[itemIdx]);
    }

    const approvedSum = items.filter(x => x.status === 'APPROVED').reduce((s, x) => s + Number(x.total || 0), 0);
    const allDecided = items.every(x => x.status !== 'PENDING');
    const anyApproved = items.some(x => x.status === 'APPROVED');

    let newOverall = 'PENDING';
    if (allDecided) {
      newOverall = anyApproved ? (items.every(x => x.status === 'APPROVED') ? 'APPROVED_ALL' : 'PARTIAL_APPROVED') : 'REJECTED_ALL';
    } else if (anyApproved) {
      newOverall = 'PARTIAL_APPROVED';
    }

    const hmUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || { full_name: 'Mkuu wa Shule' }) : { full_name: 'Mkuu wa Shule' };
    SGB.update('procurement_requests', req.id, {
      items_json: JSON.stringify(items),
      total_approved: approvedSum,
      overall_status: newOverall,
      approved_by: hmUser.full_name || 'Mkuu wa Shule',
      approved_at: new Date().toLocaleDateString('sw-TZ')
    });

    openProcurementPortalModal();
  };

  window.hmApproveAllItems = function(reqId) {
    const reqs = SGB.select('procurement_requests') || [];
    const req = reqs.find(x => String(x.id) === String(reqId));
    if (!req) return;
    if (!confirm('✅ Je, unathibitisha kupitisha vipengele VYOTE kwenye kifurushi hiki (' + req.title + ')?')) return;

    let items = [];
    try { items = JSON.parse(req.items_json || '[]'); } catch (e) {}
    items.forEach(it => {
      if (it.status !== 'APPROVED') {
        it.status = 'APPROVED';
        postApprovedItemToLedger(req, it);
      }
    });
    const approvedSum = items.reduce((s, x) => s + Number(x.total || 0), 0);

    const hmUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || { full_name: 'Mkuu wa Shule' }) : { full_name: 'Mkuu wa Shule' };
    SGB.update('procurement_requests', req.id, {
      items_json: JSON.stringify(items),
      total_approved: approvedSum,
      overall_status: 'APPROVED_ALL',
      approved_by: hmUser.full_name || 'Mkuu wa Shule',
      approved_at: new Date().toLocaleDateString('sw-TZ')
    });

    alert('✅ Vipengele VYOTE (TZS ' + approvedSum.toLocaleString() + ') vimepitishwa na kuingizwa kwenye leja rasmi!');
    openProcurementPortalModal();
  };
  window.openProcurementPortalModal = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await SGB.pullFromCloud('procurement_requests');
    }
    let modal = document.getElementById('sgbProcurementModal');
    if (modal) modal.remove();

    const allReqs = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('procurement_requests') || []) : [];
    const reqs = allReqs.filter(r => (r.module_type || 'PROCUREMENT') === activeModule);

    const tabMeta = {
      PROCUREMENT: { label: '🛒 1. Maombi ya Manunuzi', phTitle: 'Mf. Manunuzi ya Vifaa vya Maabara & Ofisi', phItem: 'Jina la Hitaji (mf. Rimu za Karatasi)', phExtra: 'Maelezo ya ziada' },
      PV: { label: '📑 2. Hati za Malipo (PV)', phTitle: 'Mf. Malipo ya Umeme, Maji & Matengenezo', phItem: 'Jina la Mlipwaji / Kasma ya PV', phExtra: 'Namba ya PV / Ankara' },
      PAYROLL: { label: '💵 3. Mishahara & Posho', phTitle: 'Mf. Mishahara ya Watumishi wa Ndani - Desemba', phItem: 'Jina Kamili la Mtumishi', phExtra: 'Cheo / Kazi (mf. Mlinzi, Mpishi)' }
    };
    const meta = tabMeta[activeModule];

    modal = document.createElement('div');
    modal.id = 'sgbProcurementModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.8);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:12px;';

    const tabsBarHtml = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;border-bottom:1px solid #cbd5e1;padding-bottom:8px;">
        ${Object.keys(tabMeta).map(k => {
          const pendCount = allReqs.filter(x => (x.module_type || 'PROCUREMENT') === k && x.overall_status === 'PENDING').length;
          const active = activeModule === k;
          return `<button type="button" onclick="switchFinanceApprovalTab('${k}')" style="background:${active ? '#0f294a' : '#e2e8f0'};color:${active ? '#fff' : '#0f172a'};border:none;padding:7px 13px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">
            ${tabMeta[k].label} ${pendCount > 0 ? `<span style="background:#dc2626;color:#fff;padding:1px 6px;border-radius:10px;font-size:10.5px;margin-left:4px;">${pendCount}</span>` : ''}
          </button>`;
        }).join('')}
      </div>`;

    const accFormHtml = isAcc ? `
      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:14px;">
        <div style="font-weight:bold;color:#0f294a;font-size:13px;margin-bottom:8px;">➕ ANDAA KIFURUSHI KIPYA (${meta.label.toUpperCase()}) KWENDA KWA MKUU WA SHULE:</div>
        <input type="text" id="prReqTitle" placeholder="${meta.phTitle}" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px;font-size:12.5px;">
        <div style="display:grid;grid-template-columns:${activeModule === 'PROCUREMENT' ? '2fr 70px 80px 115px 105px auto' : '2fr 1.5fr 125px 110px auto'};gap:6px;">
          <input type="text" id="prItemName" placeholder="${meta.phItem}" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">
          ${activeModule === 'PROCUREMENT'
            ? `<input type="number" id="prItemQty" value="1" min="1" placeholder="Idadi" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">
               <input type="text" id="prItemUnit" value="Pcs" placeholder="Kipimo" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">`
            : `<input type="text" id="prItemExtra" placeholder="${meta.phExtra}" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">`
          }
          <input type="number" id="prItemPrice" placeholder="${activeModule === 'PROCUREMENT' ? 'Bei Kimoja (TZS)' : 'Kiasi (TZS)'}" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">
          <select id="prItemSource" style="padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"><option value="Kutwa">Kutwa</option><option value="Hostel">Hostel</option><option value="Kambi ya Masomo">Kambi</option></select>
          <button type="button" onclick="addFinanceItemToCart()" style="background:#1d4ed8;color:#fff;border:none;padding:7px 11px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">➕ Ongeza</button>
        </div>
        <div id="prCartPreviewBox"></div>
        <div style="text-align:right;margin-top:8px;">
          <button type="button" onclick="submitFinanceApprovalBatch()" style="background:#059669;color:#fff;border:none;padding:9px 16px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12.5px;">📤 Tuma Kwa Mkuu wa Shule</button>
        </div>
      </div>` : '';

    const cardsHtml = reqs.map(r => {
      let items = [];
      try { items = JSON.parse(r.items_json || '[]'); } catch (e) {}
      const badgeColor = r.overall_status === 'APPROVED_ALL' ? '#059669' : (r.overall_status === 'PARTIAL_APPROVED' ? '#d97706' : (r.overall_status === 'REJECTED_ALL' ? '#dc2626' : '#1d4ed8'));
      const badgeLabel = r.overall_status === 'APPROVED_ALL' ? '✅ YAMEPITISHWA YOTE' : (r.overall_status === 'PARTIAL_APPROVED' ? '⚠️ YAMEPITISHWA BAADHI' : (r.overall_status === 'REJECTED_ALL' ? '❌ YAMEKATALIWA' : '⏳ YANASUBIRI IDHINI'));

      return `
        <div style="border:1.5px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:12px;background:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin-bottom:8px;">
            <div>
              <strong style="color:#0f294a;font-size:13.5px;">${r.req_no} — ${r.title}</strong><br>
              <small style="color:#475569;">Yametumwa na: <b>${r.requested_by}</b> | Tarehe: ${r.created_at}</small>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="background:${badgeColor};color:#fff;padding:4px 9px;border-radius:20px;font-size:11px;font-weight:bold;">${badgeLabel}</span>
              ${isHM ? `<button type="button" onclick="hmApproveAllItems('${r.id}')" style="background:#059669;color:#fff;border:none;padding:6px 11px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:11.5px;">✅✅ Pitisha Yote Kwa Pamoja</button>` : ''}
            </div>
          </div>

          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:12px;">
              <thead>
                <tr style="background:#f1f5f9;color:#0f294a;">
                  <th style="border:1px solid #cbd5e1;padding:5px;">Na.</th>
                  <th style="border:1px solid #cbd5e1;padding:5px;">Kipengele / Mtumishi</th>
                  <th style="border:1px solid #cbd5e1;padding:5px;">Maelezo / Idadi</th>
                  <th style="border:1px solid #cbd5e1;padding:5px;">Kiasi (TZS)</th>
                  <th style="border:1px solid #cbd5e1;padding:5px;">Chanzo</th>
                  <th style="border:1px solid #cbd5e1;padding:5px;">Hali</th>
                  ${isHM ? '<th style="border:1px solid #cbd5e1;padding:5px;">Uamuzi wa Mkuu</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${items.map((it, idx) => {
                  const stTxt = it.status === 'APPROVED' ? '<b style="color:#059669;">✅ Limepitishwa</b>' : (it.status === 'REJECTED' ? '<b style="color:#dc2626;">❌ Limekataliwa</b>' : '<span style="color:#d97706;">⏳ Linasubiri</span>');
                  const detailTxt = activeModule === 'PROCUREMENT' ? `${it.qty} ${it.unit} @ ${Number(it.unit_price).toLocaleString()}` : (it.extra || '-');
                  return `<tr>
                    <td style="border:1px solid #cbd5e1;padding:5px;">${idx + 1}</td>
                    <td style="border:1px solid #cbd5e1;padding:5px;"><b>${it.name}</b></td>
                    <td style="border:1px solid #cbd5e1;padding:5px;">${detailTxt}</td>
                    <td style="border:1px solid #cbd5e1;padding:5px;font-weight:bold;">${Number(it.total).toLocaleString()}</td>
                    <td style="border:1px solid #cbd5e1;padding:5px;">${it.source || '-'}</td>
                    <td style="border:1px solid #cbd5e1;padding:5px;">${stTxt}</td>
                    ${isHM ? `<td style="border:1px solid #cbd5e1;padding:5px;text-align:center;white-space:nowrap;">
                      <button type="button" onclick="hmDecideSingleItem('${r.id}',${idx},'APPROVED')" style="background:#059669;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-weight:bold;cursor:pointer;font-size:11px;margin-right:3px;">✅ Accept</button>
                      <button type="button" onclick="hmDecideSingleItem('${r.id}',${idx},'REJECTED')" style="background:#dc2626;color:#fff;border:none;padding:4px 8px;border-radius:4px;font-weight:bold;cursor:pointer;font-size:11px;">❌ Kataa</button>
                    </td>` : ''}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12px;background:#f8fafc;padding:6px 10px;border-radius:6px;">
            <span>Jumla Iliyoombwa: <b>TZS ${Number(r.total_requested || 0).toLocaleString()}/=</b></span>
            <span style="color:#059669;">Jumla Iliyopitishwa na Mkuu: <b>TZS ${Number(r.total_approved || 0).toLocaleString()}/=</b></span>
          </div>
        </div>`;
    }).join('') || '<div style="text-align:center;padding:16px;color:#64748b;">Hakuna maombi yaliyotumwa kwenye sehemu hii bado.</div>';

    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:960px;max-height:92vh;overflow-y:auto;border-radius:12px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.4);font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:10px;">
          <strong style="color:#0f294a;font-size:15px;">💼 IDHINI YA MANUNUZI, VOCHA (PV) & MISHAHARA — MKUU WA SHULE</strong>
          <button type="button" onclick="document.getElementById('sgbProcurementModal').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>
        </div>
        ${tabsBarHtml}
        ${accFormHtml}
        <div>${cardsHtml}</div>
      </div>`;
    document.body.appendChild(modal);
    if (isAcc) renderProcCartPreview();
  };

  function mountProcurementFab() {
    if (document.getElementById('sgbProcurementFab')) return;
    const btn = document.createElement('button');
    btn.id = 'sgbProcurementFab';
    btn.type = 'button';
    btn.innerHTML = isHM ? '💼 Idhinisha Manunuzi, PV & Mishahara' : '💼 Tuma Manunuzi, PV & Mishahara';
    btn.style.cssText = 'position:fixed;bottom:64px;right:16px;z-index:2147483645;background:linear-gradient(90deg,#1d4ed8,#0f294a);color:#fff;border:2px solid #fff;padding:10px 16px;border-radius:30px;font-weight:bold;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer;';
    btn.onclick = openProcurementPortalModal;
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountProcurementFab);
  else mountProcurementFab();
})();
