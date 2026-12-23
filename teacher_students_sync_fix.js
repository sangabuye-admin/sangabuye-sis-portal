// SANGABUYE SIS - TEACHER PORTAL CLOUD STUDENT SYNC & "FOMU YA" / "FORM" CLASS MATCHING FIX
(function() {
  function smartNormClass(str) {
    return String(str || '').toLowerCase()
      .replace(/kidato cha kwanza|fomu ya kwanza|kwanza/g, '1')
      .replace(/kidato cha pili|fomu ya pili|pili/g, '2')
      .replace(/kidato cha tatu|fomu ya tatu|tatu/g, '3')
      .replace(/kidato cha nne|fomu ya nne|nne/g, '4')
      .replace(/kidato cha tano|fomu ya tano|tano/g, '5')
      .replace(/kidato cha sita|fomu ya sita|sita/g, '6')
      .replace(/fomu|form|kidato|stream|mkondo|ya|cha/g, '')
      .replace(/\bvi\b/g, '6').replace(/\bv\b/g, '5').replace(/\biv\b/g, '4')
      .replace(/\biii\b/g, '3').replace(/\bii\b/g, '2').replace(/\bi\b/g, '1')
      .replace(/[^a-z0-9]/g, '');
  }

  // Badilisha normClass ya ukurasa wa Mwalimu itambue "Fomu ya 3A" == "Form 3A"
  window.normClass = smartNormClass;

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
    const sc = smartNormClass(studentClass);
    const ac = smartNormClass(allocClass);
    if (!sc || !ac) return false;
    if (sc === ac) return true;
    if (/^[1-6]$/.test(ac) && sc.startsWith(ac)) return true;
    if (/^[1-6]$/.test(sc) && ac.startsWith(sc)) return true;
    return false;
  }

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

  const origLoadGrid = window.loadTeacherScoreGrid;
  window.loadTeacherScoreGrid = async function() {
    await syncStudentsAndAllocationsFromCloud();
    if (typeof origLoadGrid === 'function') {
      origLoadGrid();
    }
  };

  window.addEventListener('DOMContentLoaded', async function() {
    await syncStudentsAndAllocationsFromCloud();
    if (typeof openTab === 'function' && typeof currentTcTab !== 'undefined') {
      openTab(currentTcTab);
    }
  });
})();
