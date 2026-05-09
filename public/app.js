/* ===== UTILITIES ===== */
const getToken = () => localStorage.getItem('gw_token');
const getUser  = () => JSON.parse(localStorage.getItem('gw_user') || 'null');
const authHeaders = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` });

async function api(method, path, body) {
  const opts = { method, headers: authHeaders() };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || 'Request failed');
  return data;
}

function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-circle' };
  t.innerHTML = `<i class="fas ${icons[type] || icons.success}"></i> ${msg}`;
  t.className = `toast show${type === 'error' ? ' error' : type === 'warning' ? ' warning' : ''}`;
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 3200);
}

function setLoading(id, on) {
  const b = document.getElementById(id);
  if (!b) return;
  if (on) { b._orig = b.innerHTML; b.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div>'; b.disabled = true; }
  else { b.innerHTML = b._orig || b.innerHTML; b.disabled = false; }
}

function escHtml(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function gpaClass(gpa) {
  if (gpa <= 1.75) return 'gpa-excellent';
  if (gpa <= 2.25) return 'gpa-vgood';
  if (gpa <= 2.75) return 'gpa-good';
  if (gpa <= 3.0)  return 'gpa-sat';
  return 'gpa-fail';
}

function statusBadge(s) {
  return `<span class="badge-status ${s === 'Passed' ? 'badge-passed' : 'badge-failed'}"><i class="fas fa-${s === 'Passed' ? 'check' : 'times'}"></i>${s}</span>`;
}

function computeLocal(components) {
  const total = components.reduce((s, c) => s + Number(c.weight), 0);
  if (Math.abs(total - 100) > 0.01) return null;
  const fg = components.reduce((s, c) => s + ((Number(c.score) / Number(c.maxScore)) * 100 * Number(c.weight) / 100), 0);
  const finalGrade = Math.round(fg * 100) / 100;
  let gpa, status;
  if (fg >= 97)      { gpa = 1.0;  status = 'Passed'; }
  else if (fg >= 94) { gpa = 1.25; status = 'Passed'; }
  else if (fg >= 91) { gpa = 1.5;  status = 'Passed'; }
  else if (fg >= 88) { gpa = 1.75; status = 'Passed'; }
  else if (fg >= 85) { gpa = 2.0;  status = 'Passed'; }
  else if (fg >= 82) { gpa = 2.25; status = 'Passed'; }
  else if (fg >= 79) { gpa = 2.5;  status = 'Passed'; }
  else if (fg >= 76) { gpa = 2.75; status = 'Passed'; }
  else if (fg >= 75) { gpa = 3.0;  status = 'Passed'; }
  else               { gpa = 5.0;  status = 'Failed'; }
  return { finalGrade, gpa, status };
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/* ===== DARK MODE ===== */
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('gw_theme', next);
  const icon = document.getElementById('theme-icon');
  if (icon) { icon.className = next === 'dark' ? 'fas fa-sun' : 'fas fa-moon'; }
}

function applyTheme() {
  const saved = localStorage.getItem('gw_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.className = saved === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

/* ===== AUTH PAGE ===== */
function switchTab(tab) {
  document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('signup-form').classList.toggle('hidden', tab !== 'signup');
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
}

function togglePw(id, icon) {
  const inp = document.getElementById(id);
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  icon.className = `fas fa-${inp.type === 'password' ? 'eye' : 'eye-slash'} toggle-pw`;
}

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  if (!username || !password) return showToast('Please fill in all fields.', 'error');
  setLoading('login-btn', true);
  try {
    const data = await api('POST', '/auth/login', { username, password });
    localStorage.setItem('gw_token', data.token);
    localStorage.setItem('gw_user', JSON.stringify(data.user));
    showToast('Login successful! Redirecting...');
    setTimeout(() => window.location.href = '/dashboard.html', 900);
  } catch (err) { showToast(err.message, 'error'); setLoading('login-btn', false); }
}

async function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signup-name').value.trim();
  const username = document.getElementById('signup-username').value.trim();
  const age = document.getElementById('signup-age').value;
  const password = document.getElementById('signup-password').value;
  if (!name || !username || !password) return showToast('Name, username and password are required.', 'error');
  setLoading('signup-btn', true);
  try {
    const data = await api('POST', '/auth/signup', { name, username, age, password });
    localStorage.setItem('gw_token', data.token);
    localStorage.setItem('gw_user', JSON.stringify(data.user));
    showToast('Account created! Redirecting...');
    setTimeout(() => window.location.href = '/dashboard.html', 900);
  } catch (err) { showToast(err.message, 'error'); setLoading('signup-btn', false); }
}

function logout() {
  localStorage.removeItem('gw_token');
  localStorage.removeItem('gw_user');
  window.location.href = '/index.html';
}

/* ===== NAVIGATION ===== */
let currentPage = 'dashboard';

function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');
  currentPage = page;
  closeNotif(); closeMsg(); closeSearchDropdown();
  const loaders = { dashboard: loadDashboard, students: loadStudents, subjects: loadSubjects, grades: loadGrades, calculator: initCalculator, settings: loadSettings };
  loaders[page]?.();
  return false;
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  if (window.innerWidth <= 768) sb.classList.toggle('mobile-open');
  else sb.classList.toggle('collapsed');
}

/* ===== MODAL ===== */
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal-overlay').classList.add('hidden');
}
function openConfirm(msg, cb) {
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('confirm-modal').classList.remove('hidden');
  document.getElementById('confirm-overlay').classList.remove('hidden');
  document.getElementById('confirm-ok-btn').onclick = () => { closeConfirm(); cb(); };
}
function closeConfirm() {
  document.getElementById('confirm-modal').classList.add('hidden');
  document.getElementById('confirm-overlay').classList.add('hidden');
}

/* ===== NOTIFICATIONS ===== */
let _notifications = [
  { id: 1, type: 'green',  icon: 'fa-user-plus',     title: 'New Student Added',       desc: 'Maria Santos was added to the system.',         time: new Date(Date.now()-5*60000).toISOString(),   read: false },
  { id: 2, type: 'blue',   icon: 'fa-star',           title: 'Grade Record Saved',      desc: 'Grade for CS101 has been recorded successfully.', time: new Date(Date.now()-30*60000).toISOString(),  read: false },
  { id: 3, type: 'orange', icon: 'fa-exclamation',    title: 'Low Passing Rate Alert',  desc: 'MATH101 has a passing rate below 60%.',          time: new Date(Date.now()-2*3600000).toISOString(), read: false },
  { id: 4, type: 'green',  icon: 'fa-book',           title: 'Subject Created',         desc: 'Software Engineering (CS401) was added.',        time: new Date(Date.now()-5*3600000).toISOString(), read: true  },
  { id: 5, type: 'red',    icon: 'fa-times-circle',   title: 'Failed Grade Detected',   desc: 'Carlos Mendoza failed Calculus I.',              time: new Date(Date.now()-86400000).toISOString(),  read: true  },
  { id: 6, type: 'blue',   icon: 'fa-chart-bar',      title: 'Monthly Report Ready',    desc: 'January grade summary is now available.',        time: new Date(Date.now()-2*86400000).toISOString(),read: true  }
];

function renderNotifications() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  const unread = _notifications.filter(n => !n.read);
  const badge = document.getElementById('notif-badge');
  if (badge) { badge.textContent = unread.length; badge.style.display = unread.length ? '' : 'none'; }

  if (!_notifications.length) {
    list.innerHTML = `<div class="search-no-results"><i class="fas fa-bell-slash" style="font-size:32px;opacity:.3;display:block;margin-bottom:8px"></i>No notifications</div>`;
    return;
  }
  list.innerHTML = _notifications.map(n => `
    <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markRead(${n.id})">
      <div class="notif-icon ${n.type}"><i class="fas ${n.icon}"></i></div>
      <div class="notif-content">
        <div class="notif-title">${escHtml(n.title)}</div>
        <div class="notif-desc">${escHtml(n.desc)}</div>
        <div class="notif-time">${timeAgo(n.time)}</div>
      </div>
      ${!n.read ? '<div class="notif-dot"></div>' : ''}
    </div>`).join('');
}

function markRead(id) {
  const n = _notifications.find(x => x.id === id);
  if (n) { n.read = true; renderNotifications(); }
}

function markAllRead() {
  _notifications.forEach(n => n.read = true);
  renderNotifications();
  showToast('All notifications marked as read.');
}

function toggleNotif() {
  const panel = document.getElementById('notif-panel');
  const overlay = document.getElementById('notif-overlay');
  const isHidden = panel.classList.contains('hidden');
  closeMsg();
  if (isHidden) {
    panel.classList.remove('hidden');
    overlay.classList.remove('hidden');
    renderNotifications();
  } else {
    closeNotif();
  }
}

function closeNotif() {
  document.getElementById('notif-panel')?.classList.add('hidden');
  document.getElementById('notif-overlay')?.classList.add('hidden');
}

/* ===== MESSAGES ===== */
let _messages = [];

async function loadMessages() {
  try {
    _messages = await api('GET', '/messages');
    renderMessages();
  } catch { showToast('Failed to load messages.', 'error'); }
}

function renderMessages() {
  const list = document.getElementById('msg-list');
  if (!list) return;
  const unread = _messages.filter(m => m.unread).length;
  const badge = document.getElementById('msg-badge');
  if (badge) { badge.textContent = unread; badge.style.display = unread ? '' : 'none'; }

  list.innerHTML = _messages.map(m => `
    <div class="msg-item" onclick="openMsgThread('${m.id}')">
      <div class="msg-avatar" style="background:${m.color}">${m.initials}</div>
      <div class="msg-content">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="msg-name">${escHtml(m.name)}</span>
          <span class="msg-time">${timeAgo(m.time)}</span>
        </div>
        <div class="msg-text">${escHtml(m.text)}</div>
      </div>
      ${m.unread ? '<div class="msg-unread"></div>' : ''}
    </div>`).join('');
}

async function openMsgThread(id) {
  const m = _messages.find(x => x.id === id);
  if (!m) return;
  if (m.unread) {
    await api('PUT', `/messages/${id}/read`).catch(() => {});
    m.unread = false;
    renderMessages();
  }
  closeMsg();
  openModal(`Message from ${m.name}`, `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid var(--border)">
      <div style="width:48px;height:48px;border-radius:50%;background:${m.color};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;flex-shrink:0">${m.initials}</div>
      <div><div style="font-weight:600;font-size:15px">${escHtml(m.name)}</div><div style="font-size:12px;color:var(--text-muted)">${timeAgo(m.time)}</div></div>
    </div>
    <div style="background:var(--bg);border-radius:12px;padding:16px;font-size:14px;line-height:1.6;color:var(--text);margin-bottom:20px">${escHtml(m.text)}</div>
    <div style="display:flex;gap:10px">
      <input id="reply-input" style="flex:1;padding:10px 14px;border:1.5px solid var(--border);border-radius:8px;font-size:14px;background:var(--bg);color:var(--text);outline:none;font-family:inherit" placeholder="Type a reply..."/>
      <button class="btn btn-primary" onclick="sendReply('${m.id}')"><i class="fas fa-paper-plane"></i> Send</button>
    </div>`);
}

async function sendReply(id) {
  const input = document.getElementById('reply-input');
  if (!input || !input.value.trim()) return showToast('Please type a message.', 'warning');
  const m = _messages.find(x => x.id === id);
  const user = getUser();
  try {
    const reply = await api('POST', '/messages', {
      name: user?.name || 'Admin',
      text: `Re: ${input.value.trim()}`,
      color: '#1f7a5a'
    });
    _messages.unshift(reply);
    showToast('Reply sent!');
    closeModal();
  } catch { showToast('Failed to send reply.', 'error'); }
}

function toggleMsg() {
  const panel = document.getElementById('msg-panel');
  const overlay = document.getElementById('msg-overlay');
  const isHidden = panel.classList.contains('hidden');
  closeNotif();
  if (isHidden) {
    panel.classList.remove('hidden');
    overlay.classList.remove('hidden');
    loadMessages();
  } else {
    closeMsg();
  }
}

function closeMsg() {
  document.getElementById('msg-panel')?.classList.add('hidden');
  document.getElementById('msg-overlay')?.classList.add('hidden');
}

/* ===== SEARCH ===== */
let _searchTimeout = null;

function handleSearch(val) {
  clearTimeout(_searchTimeout);
  if (!val.trim()) { closeSearchDropdown(); return; }
  _searchTimeout = setTimeout(() => runSearch(val.trim()), 200);
}

function runSearch(q) {
  const ql = q.toLowerCase();
  const stuResults = _studentsAll.filter(s =>
    s.name.toLowerCase().includes(ql) || s.studentId.toLowerCase().includes(ql) || s.course.toLowerCase().includes(ql)
  ).slice(0, 4);
  const subResults = _subjectsAll.filter(s =>
    s.name.toLowerCase().includes(ql) || s.code.toLowerCase().includes(ql)
  ).slice(0, 3);
  const gradeResults = _gradesAll.filter(g =>
    (g.studentName||'').toLowerCase().includes(ql) || (g.subjectName||'').toLowerCase().includes(ql)
  ).slice(0, 3);

  const total = stuResults.length + subResults.length + gradeResults.length;
  const dd = document.getElementById('search-dropdown');
  if (!dd) return;

  if (!total) {
    dd.innerHTML = `<div class="search-no-results"><i class="fas fa-search" style="display:block;font-size:24px;opacity:.3;margin-bottom:8px"></i>No results for "<strong>${escHtml(q)}</strong>"</div>`;
    dd.classList.remove('hidden');
    return;
  }

  let html = '';
  if (stuResults.length) {
    html += `<div class="search-section-label"><i class="fas fa-user-graduate"></i> Students</div>`;
    html += stuResults.map(s => `
      <div class="search-result-item" onclick="navigate('students');closeSearchDropdown()">
        <div class="search-result-icon student"><i class="fas fa-user-graduate"></i></div>
        <div class="search-result-main">
          <div class="search-result-name">${escHtml(s.name)}</div>
          <div class="search-result-sub">${escHtml(s.studentId)} · ${escHtml(s.course)}</div>
        </div>
      </div>`).join('');
  }
  if (subResults.length) {
    html += `<div class="search-section-label"><i class="fas fa-book-open"></i> Subjects</div>`;
    html += subResults.map(s => `
      <div class="search-result-item" onclick="navigate('subjects');closeSearchDropdown()">
        <div class="search-result-icon subject"><i class="fas fa-book-open"></i></div>
        <div class="search-result-main">
          <div class="search-result-name">${escHtml(s.name)}</div>
          <div class="search-result-sub">${escHtml(s.code)} · ${s.units} units</div>
        </div>
      </div>`).join('');
  }
  if (gradeResults.length) {
    html += `<div class="search-section-label"><i class="fas fa-star-half-alt"></i> Grades</div>`;
    html += gradeResults.map(g => `
      <div class="search-result-item" onclick="navigate('grades');closeSearchDropdown()">
        <div class="search-result-icon grade"><i class="fas fa-star-half-alt"></i></div>
        <div class="search-result-main">
          <div class="search-result-name">${escHtml(g.studentName||'')} — ${escHtml(g.subjectName||'')}</div>
          <div class="search-result-sub">Grade: ${g.finalGrade} · GPA: ${g.gpa} · ${g.status}</div>
        </div>
      </div>`).join('');
  }

  dd.innerHTML = html;
  dd.classList.remove('hidden');
}

function closeSearchDropdown() {
  const dd = document.getElementById('search-dropdown');
  if (dd) dd.classList.add('hidden');
  const inp = document.getElementById('global-search');
  if (inp) inp.value = '';
}

document.addEventListener('click', e => {
  const dd = document.getElementById('search-dropdown');
  const sb = document.querySelector('.search-bar');
  if (dd && sb && !sb.contains(e.target) && !dd.contains(e.target)) closeSearchDropdown();
});

/* ===== DASHBOARD ===== */
let _students = [], _subjects = [], _grades = [];

async function loadDashboard() {
  try {
    [_students, _subjects, _grades] = await Promise.all([api('GET','/students'), api('GET','/subjects'), api('GET','/grades')]);
    _studentsAll = _students; _subjectsAll = _subjects; _gradesAll = _grades;
    document.getElementById('stat-students').textContent = _students.length;
    document.getElementById('stat-subjects').textContent = _subjects.length;
    document.getElementById('stat-grades').textContent   = _grades.length;
    const passed = _grades.filter(g => g.status === 'Passed').length;
    const rate   = _grades.length ? Math.round((passed / _grades.length) * 100) : 0;
    document.getElementById('stat-passing').textContent = rate + '%';
    const ch = document.getElementById('stat-passing-change');
    ch.className = `stat-change ${rate >= 75 ? 'positive' : ''}`;
    ch.innerHTML = `<i class="fas fa-${rate >= 75 ? 'arrow-up' : 'arrow-down'}"></i> ${rate >= 75 ? 'Good' : 'Needs Attention'}`;

    // add dynamic notification for failed students
    const failed = _grades.filter(g => g.status === 'Failed');
    if (failed.length && !_notifications.find(n => n.id === 99)) {
      _notifications.unshift({ id: 99, type: 'red', icon: 'fa-times-circle', title: `${failed.length} Failed Grade${failed.length>1?'s':''}`, desc: `${failed.length} student${failed.length>1?'s have':' has'} a failing grade.`, time: new Date().toISOString(), read: false });
    }
    renderNotifications();

    const tbody = document.getElementById('dashboard-tbody');
    if (!_grades.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-row"><i class="fas fa-inbox" style="font-size:32px;opacity:.3;display:block;margin-bottom:8px"></i>No grade records yet</td></tr>`;
      return;
    }
    tbody.innerHTML = _grades.slice(0,10).map(g => {
      const pct = Math.min(100, g.finalGrade);
      return `<tr>
        <td><strong>${escHtml(g.studentNo)}</strong></td>
        <td>${escHtml(g.studentName)}</td>
        <td>${escHtml(g.subjectName)}</td>
        <td><span style="color:var(--text-muted);font-size:13px">${(g.components||[]).length} component${(g.components||[]).length!==1?'s':''}</span></td>
        <td><strong>${g.finalGrade.toFixed(2)}</strong></td>
        <td><span class="gpa-badge ${gpaClass(g.gpa)}">${g.gpa.toFixed(2)}</span></td>
        <td>${statusBadge(g.status)}</td>
        <td style="min-width:100px"><div class="prog-bg"><div class="prog-fill${g.finalGrade<75?' danger':''}" style="width:${pct}%"></div></div></td>
      </tr>`;
    }).join('');
  } catch { showToast('Failed to load dashboard.', 'error'); }
}

/* ===== STUDENTS ===== */
let _studentsAll = [];

async function loadStudents() {
  document.getElementById('students-tbody').innerHTML = `<tr><td colspan="6" class="empty-row"><div class="spinner"></div></td></tr>`;
  try { _studentsAll = await api('GET','/students'); renderStudents(_studentsAll); }
  catch { showToast('Failed to load students.', 'error'); }
}

function renderStudents(list) {
  const tbody = document.getElementById('students-tbody');
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="6" class="empty-row"><i class="fas fa-user-slash" style="font-size:32px;opacity:.3;display:block;margin-bottom:8px"></i>No students found</td></tr>`; return; }
  tbody.innerHTML = list.map(s => `<tr>
    <td><strong>${escHtml(s.studentId)}</strong></td>
    <td>${escHtml(s.name)}</td>
    <td>${escHtml(s.course)}</td>
    <td>${escHtml(s.year)}</td>
    <td>${escHtml(s.email||'—')}</td>
    <td><div class="action-btns">
      <button class="btn btn-icon btn-edit" onclick="openEditStudent('${s.id}')"><i class="fas fa-pen"></i></button>
      <button class="btn btn-icon btn-del" onclick="deleteStudent('${s.id}','${escHtml(s.name)}')"><i class="fas fa-trash"></i></button>
    </div></td>
  </tr>`).join('');
}

function filterStudents(val) {
  const q = val.toLowerCase();
  renderStudents(_studentsAll.filter(s => s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q) || s.course.toLowerCase().includes(q)));
}

function studentFormHtml(s = {}) {
  return `<div class="form-grid">
    <div class="form-group"><label>Student ID *</label><input id="f-sid" value="${escHtml(s.studentId||'')}" placeholder="e.g. 2024-0001"/></div>
    <div class="form-group"><label>Full Name *</label><input id="f-name" value="${escHtml(s.name||'')}" placeholder="Full name"/></div>
    <div class="form-group"><label>Course *</label><input id="f-course" value="${escHtml(s.course||'')}" placeholder="e.g. BS Computer Science"/></div>
    <div class="form-group"><label>Year *</label>
      <select id="f-year">${['1st Year','2nd Year','3rd Year','4th Year'].map(y=>`<option ${s.year===y?'selected':''}>${y}</option>`).join('')}</select>
    </div>
    <div class="form-group full"><label>Email</label><input id="f-email" type="email" value="${escHtml(s.email||'')}" placeholder="student@school.edu"/></div>
    <div class="form-actions full">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="save-student-btn" onclick="saveStudent('${s.id||''}')"><i class="fas fa-save"></i> ${s.id?'Update':'Add'} Student</button>
    </div>
  </div>`;
}

function openAddStudent()    { openModal('Add New Student', studentFormHtml()); }
function openEditStudent(id) { const s = _studentsAll.find(x=>x.id===id); if(s) openModal('Edit Student', studentFormHtml(s)); }

async function saveStudent(id) {
  const studentId = document.getElementById('f-sid').value.trim();
  const name      = document.getElementById('f-name').value.trim();
  const course    = document.getElementById('f-course').value.trim();
  const year      = document.getElementById('f-year').value;
  const email     = document.getElementById('f-email').value.trim();
  if (!studentId||!name||!course) return showToast('Student ID, name and course are required.','error');
  setLoading('save-student-btn', true);
  try {
    if (id) await api('PUT',`/students/${id}`,{studentId,name,course,year,email});
    else    await api('POST','/students',{studentId,name,course,year,email});
    _notifications.unshift({ id: Date.now(), type: 'green', icon: 'fa-user-plus', title: id?'Student Updated':'Student Added', desc: `${name} has been ${id?'updated':'added'}.`, time: new Date().toISOString(), read: false });
    showToast(`Student ${id?'updated':'added'}!`); closeModal(); loadStudents();
  } catch(err) { showToast(err.message,'error'); setLoading('save-student-btn',false); }
}

function deleteStudent(id, name) {
  openConfirm(`Delete student "${name}"? Their grade records will also be removed.`, async () => {
    try { await api('DELETE',`/students/${id}`); showToast('Student deleted.'); loadStudents(); }
    catch(err) { showToast(err.message,'error'); }
  });
}

async function deleteAllStudents() {
  if (!_studentsAll.length) return showToast('No students to delete.','warning');
  openConfirm(`Delete ALL ${_studentsAll.length} students and their grades?`, async () => {
    try { await Promise.all(_studentsAll.map(s=>api('DELETE',`/students/${s.id}`))); showToast('All students deleted.'); loadStudents(); }
    catch(err) { showToast(err.message,'error'); }
  });
}

/* ===== SUBJECTS ===== */
let _subjectsAll = [];

async function loadSubjects() {
  document.getElementById('subjects-grid').innerHTML = `<div class="empty-state"><div class="spinner"></div></div>`;
  try { _subjectsAll = await api('GET','/subjects'); renderSubjects(_subjectsAll); }
  catch { showToast('Failed to load subjects.','error'); }
}

function renderSubjects(list) {
  const grid = document.getElementById('subjects-grid');
  if (!list.length) { grid.innerHTML = `<div class="empty-state"><i class="fas fa-book"></i><p>No subjects found</p></div>`; return; }
  grid.innerHTML = list.map(s => `<div class="subject-card">
    <span class="subject-code">${escHtml(s.code)}</span>
    <div class="subject-name">${escHtml(s.name)}</div>
    <div class="subject-desc">${escHtml(s.description||'No description')}</div>
    <div class="subject-meta">
      <span class="subject-units"><i class="fas fa-clock"></i> ${s.units} units</span>
      <div class="subject-actions">
        <button class="btn btn-icon btn-edit" onclick="openEditSubject('${s.id}')"><i class="fas fa-pen"></i></button>
        <button class="btn btn-icon btn-del" onclick="deleteSubject('${s.id}','${escHtml(s.name)}')"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  </div>`).join('');
}

function subjectFormHtml(s = {}) {
  return `<div class="form-grid">
    <div class="form-group"><label>Subject Code *</label><input id="f-code" value="${escHtml(s.code||'')}" placeholder="e.g. CS101"/></div>
    <div class="form-group"><label>Units *</label><input id="f-units" type="number" value="${s.units||3}" min="1" max="6"/></div>
    <div class="form-group full"><label>Subject Name *</label><input id="f-sname" value="${escHtml(s.name||'')}" placeholder="Subject name"/></div>
    <div class="form-group full"><label>Description</label><input id="f-desc" value="${escHtml(s.description||'')}" placeholder="Brief description"/></div>
    <div class="form-actions full">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="save-subject-btn" onclick="saveSubject('${s.id||''}')"><i class="fas fa-save"></i> ${s.id?'Update':'Add'} Subject</button>
    </div>
  </div>`;
}

function openAddSubject()    { openModal('Add New Subject', subjectFormHtml()); }
function openEditSubject(id) { const s = _subjectsAll.find(x=>x.id===id); if(s) openModal('Edit Subject', subjectFormHtml(s)); }

async function saveSubject(id) {
  const code = document.getElementById('f-code').value.trim();
  const name = document.getElementById('f-sname').value.trim();
  const units = document.getElementById('f-units').value;
  const description = document.getElementById('f-desc').value.trim();
  if (!code||!name||!units) return showToast('Code, name and units are required.','error');
  setLoading('save-subject-btn',true);
  try {
    if (id) await api('PUT',`/subjects/${id}`,{code,name,units,description});
    else    await api('POST','/subjects',{code,name,units,description});
    showToast(`Subject ${id?'updated':'added'}!`); closeModal(); loadSubjects();
  } catch(err) { showToast(err.message,'error'); setLoading('save-subject-btn',false); }
}

function deleteSubject(id, name) {
  openConfirm(`Delete subject "${name}"? Related grades will also be removed.`, async () => {
    try { await api('DELETE',`/subjects/${id}`); showToast('Subject deleted.'); loadSubjects(); }
    catch(err) { showToast(err.message,'error'); }
  });
}

/* ===== GRADES ===== */
let _gradesAll = [];

async function loadGrades() {
  document.getElementById('grades-tbody').innerHTML = `<tr><td colspan="8" class="empty-row"><div class="spinner"></div></td></tr>`;
  try {
    [_gradesAll, _studentsAll, _subjectsAll] = await Promise.all([api('GET','/grades'), api('GET','/students'), api('GET','/subjects')]);
    renderGrades(_gradesAll);
  } catch { showToast('Failed to load grades.','error'); }
}

function renderGrades(list) {
  const tbody = document.getElementById('grades-tbody');
  if (!list.length) { tbody.innerHTML = `<tr><td colspan="8" class="empty-row"><i class="fas fa-clipboard" style="font-size:32px;opacity:.3;display:block;margin-bottom:8px"></i>No grade records yet</td></tr>`; return; }
  tbody.innerHTML = list.map(g => {
    const pct = Math.min(100, g.finalGrade);
    const comps = (g.components||[]).map(c=>`${c.name}: ${c.score}/${c.maxScore} (${c.weight}%)`).join(' · ');
    return `<tr>
      <td><strong>${escHtml(g.studentName||'')}</strong><br><small style="color:var(--text-muted)">${escHtml(g.studentNo||'')}</small></td>
      <td>${escHtml(g.subjectName||'')}<br><small style="color:var(--text-muted)">${escHtml(g.subjectCode||'')}</small></td>
      <td><span style="font-size:12px;color:var(--text-muted);max-width:180px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escHtml(comps)}">${(g.components||[]).length} component${(g.components||[]).length!==1?'s':''}</span></td>
      <td><strong style="font-size:15px">${g.finalGrade.toFixed(2)}</strong></td>
      <td><span class="gpa-badge ${gpaClass(g.gpa)}">${g.gpa.toFixed(2)}</span></td>
      <td>${statusBadge(g.status)}</td>
      <td style="min-width:100px"><div class="prog-bg"><div class="prog-fill${g.finalGrade<75?' danger':''}" style="width:${pct}%"></div></div></td>
      <td><div class="action-btns">
        <button class="btn btn-icon btn-edit" onclick="openEditGrade('${g.id}')"><i class="fas fa-pen"></i></button>
        <button class="btn btn-icon btn-del" onclick="deleteGrade('${g.id}')"><i class="fas fa-trash"></i></button>
      </div></td>
    </tr>`;
  }).join('');
}

function filterGrades(val) {
  const q = val.toLowerCase();
  renderGrades(_gradesAll.filter(g => (g.studentName||'').toLowerCase().includes(q) || (g.subjectName||'').toLowerCase().includes(q) || (g.status||'').toLowerCase().includes(q)));
}

function buildCompRow(c = {}, listId, previewFn) {
  const row = document.createElement('div');
  row.className = 'component-row';
  row.innerHTML = `
    <input type="text"   class="comp-name"   placeholder="Component name" value="${escHtml(c.name||'')}"/>
    <input type="number" class="comp-score"  placeholder="Score"  value="${c.score!==undefined?c.score:''}" min="0"/>
    <input type="number" class="comp-max"    placeholder="Max"    value="${c.maxScore||100}" min="1"/>
    <input type="number" class="comp-weight" placeholder="%"      value="${c.weight||''}"   min="0" max="100"/>
    <button class="remove-comp" type="button">✕</button>`;
  row.querySelector('.remove-comp').addEventListener('click', () => { row.remove(); previewFn(); });
  row.querySelectorAll('input').forEach(i => i.addEventListener('input', previewFn));
  document.getElementById(listId).appendChild(row);
  previewFn();
}

function getComponents(listId) {
  return Array.from(document.querySelectorAll(`#${listId} .component-row`)).map(r => ({
    name: r.querySelector('.comp-name').value.trim(),
    score: Number(r.querySelector('.comp-score').value),
    maxScore: Number(r.querySelector('.comp-max').value),
    weight: Number(r.querySelector('.comp-weight').value)
  }));
}

function updatePreview(listId, gradeId, gpaId, statusId, weightId, pctId, barId) {
  const comps = getComponents(listId);
  const total = comps.reduce((s,c) => s + c.weight, 0);
  const wEl = document.getElementById(weightId);
  if (wEl) { wEl.textContent = `Total Weight: ${total}%`; wEl.className = `weight-total ${Math.abs(total-100)<0.01?'weight-ok':'weight-bad'}`; }
  const valid = comps.length > 0 && comps.every(c => c.name && c.score >= 0 && c.maxScore > 0 && c.weight > 0);
  if (!valid || Math.abs(total-100) > 0.01) {
    [gradeId,gpaId,statusId].forEach(id => { const el=document.getElementById(id); if(el) el.textContent='—'; });
    if(pctId) { const el=document.getElementById(pctId); if(el) el.textContent='0%'; }
    if(barId)  { const el=document.getElementById(barId);  if(el) { el.style.width='0%'; el.className='prog-fill'; } }
    return;
  }
  const r = computeLocal(comps);
  if (!r) return;
  const gEl = document.getElementById(gradeId);   if(gEl) gEl.textContent = r.finalGrade.toFixed(2);
  const gpEl = document.getElementById(gpaId);    if(gpEl) gpEl.textContent = r.gpa.toFixed(2);
  const stEl = document.getElementById(statusId); if(stEl) { stEl.textContent = r.status; stEl.style.color = r.status==='Passed'?'var(--primary)':'var(--danger)'; }
  const pct = Math.min(100, r.finalGrade);
  if(pctId) { const el=document.getElementById(pctId); if(el) el.textContent=pct.toFixed(1)+'%'; }
  if(barId)  { const el=document.getElementById(barId);  if(el) { el.style.width=pct+'%'; el.className=`prog-fill${r.finalGrade<75?' danger':''}`; } }
}

function gradeModalHtml(g = {}) {
  const stuOpts = _studentsAll.map(s => `<option value="${s.id}" ${g.studentId===s.id?'selected':''}>${escHtml(s.name)} (${escHtml(s.studentId)})</option>`).join('');
  const subOpts = _subjectsAll.map(s => `<option value="${s.id}" ${g.subjectId===s.id?'selected':''}>${escHtml(s.code)} – ${escHtml(s.name)}</option>`).join('');
  return `<div>
    <div class="form-grid" style="margin-bottom:16px">
      <div class="form-group full"><label>Student *</label><select id="f-gstudent"><option value="">Select student...</option>${stuOpts}</select></div>
      <div class="form-group full"><label>Subject *</label><select id="f-gsubject"><option value="">Select subject...</option>${subOpts}</select></div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
      <span style="font-size:13px;font-weight:600">Grade Components</span>
      <button class="btn btn-ghost btn-sm" type="button" id="modal-add-comp"><i class="fas fa-plus"></i> Add</button>
    </div>
    <div class="comp-header-row"><span>Component</span><span>Score</span><span>Max</span><span>Weight %</span><span></span></div>
    <div class="components-list" id="modal-comp-list"></div>
    <div class="weight-total" id="modal-weight-total" style="margin-top:10px">Total Weight: 0%</div>
    <div class="grade-preview-box modal-grade-preview" style="margin-top:12px">
      <div class="preview-label-top"><i class="fas fa-bolt"></i> Live Preview</div>
      <div class="preview-grid">
        <div class="preview-item"><div class="preview-val" id="modal-prev-grade">—</div><div class="preview-lbl">Final Grade</div></div>
        <div class="preview-item"><div class="preview-val" id="modal-prev-gpa">—</div><div class="preview-lbl">GPA</div></div>
        <div class="preview-item"><div class="preview-val" id="modal-prev-status">—</div><div class="preview-lbl">Status</div></div>
      </div>
    </div>
    <div class="form-actions" style="margin-top:20px">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="save-grade-btn" onclick="saveGrade('${g.id||''}')"><i class="fas fa-save"></i> ${g.id?'Update':'Add'} Grade</button>
    </div>
  </div>`;
}

function modalPreview() { updatePreview('modal-comp-list','modal-prev-grade','modal-prev-gpa','modal-prev-status','modal-weight-total',null,null); }

function openAddGrade() {
  if (!_studentsAll.length || !_subjectsAll.length) { showToast('Add students and subjects first.','warning'); return; }
  openModal('Add Grade Record', gradeModalHtml());
  [{name:'Quizzes',score:'',maxScore:100,weight:30},{name:'Midterm Exam',score:'',maxScore:100,weight:30},{name:'Final Exam',score:'',maxScore:100,weight:40}]
    .forEach(c => buildCompRow(c,'modal-comp-list',modalPreview));
  document.getElementById('modal-add-comp').addEventListener('click', () => buildCompRow({},'modal-comp-list',modalPreview));
}

function openEditGrade(id) {
  const g = _gradesAll.find(x=>x.id===id);
  if (!g) return;
  openModal('Edit Grade Record', gradeModalHtml(g));
  (g.components||[]).forEach(c => buildCompRow(c,'modal-comp-list',modalPreview));
  document.getElementById('modal-add-comp').addEventListener('click', () => buildCompRow({},'modal-comp-list',modalPreview));
}

async function saveGrade(id) {
  const studentId  = document.getElementById('f-gstudent').value;
  const subjectId  = document.getElementById('f-gsubject').value;
  const components = getComponents('modal-comp-list');
  if (!studentId||!subjectId) return showToast('Select a student and subject.','error');
  if (!components.length)     return showToast('Add at least one component.','error');
  setLoading('save-grade-btn',true);
  try {
    if (id) await api('PUT',`/grades/${id}`,{studentId,subjectId,components});
    else    await api('POST','/grades',{studentId,subjectId,components});
    _notifications.unshift({ id: Date.now(), type: 'blue', icon: 'fa-star', title: id?'Grade Updated':'Grade Saved', desc: 'A grade record has been saved successfully.', time: new Date().toISOString(), read: false });
    showToast(`Grade ${id?'updated':'saved'}!`); closeModal(); loadGrades();
  } catch(err) { showToast(err.message,'error'); setLoading('save-grade-btn',false); }
}

function deleteGrade(id) {
  openConfirm('Delete this grade record?', async () => {
    try { await api('DELETE',`/grades/${id}`); showToast('Grade deleted.'); loadGrades(); }
    catch(err) { showToast(err.message,'error'); }
  });
}

/* ===== CALCULATOR ===== */
function initCalculator() {
  const list = document.getElementById('calc-components');
  if (list && !list.children.length) {
    [{name:'Quizzes',score:'',maxScore:100,weight:30},{name:'Midterm Exam',score:'',maxScore:100,weight:30},{name:'Final Exam',score:'',maxScore:100,weight:40}]
      .forEach(c => buildCompRow(c,'calc-components',calcPreview));
  }
  const btn = document.getElementById('add-calc-comp');
  if (btn && !btn._bound) { btn._bound = true; btn.addEventListener('click', () => buildCompRow({},'calc-components',calcPreview)); }
}

function calcPreview() { updatePreview('calc-components','calc-prev-grade','calc-prev-gpa','calc-prev-status','calc-weight-total','calc-prev-pct','calc-prev-bar'); }

/* ===== SETTINGS ===== */
function loadSettings() {
  const user = getUser();
  if (!user) return;
  const initials = (user.name||'U').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const sa = document.getElementById('settings-avatar'); if(sa) sa.textContent = initials;
  const sn = document.getElementById('settings-name');   if(sn) sn.textContent = user.name||'User';
  const su = document.getElementById('settings-username'); if(su) su.textContent = '@'+(user.username||'user');
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme();

  const isAuth = !!document.getElementById('login-form');
  const isDash = !!document.getElementById('page-dashboard');

  if (isAuth) {
    if (getToken()) window.location.href = '/dashboard.html';
    return;
  }

  if (isDash) {
    if (!getToken()) { window.location.href = '/index.html'; return; }
    const user = getUser();
    if (user) {
      const initials = (user.name||'U').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
      const ai = document.getElementById('avatar-initials'); if(ai) ai.textContent = initials;
      const un = document.getElementById('topbar-username'); if(un) un.textContent = user.name||user.username;
      const wm = document.getElementById('welcome-msg');     if(wm) wm.textContent = `Welcome back, ${user.name||user.username}! 👋`;
    }
    const cd = document.getElementById('current-date');
    if (cd) cd.textContent = new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
    renderNotifications();
    loadDashboard();
  }
});
