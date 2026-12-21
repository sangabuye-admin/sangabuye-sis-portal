// SANGABUYE SIS - 20 MODERN ACCOUNTANT A4 PDF REPORTS (LEFT MENU + SINGLE ACCOUNTANT SIGNATURE K.N.Y HM)
(function() {
  const REPORTS_CATALOG = [
    { id: 1, title: '1. Taarifa Kuu ya Mapato na Matumizi (Income & Expenditure)' },
    { id: 2, title: '2. Uchambuzi wa Fedha Kwa Vyanzo (Kutwa, Hostel & Kambi)' },
    { id: 3, title: '3. Daftari la Mapokezi ya Ada na Michango (Receipts Register)' },
    { id: 4, title: '4. Orodha ya Wanafunzi Wanaodaiwa Ada (Fee Defaulters)' },
    { id: 5, title: '5. Wanafunzi Waliomaliza Kulipa Ada 100% (Cleared Students)' },
    { id: 6, title: '6. Mapato Kwa Kila Aina ya Mchango (Collection by Category)' },
    { id: 7, title: '7. Mapato Kwa Njia za Malipo (CRDB Bank vs Cash)' },
    { id: 8, title: '8. Daftari la Hati za Malipo (FFARS Payment Vouchers)' },
    { id: 9, title: '9. Vocha Zilizoidhinishwa vs Zinazosubiri Idhini' },
    { id: 10, title: '10. Matumizi Kwa Chanzo cha Fedha (Expenditure by Vote)' },
    { id: 11, title: '11. Ripoti ya Vikao na Maombi ya Manunuzi (Procurement)' },
    { id: 12, title: '12. Mchanganuo wa Manunuzi Yaliyopitishwa na Mkuu wa Shule' },
    { id: 13, title: '13. Orodha ya Mishahara ya Watumishi (Payroll Register)' },
    { id: 14, title: '14. Taarifa ya Makato ya Kisheria (NSSF & PAYE Report)' },
    { id: 15, title: '15. Daftari la Masurufu ya Watumishi (Staff Imprest Register)' },
    { id: 16, title: '16. Masurufu Yaliyochelewa Kurejeshwa (Unretired Imprest)' },
    { id: 17, title: '17. Kitabu cha Pesa Ndogondogo (Petty Cash Book)' },
    { id: 18, title: '18. Taarifa ya Stoo ya Vyakula na Vifaa (Stock Balance)' },
    { id: 19, title: '19. Hali ya Ukusanyaji wa Ada Kwa Madarasa (Class Summary)' },
    { id: 20, title: '20. Muhtasari Mkuu wa Ukaguzi wa Fedha (Audit Summary)' }
  ];

  window.applyReportPeriodPreset = function() {
    const preset = document.getElementById('rptPeriodPreset')?.value || 'ALL';
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d1 = document.getElementById('rptStartDate');
    const d2 = document.getElementById('rptEndDate');
    if (!d1 || !d2) return;

    if (preset === 'MONTH') {
      d1.value = `${y}-${m}-01`;
      d2.value = `${y}-${m}-31`;
    } else if (preset === 'Q1') {
      d1.value = `${y}-01-01`; d2.value = `${y}-03-31`;
    } else if (preset === 'Q2') {
      d1.value = `${y}-04-01`; d2.value = `${y}-06-30`;
    } else if (preset === 'Q3') {
      d1.value = `${y}-07-01`; d2.value = `${y}-09-30`;
    } else if (preset === 'Q4') {
      d1.value = `${y}-10-01`; d2.value = `${y}-12-31`;
    } else if (preset === 'TERM1') {
      d1.value = `${y}-01-01`; d2.value = `${y}-06-30`;
    } else if (preset === 'TERM2') {
      d1.value = `${y}-07-01`; d2.value = `${y}-12-31`;
    } else if (preset === 'YEAR') {
      d1.value = `${y}-01-01`; d2.value = `${y}-12-31`;
    } else {
      d1.value = ''; d2.value = '';
    }
  };

  function inDateRange(rawDate, sDate, eDate) {
    if (!sDate && !eDate) return true;
    const dt = String(rawDate || '').slice(0, 10);
    if (!dt || dt.length < 10) return true;
    if (sDate && dt < sDate) return false;
    if (eDate && dt > eDate) return false;
    return true;
  }

  function buildStudentFeeBalances(allReceipts) {
    const students = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('academic_students') || []) : [];
    const fees = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('fee_structures') || []) : [];
    return students.map(st => {
      const name = st.full_name || st.name || '-';
      const cls = st.class_name || '-';
      const cat = st.student_category || 'Kutwa';
      const required = fees
        .filter(f => (f.source_fund || 'Kutwa') === cat && (f.target_class === 'ALL' || f.target_class === cls))
        .reduce((s, f) => s + Number(f.amount || 0), 0);
      const paid = allReceipts
        .filter(r => (r.student_name || '').toLowerCase() === name.toLowerCase())
        .reduce((s, r) => s + Number(r.amount_paid || 0), 0);
      return { name, reg: st.reg_no || st.prem_no || '-', cls, cat, required, paid, balance: Math.max(0, required - paid) };
    });
  }
  function generateReportTableContent(repId, sDate, eDate) {
    const allRecs = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('accounting_receipts') || []) : [];
    const allVchs = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('expense_vouchers') || []) : [];
    const allProcs = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('procurement_committee') || []) : [];
    const allStaff = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('staff_payroll') || []) : [];
    const allImp = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('staff_imprest') || []) : [];
    const allPetty = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('petty_cash_logs') || []) : [];
    const allStock = (typeof SGB !== 'undefined' && SGB.select) ? (SGB.select('store_inventory') || []) : [];

    const recs = allRecs.filter(r => inDateRange(r.created_at || r.tx_date, sDate, eDate));
    const vchs = allVchs.filter(v => inDateRange(v.tx_date || v.created_at, sDate, eDate));
    const procs = allProcs.filter(p => inDateRange(p.meeting_date || p.created_at, sDate, eDate));
    const staff = allStaff.filter(s => inDateRange(s.created_at || s.tx_date, sDate, eDate));
    const imps = allImp.filter(i => inDateRange(i.created_at || i.due_date, sDate, eDate));
    const petty = allPetty.filter(p => inDateRange(p.tx_date || p.created_at, sDate, eDate));

    const sumBy = (arr, fn) => arr.reduce((s, x) => s + Number(fn(x) || 0), 0);
    const totIn = sumBy(recs, r => r.amount_paid);
    const totVch = sumBy(vchs, v => v.amount);
    const totPay = sumBy(staff, s => s.net_pay);
    const totPetty = sumBy(petty, p => p.amount);
    const totOut = totVch + totPay + totPetty;

    const tbl = (headers, rows, summaryText) => `
      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:12px;">
        <thead><tr style="background:#f1f5f9;">${headers.map(h => `<th style="border:1px solid #000;padding:6px;">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.length ? rows.join('') : `<tr><td colspan="${headers.length}" style="border:1px solid #000;padding:10px;text-align:center;">Hakuna rekodi zilizopatikana katika kipindi hiki.</td></tr>`}</tbody>
      </table>
      ${summaryText ? `<div style="background:#f8fafc;border:1px solid #000;padding:8px;font-size:12.5px;font-weight:bold;margin-bottom:12px;">${summaryText}</div>` : ''}`;

    switch (Number(repId)) {
      case 1:
        return tbl(['Na.', 'Kipengele cha Fedha', 'Kiasi (TZS)'], [
          `<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Mapato (Ada & Michango)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>${totIn.toLocaleString()}</b></td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Matumizi ya Vocha (FFARS Vouchers)</td><td style="border:1px solid #000;padding:6px;text-align:right;">${totVch.toLocaleString()}</td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Malipo ya Mishahara (Net Payroll)</td><td style="border:1px solid #000;padding:6px;text-align:right;">${totPay.toLocaleString()}</td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Matumizi Madogo (Petty Cash)</td><td style="border:1px solid #000;padding:6px;text-align:right;">${totPetty.toLocaleString()}</td></tr>`
        ], `JUMLA MAPATO: TZS ${totIn.toLocaleString()}/= | JUMLA MATUMIZI: TZS ${totOut.toLocaleString()}/= | SALIO HALISI: TZS ${(totIn - totOut).toLocaleString()}/=`);

      case 2: {
        const sources = ['Kutwa', 'Hostel', 'Kambi ya Masomo'];
        const rows = sources.map((src, i) => {
          const sIn = sumBy(recs.filter(r => (r.source_fund || 'Kutwa') === src), r => r.amount_paid);
          const sOut = sumBy(vchs.filter(v => (v.source_fund || 'Kutwa') === src), v => v.amount) + sumBy(staff.filter(s => (s.source_fund || 'Kutwa') === src), s => s.net_pay);
          return `<tr><td style="border:1px solid #000;padding:6px;">${i + 1}</td><td style="border:1px solid #000;padding:6px;"><b>${src}</b></td><td style="border:1px solid #000;padding:6px;text-align:right;">${sIn.toLocaleString()}</td><td style="border:1px solid #000;padding:6px;text-align:right;">${sOut.toLocaleString()}</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>${(sIn - sOut).toLocaleString()}</b></td></tr>`;
        });
        return tbl(['Na.', 'Chanzo cha Fedha', 'Mapato (TZS)', 'Matumizi (TZS)', 'Salio (TZS)'], rows, `JUMLA SALIO VYANZO VYOTE: TZS ${(totIn - totOut).toLocaleString()}/=`);
      }

      case 3:
        return tbl(['Na.', 'Tarehe', 'Risiti Na.', 'Mwanafunzi', 'Mchango', 'Chanzo', 'Kiasi (TZS)'],
          recs.map((r, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${r.created_at || r.tx_date || '-'}</td><td style="border:1px solid #000;padding:5px;">${r.receipt_number || '-'}</td><td style="border:1px solid #000;padding:5px;"><b>${r.student_name || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${r.payment_category || '-'}</td><td style="border:1px solid #000;padding:5px;">${r.source_fund || 'Kutwa'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(r.amount_paid || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA MAPOKEZI KIPINDI HIKI: TZS ${totIn.toLocaleString()}/= (Miamala ${recs.length})`);

      case 4: {
        const defs = buildStudentFeeBalances(allRecs).filter(x => x.balance > 0);
        return tbl(['Na.', 'Reg No.', 'Jina la Mwanafunzi', 'Kidato', 'Kundi', 'Anachotakiwa', 'Amelipa', 'Deni (TZS)'],
          defs.map((d, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${d.reg}</td><td style="border:1px solid #000;padding:5px;"><b>${d.name}</b></td><td style="border:1px solid #000;padding:5px;">${d.cls}</td><td style="border:1px solid #000;padding:5px;">${d.cat}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${d.required.toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${d.paid.toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${d.balance.toLocaleString()}</b></td></tr>`),
          `JUMLA YA MADENI YANAYODAIWA: TZS ${sumBy(defs, x => x.balance).toLocaleString()}/= (Wanafunzi ${defs.length})`);
      }

      case 5: {
        const cleared = buildStudentFeeBalances(allRecs).filter(x => x.required > 0 && x.balance === 0);
        return tbl(['Na.', 'Reg No.', 'Jina la Mwanafunzi', 'Kidato', 'Kundi', 'Jumla Aliyolipa (TZS)'],
          cleared.map((d, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${d.reg}</td><td style="border:1px solid #000;padding:5px;"><b>${d.name}</b></td><td style="border:1px solid #000;padding:5px;">${d.cls}</td><td style="border:1px solid #000;padding:5px;">${d.cat}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${d.paid.toLocaleString()}</b></td></tr>`),
          `JUMLA YA WANAFUNZI WALIOKAMILISHA MALIPO 100%: ${cleared.length}`);
      }

      case 6: {
        const map = {};
        recs.forEach(r => { const k = r.payment_category || 'Mengineyo'; map[k] = (map[k] || 0) + Number(r.amount_paid || 0); });
        return tbl(['Na.', 'Aina ya Mchango / Ada', 'Jumla Iliyokusanywa (TZS)'],
          Object.entries(map).map(([k, v], i) => `<tr><td style="border:1px solid #000;padding:6px;">${i + 1}</td><td style="border:1px solid #000;padding:6px;"><b>${k}</b></td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>${v.toLocaleString()}</b></td></tr>`),
          `JUMLA KUU YA MICHANGO YOTE: TZS ${totIn.toLocaleString()}/=`);
      }

      case 7: {
        const map = {};
        recs.forEach(r => { const k = r.payment_method || 'CRDB_Bank'; map[k] = (map[k] || 0) + Number(r.amount_paid || 0); });
        return tbl(['Na.', 'Njia ya Malipo (Bank / Cash)', 'Idadi ya Risiti', 'Jumla (TZS)'],
          Object.entries(map).map(([k, v], i) => `<tr><td style="border:1px solid #000;padding:6px;">${i + 1}</td><td style="border:1px solid #000;padding:6px;"><b>${k}</b></td><td style="border:1px solid #000;padding:6px;text-align:center;">${recs.filter(r => (r.payment_method || 'CRDB_Bank') === k).length}</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>${v.toLocaleString()}</b></td></tr>`),
          `JUMLA YA MAPOKEZI BENKI NA TASLIMU: TZS ${totIn.toLocaleString()}/=`);
      }

      case 8:
      case 9:
      case 10: {
        const list = repId === 9 ? vchs.filter(v => (v.status || '').includes('Approved') || (v.status || '').includes('Pending')) : vchs;
        return tbl(['Na.', 'PV #', 'Tarehe', 'Mlipwaji', 'Maelezo', 'Chanzo', 'Hali', 'Kiasi (TZS)'],
          list.map((v, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;"><b>${v.voucher_no || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${v.tx_date || v.created_at || '-'}</td><td style="border:1px solid #000;padding:5px;">${v.payee_name || '-'}</td><td style="border:1px solid #000;padding:5px;">${v.description || '-'}</td><td style="border:1px solid #000;padding:5px;">${v.source_fund || 'Kutwa'}</td><td style="border:1px solid #000;padding:5px;">${v.status || '-'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(v.amount || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA VOCHA ZA MATUMIZI: TZS ${sumBy(list, x => x.amount).toLocaleString()}/=`);
      }

      case 11:
      case 12: {
        const list = repId === 12 ? procs.filter(p => (p.status || '').includes('Approved') || p.status === 'Paid') : procs;
        return tbl(['Na.', 'Tarehe', 'Kichwa cha Kikao', 'Chanzo', 'Hali', 'Bajeti (TZS)'],
          list.map((p, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${p.meeting_date || p.created_at || '-'}</td><td style="border:1px solid #000;padding:5px;"><b>${p.meeting_title || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${p.source_fund || 'Kutwa'}</td><td style="border:1px solid #000;padding:5px;">${p.status || '-'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(p.estimated_budget || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA BAJETI YA MANUNUZI: TZS ${sumBy(list, x => x.estimated_budget).toLocaleString()}/=`);
      }

      case 13:
      case 14:
        return tbl(['Na.', 'Mtumishi', 'Kazi', 'Chanzo', 'Gross (TZS)', 'NSSF', 'PAYE', 'Net Pay (TZS)', 'Hali'],
          staff.map((s, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;"><b>${s.name || s.staff_name || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${s.job_title || '-'}</td><td style="border:1px solid #000;padding:5px;">${s.source_fund || 'Kutwa'}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${Number(s.gross || s.basic_salary || 0).toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${Number(s.nssf || 0).toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${Number(s.paye || 0).toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(s.net_pay || 0).toLocaleString()}</b></td><td style="border:1px solid #000;padding:5px;">${s.status || '-'}</td></tr>`),
          `JUMLA GROSS: TZS ${sumBy(staff, s => s.gross || s.basic_salary).toLocaleString()}/= | NSSF: TZS ${sumBy(staff, s => s.nssf).toLocaleString()}/= | PAYE: TZS ${sumBy(staff, s => s.paye).toLocaleString()}/= | NET PAY: TZS ${totPay.toLocaleString()}/=`);

      case 15:
      case 16: {
        const list = repId === 16 ? imps.filter(x => (x.status || '').includes('Unretired') || (x.status || '').includes('Inasubiri')) : imps;
        return tbl(['Na.', 'Mtumishi', 'Sababu ya Masurufu', 'Mwisho Marejesho', 'Hali', 'Kiasi (TZS)'],
          list.map((im, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;"><b>${im.staff_name || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${im.purpose || '-'}</td><td style="border:1px solid #000;padding:5px;">${im.due_date || '-'}</td><td style="border:1px solid #000;padding:5px;">${im.status || '-'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(im.amount || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA MASURUFU: TZS ${sumBy(list, x => x.amount).toLocaleString()}/=`);
      }

      case 17:
        return tbl(['Na.', 'Tarehe', 'Maelezo ya Matumizi Madogo', 'Kiasi (TZS)'],
          petty.map((p, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${p.tx_date || '-'}</td><td style="border:1px solid #000;padding:5px;">${p.description || '-'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(p.amount || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA PETTY CASH: TZS ${totPetty.toLocaleString()}/=`);

      case 18:
        return tbl(['Na.', 'Kundi', 'Aina ya Bidhaa / Chakula', 'Kipimo', 'Idadi Iliyopo Stoo'],
          allStock.map((st, i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;">${st.category || '-'}</td><td style="border:1px solid #000;padding:5px;"><b>${st.item_name || '-'}</b></td><td style="border:1px solid #000;padding:5px;">${st.unit || '-'}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${Number(st.quantity || st.balance || 0).toLocaleString()}</b></td></tr>`),
          `JUMLA YA AINA ZA BIDHAA STOO: ${allStock.length}`);

      case 19: {
        const bals = buildStudentFeeBalances(allRecs);
        const byCls = {};
        bals.forEach(b => {
          if (!byCls[b.cls]) byCls[b.cls] = { count: 0, req: 0, paid: 0, bal: 0 };
          byCls[b.cls].count++; byCls[b.cls].req += b.required; byCls[b.cls].paid += b.paid; byCls[b.cls].bal += b.balance;
        });
        return tbl(['Na.', 'Kidato', 'Wanafunzi', 'Anachotakiwa (TZS)', 'Kilicholipwa (TZS)', 'Deni (TZS)'],
          Object.entries(byCls).map(([c, v], i) => `<tr><td style="border:1px solid #000;padding:5px;">${i + 1}</td><td style="border:1px solid #000;padding:5px;"><b>${c}</b></td><td style="border:1px solid #000;padding:5px;text-align:center;">${v.count}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${v.req.toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;">${v.paid.toLocaleString()}</td><td style="border:1px solid #000;padding:5px;text-align:right;"><b>${v.bal.toLocaleString()}</b></td></tr>`),
          `JUMLA YA ADA INAYODAIWA MADARASA YOTE: TZS ${sumBy(bals, x => x.balance).toLocaleString()}/=`);
      }

      default:
        return tbl(['Na.', 'Kipengele cha Ukaguzi wa Ndani', 'Thamani / Idadi'], [
          `<tr><td style="border:1px solid #000;padding:6px;">1</td><td style="border:1px solid #000;padding:6px;">Jumla ya Mapato Yaliyokusanywa</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>TZS ${totIn.toLocaleString()}/=</b></td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">2</td><td style="border:1px solid #000;padding:6px;">Jumla ya Matumizi Yote (Vocha + Mishahara + Petty)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>TZS ${totOut.toLocaleString()}/=</b></td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">3</td><td style="border:1px solid #000;padding:6px;">Salio Halisi Kwenye Akaunti (Net Cash Balance)</td><td style="border:1px solid #000;padding:6px;text-align:right;"><b>TZS ${(totIn - totOut).toLocaleString()}/=</b></td></tr>`,
          `<tr><td style="border:1px solid #000;padding:6px;">4</td><td style="border:1px solid #000;padding:6px;">Idadi ya Risiti Zilizotolewa / Vocha / Watumishi</td><td style="border:1px solid #000;padding:6px;text-align:right;">Risiti ${recs.length} | Vocha ${vchs.length} | Mishahara ${staff.length}</td></tr>`
        ], `TAARIFA IMEKAGULIWA NA KUTHUBITISHWA NA OFISI YA MHASIBU WA SHULE`);
    }
  }
  window.renderSelectedAccountantReport = function() {
    const repId = Number(document.getElementById('rptSelectCatalog')?.value || 1);
    const sDate = document.getElementById('rptStartDate')?.value || '';
    const eDate = document.getElementById('rptEndDate')?.value || '';
    const meta = REPORTS_CATALOG.find(x => x.id === repId) || REPORTS_CATALOG[0];

    const currUser = (typeof SGB !== 'undefined' && SGB.getCurrentUser) ? (SGB.getCurrentUser() || {}) : {};
    const accName = (currUser.full_name || currUser.name || 'MHASIBU WA SHULE').toUpperCase();
    const todayStr = new Date().toLocaleDateString('sw-TZ', { day: '2-digit', month: 'long', year: 'numeric' });
    const periodLabel = (sDate || eDate) ? `Kuanzia ${sDate || 'Mwanzo'} hadi ${eDate || 'Leo'}` : 'Kipindi Chote cha Mfumo (All Time)';

    const bodyTableHtml = generateReportTableContent(repId, sDate, eDate);
    const preview = document.getElementById('accReportA4PreviewArea');
    if (!preview) return;

    preview.innerHTML =
      '<div id="accPrintableA4Doc" style="background:#fff;border:2px solid #0f294a;padding:22px;border-radius:8px;font-family:\'Times New Roman\',Georgia,serif;color:#000;max-width:860px;margin:12px auto;">' +
        '<div class="no-print-acc" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#eff6ff;padding:10px;border-radius:6px;margin-bottom:14px;font-family:\'Segoe UI\',sans-serif;">' +
          '<strong style="color:#0f294a;font-size:12.5px;">📄 HAKIKI RIPOTI YA A4 KABLA YA KUHIFADHI PDF:</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" id="accKnyStampToggleBtn" onclick="toggleAccKnyHmStamp()" style="background:#1d4ed8;color:#fff;border:none;padding:6px 11px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:11.5px;">🖋️ Weka Muhuri (K.n.y. Mkuu wa Shule)</button>' +
            '<button type="button" onclick="printAccountantA4Clean()" style="background:#059669;color:#fff;border:none;padding:6px 12px;border-radius:5px;font-weight:bold;cursor:pointer;font-size:12px;">💾 Hifadhi PDF / Chapisha (A4)</button>' +
          '</div>' +
        '</div>' +

        '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:12px;">' +
          '<div style="font-weight:bold;font-size:13px;">JAMHURI YA MUUNGANO WA TANZANIA</div>' +
          '<div style="font-weight:bold;font-size:13px;">OFISI YA RAIS – TAMISEMI</div>' +
          '<div style="font-weight:bold;font-size:18px;color:#064e3b;margin:3px 0;">SHULE YA SEKONDARI SANGABUYE</div>' +
          '<div style="font-size:12px;">S.L.P 11898, HALMASHAURI YA MANISPAA YA ILEMELA – MWANZA | SIMU: 0784 755 173</div>' +
          '<div style="font-weight:bold;font-size:14px;margin-top:8px;text-decoration:underline;">' + meta.title.toUpperCase() + '</div>' +
          '<div style="font-size:12px;margin-top:3px;"><b>Muda wa Taarifa:</b> ' + periodLabel + ' &nbsp;|&nbsp; <b>Tarehe ya Kutolewa:</b> ' + todayStr + '</div>' +
        '</div>' +

        bodyTableHtml +

        '<div style="display:flex;justify-content:flex-end;margin-top:26px;padding-top:10px;page-break-inside:avoid;">' +
          '<div style="text-align:center;min-width:270px;">' +
            '<div id="accKnyHmStampSlot" style="display:none;margin-bottom:6px;">' +
              '<img src="hm_stamp.png" alt="Muhuri wa Mkuu wa Shule" style="max-height:76px;display:block;margin:0 auto;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\';">' +
              '<div style="display:none;border:2.5px solid #3730a3;padding:4px 14px;color:#3730a3;font-family:\'Courier New\',monospace;font-weight:bold;font-size:11.5px;line-height:1.25;letter-spacing:0.6px;transform:rotate(-1deg);">HEADMASTER<br>SANGABUYE SECONDARY SCHOOL<br>P. O. Box 11898<br>ILEMELA-MWANZA.</div>' +
            '</div>' +
            '<div style="margin-top:24px;line-height:1.6;">' +
              'Sahihi ya Mhasibu: _______________________<br>' +
              '<b>' + accName + '</b><br>' +
              '<i>Mhasibu wa Shule</i><br>' +
              '<b>K.n.y. MKUU WA SHULE</b><br>' +
              'Tarehe: <b>' + todayStr + '</b>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  window.toggleAccKnyHmStamp = function() {
    const slot = document.getElementById('accKnyHmStampSlot');
    const btn = document.getElementById('accKnyStampToggleBtn');
    if (!slot || !btn) return;
    const show = slot.style.display === 'none';
    slot.style.display = show ? 'block' : 'none';
    btn.innerHTML = show ? '🚫 Ondoa Muhuri (K.n.y. Mkuu)' : '🖋️ Weka Muhuri (K.n.y. Mkuu wa Shule)';
    btn.style.background = show ? '#475569' : '#1d4ed8';
  };

  window.printAccountantA4Clean = function() {
    const doc = document.getElementById('accPrintableA4Doc');
    if (!doc) return;
    const clone = doc.cloneNode(true);
    const bar = clone.querySelector('.no-print-acc');
    if (bar) bar.remove();

    const pWin = window.open('', '_blank', 'width=920,height=1100');
    if (!pWin) { window.print(); return; }
    pWin.document.open();
    pWin.document.write('<!DOCTYPE html><html lang="sw"><head><meta charset="UTF-8"><title>Ripoti ya Fedha - S.S. Sangabuye</title><style>body{margin:0;padding:10mm;background:#fff;font-family:"Times New Roman",Georgia,serif;color:#000;}table{width:100%;border-collapse:collapse;}#accPrintableA4Doc{border:none!important;padding:0!important;max-width:100%!important;}@page{size:A4 portrait;margin:10mm;}</style></head><body>' + clone.outerHTML + '</body></html>');
    pWin.document.close();
    pWin.focus();
    setTimeout(function() { pWin.print(); }, 400);
  };

  window.openAccountantReportsHub = async function() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await Promise.all([
        SGB.pullFromCloud('accounting_receipts'),
        SGB.pullFromCloud('expense_vouchers'),
        SGB.pullFromCloud('procurement_committee'),
        SGB.pullFromCloud('staff_payroll')
      ]);
    }
    let modal = document.getElementById('sgbAccReportsHubModal');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'sgbAccReportsHubModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.82);z-index:2147483646;display:flex;align-items:center;justify-content:center;padding:10px;overflow-y:auto;';

    modal.innerHTML =
      '<div style="background:#fff;width:100%;max-width:980px;max-height:94vh;overflow-y:auto;border-radius:12px;padding:16px;font-family:\'Segoe UI\',sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.45);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f294a;padding-bottom:8px;margin-bottom:12px;">' +
          '<strong style="color:#0f294a;font-size:15px;">📊 KITOVU CHA RIPOTI 20 ZA KISASA ZA MHASIBU (A4 PDF)</strong>' +
          '<button type="button" onclick="document.getElementById(\'sgbAccReportsHubModal\').remove()" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-weight:bold;cursor:pointer;">✕ Funga</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:2fr 1.2fr 1fr 1fr auto;gap:8px;background:#f8fafc;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:12px;align-items:end;">' +
          '<div><label style="font-size:11px;font-weight:bold;">Chagua Ripoti (1 - 20):</label><select id="rptSelectCatalog" onchange="renderSelectedAccountantReport()" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
            REPORTS_CATALOG.map(r => '<option value="' + r.id + '">' + r.title + '</option>').join('') +
          '</select></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Kipindi (Mwezi/Robo/Muhula):</label><select id="rptPeriodPreset" onchange="applyReportPeriodPreset();renderSelectedAccountantReport();" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;">' +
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
          '<div><label style="font-size:11px;font-weight:bold;">Kuanzia Tarehe:</label><input type="date" id="rptStartDate" onchange="renderSelectedAccountantReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<div><label style="font-size:11px;font-weight:bold;">Hadi Tarehe:</label><input type="date" id="rptEndDate" onchange="renderSelectedAccountantReport()" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:5px;font-size:12px;"></div>' +
          '<button type="button" onclick="renderSelectedAccountantReport()" style="background:#059669;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:bold;cursor:pointer;font-size:12px;">🔄 Zalisha</button>' +
        '</div>' +

        '<div id="accReportA4PreviewArea"></div>' +
      '</div>';

    document.body.appendChild(modal);
    renderSelectedAccountantReport();
  };

  function mountAccReportsInLeftMenu() {
    if (document.getElementById('sgbAccReportsMenuBtn')) return true;

    // 1. Tafuta kitufe chochote cha Menu ya Kushoto (chenye onclick="renderAccTab(...)")
    const sampleMenuBtn = document.querySelector('button[onclick*="renderAccTab"], .sidebar button, aside button, nav button');
    if (sampleMenuBtn && sampleMenuBtn.parentElement) {
      const menuBtn = document.createElement('button');
      menuBtn.id = 'sgbAccReportsMenuBtn';
      menuBtn.type = 'button';
      menuBtn.className = sampleMenuBtn.className || '';
      menuBtn.innerHTML = '📊 Ripoti 20 za Fedha (PDF)';
      menuBtn.style.cssText = 'width:100%;text-align:left;background:linear-gradient(90deg,#1d4ed8,#059669);color:#fff;border:1px solid #93c5fd;padding:10px 12px;margin-top:8px;border-radius:6px;font-weight:bold;font-size:12.5px;cursor:pointer;display:block;';
      menuBtn.onclick = openAccountantReportsHub;
      sampleMenuBtn.parentElement.appendChild(menuBtn);
      return true;
    }
    return false;
  }

  // Jaribu kuweka kwenye Menu ya Kushoto mara tu inapojichora (kila 400ms)
  let tries = 0;
  const menuTimer = setInterval(function() {
    tries++;
    if (mountAccReportsInLeftMenu()) {
      clearInterval(menuTimer);
    } else if (tries >= 12) {
      clearInterval(menuTimer);
      // Fallback: Weka chini kushoto juu ya Thermal Printer (ili kulia kubaki wazi kwa Clearance)
      if (!document.getElementById('sgbAccReportsMenuBtn')) {
        const btn = document.createElement('button');
        btn.id = 'sgbAccReportsMenuBtn';
        btn.type = 'button';
        btn.innerHTML = '📊 Ripoti 20 za Fedha (PDF)';
        btn.style.cssText = 'position:fixed;bottom:64px;left:16px;z-index:2147483645;background:linear-gradient(90deg,#0f294a,#1d4ed8);color:#fff;border:2px solid #fff;padding:10px 16px;border-radius:30px;font-weight:bold;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer;';
        btn.onclick = openAccountantReportsHub;
        document.body.appendChild(btn);
      }
    }
  }, 400);
})();
