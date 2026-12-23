// SANGABUYE SIS - TEACHER PORTAL CLOUD SYNC (pullFromCloud(true)) & "FOMU YA" CLASS MATCHER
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

  window.normClass = smartNormClass;

  async function pullAllCloudTablesForTeacher() {
    if (typeof SGB !== 'undefined' && typeof SGB.pullFromCloud === 'function') {
      try {
        await SGB.pullFromCloud(true);
      } catch (e) {}
    }
  }

  function safeReadTable(tbl) {
    let arr = [];
    if (typeof SGB !== 'undefined' && typeof SGB.select === 'function') {
      const res = SGB.select(tbl);
      if (Array.isArray(res)) arr = arr.concat(res);
    }
    try {
      const raw = JSON.parse(localStorage.getItem('sgb_' + tbl) || '[]');
      if (Array.isArray(raw)) arr = arr.concat(raw);
    } catch (e) {}
    return arr;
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
      if (!s) return;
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

    safeReadTable('academic_students').forEach(addSt);
    safeReadTable('students').forEach(addSt);
    safeReadTable('users_profile')
      .filter(u => String(u.role || '').toLowerCase() === 'student')
      .forEach(addSt);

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
    await pullAllCloudTablesForTeacher();
    if (typeof origLoadGrid === 'function') {
      origLoadGrid();
    }
  };

  // Vuta data zote kutoka Firebase Cloud mara tu ukurasa unapofunguka
  setTimeout(async function() {
    await pullAllCloudTablesForTeacher();
    if (typeof openTab === 'function' && typeof currentTcTab !== 'undefined') {
      openTab(currentTcTab);
    }
  }, 500);
})();
