// SANGABUYE SIS - TEACHER PORTAL CLOUD STUDENT SYNC & CLASS MATCHING FIX
(function() {
  async function syncStudentsAndAllocationsFromCloud() {
    if (typeof SGB !== 'undefined' && SGB.pullFromCloud) {
      await Promise.allSettled([
        SGB.pullFromCloud('academic_students'),
        SGB.pullFromCloud('students'),
        SGB.pullFromCloud('subject_allocations'),
        SGB.pullFromCloud('exam_results'),
        SGB.pullFromCloud('users_profile')
      ]);
    }
  }

  function matchTeacherClass(studentClass, allocClass) {
    if (typeof normClass !== 'function') {
      return String(studentClass || '').trim().toLowerCase() === String(allocClass || '').trim().toLowerCase();
    }
    const sc = normClass(studentClass);
    const ac = normClass(allocClass);
    if (!sc || !ac) return false;
    if (sc === ac) return true;
    // Kama Mtaaluma alimpangia mwalimu "Form 1" (bila mkondo A-F), mpe wanafunzi wote wa Form 1 (1A..1F)
    if (/^[1-6]$/.test(ac) && sc.startsWith(ac)) return true;
    if (/^[1-6]$/.test(sc) && ac.startsWith(sc)) return true;
    return false;
  }

  // Boresha getAllUnifiedStudents ivute pia kutoka jedwali la "students" kama lipo
  window.getAllUnifiedStudents = function() {
    const map = {};
    const addSt = (s) => {
      const fullName = (s.full_name || s.name || '').trim();
      const k = fullName.toLowerCase();
      if (!k) return;
      if (!map[k]) {
        map[k] = {
          full_name: fullName,
          gender: String(s.gender || 'M').toUpperCase().startsWith('F') ? 'F' : 'M',
          class_name: s.class_name || s.form || s.department || '',
          prem_no: s.prem_no || s.reg_no || s.username || '-',
          parent_phone: s.parent_phone || s.phone || ''
        };
      }
    };

    if (typeof SGB !== 'undefined' && SGB.select) {
      (SGB.select('academic_students') || []).forEach(addSt);
      (SGB.select('students') || []).forEach(addSt);
      (SGB.select('users_profile') || [])
        .filter(u => String(u.role || '').toLowerCase() === 'student')
        .forEach(addSt);
    }
    return Object.values(map).sort((a, b) => a.full_name.localeCompare(b.full_name));
  };

  window.getMyAssignedStudents = function() {
    if (typeof getMyAllocations !== 'function') return getAllUnifiedStudents();
    const allocs = getMyAllocations();
    if (!allocs.length) return [];
    return getAllUnifiedStudents().filter(s =>
      allocs.some(a => matchTeacherClass(s.class_name, a.class_name))
    );
  };

  // Boresha loadTeacherScoreGrid ili ivute wanafunzi wa Cloud na kulinganisha madarasa kwa usahihi
  const origLoadGrid = window.loadTeacherScoreGrid;
  window.loadTeacherScoreGrid = async function() {
    await syncStudentsAndAllocationsFromCloud();
    if (typeof origLoadGrid === 'function') {
      origLoadGrid();
    }

    // Kama grid bado ilisema "Hakuna wanafunzi" kwa sababu ya tofauti ya mkondo (mf. Form 1 vs Form 1A), ijaze sasa!
    const val = document.getElementById('tcAllocPick')?.value;
    const exam = document.getElementById('tcExamType')?.value;
    const gridArea = document.getElementById('tcGridArea');
    if (!val || !gridArea) return;

    const [cls, subj] = val.split('|');
    const matchedList = getAllUnifiedStudents().filter(s => matchTeacherClass(s.class_name, cls));
    if (matchedList.length > 0 && gridArea.innerText.includes('Hakuna wanafunzi waliosajiliwa')) {
      const openForMe = (typeof isWindowOpenForMe === 'function') ? isWindowOpenForMe() : true;
      const existingRows = (SGB.select('exam_results') || []).filter(r =>
        matchTeacherClass(r.class_name, cls) &&
        String(r.subject || '').toLowerCase() === subj.toLowerCase() &&
        String(r.exam_type || '').toLowerCase() === String(exam || '').toLowerCase()
      );
      const isApprovedLocked = existingRows.some(r => r.verified_status === 'Approved');
      const isReadOnly = !openForMe || isApprovedLocked;

      const tbody = gridArea.querySelector('tbody');
      if (tbody) {
        tbody.innerHTML = matchedList.map(s => {
          const rec = existingRows.find(r => String(r.student_name || '').toLowerCase() === s.full_name.toLowerCase());
          const valScore = rec ? rec.score : '';
          const noteBadge = rec
            ? (rec.edited_by_academic ? '<span style="color:#1d4ed8; font-weight:bold;">✏️ Imehaririwa na Mtaaluma</span>' : (rec.verified_status === 'Approved' ? '✅ Imethibitishwa' : (rec.verified_status === 'Returned' ? '↩️ Imerudishwa' : '⏳ Inasubiri')))
            : '-';
          return '<tr>' +
            '<td><b>' + s.full_name + '</b></td><td>' + s.gender + '</td><td>' + s.class_name + '</td><td>' + s.prem_no + '</td>' +
            '<td>' + (isReadOnly ? '<b>' + (valScore !== '' ? valScore + '%' : '-') + '</b>' : '<input type="number" class="tc-sc-inp" data-name="' + s.full_name + '" value="' + valScore + '" min="0" max="100" placeholder="Alama">') + '</td>' +
            '<td>' + noteBadge + '</td>' +
          '</tr>';
        }).join('');

        const form = gridArea.querySelector('form');
        if (form && !isReadOnly && !form.querySelector('button[type="submit"]')) {
          const btn = document.createElement('button');
          btn.type = 'submit';
          btn.className = 'btn btn-green';
          btn.style.marginTop = '10px';
          btn.innerHTML = '📤 Wasilisha Score Sheet (' + cls + ' — ' + subj + ' — ' + exam + ') Kwa Mtaaluma';
          form.appendChild(btn);
        }
      }
    }
  };

  // Vuta data za wanafunzi kutoka Cloud mara tu ukurasa wa Mwalimu unapofunguka
  window.addEventListener('DOMContentLoaded', async function() {
    await syncStudentsAndAllocationsFromCloud();
    if (typeof openTab === 'function' && typeof currentTcTab !== 'undefined') {
      openTab(currentTcTab);
    }
  });
})();
