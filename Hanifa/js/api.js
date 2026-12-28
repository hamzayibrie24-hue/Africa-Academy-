/* Talks to the back-end (server/). All paths are /api/... on the same site. */
const API = { user: null };

async function apiFetch(path, opts = {}) {
  const method = opts.method || 'GET';
  try {
    const r = await fetch('/api' + path, {
      method, credentials: 'same-origin',
      headers: method === 'GET' ? {} : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(opts.body || {})
    });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { error: 'errNetwork' } };
  }
}
function apiMsg(code) { const d = T[currentLang]; return d[code] || d.errGeneric; }

/* Lecture links added by the admin appear in the course pages */
async function loadCourses() {
  const r = await apiFetch('/courses');
  if (!r.ok) return;
  for (const [subject, b] of Object.entries(r.data.books || {})) {
    if (b.pdf) COURSE_BOOK_PDF[subject] = b.pdf;
    if (b.cover) COURSE_BOOKS[subject] = b.cover;
  }
  for (const [subject, list] of Object.entries(r.data.courses || {})) {
    list.forEach(l => {
      const k = subject + '-' + (l.number === 0 ? 'intro' : l.number);
      if (l.video) COURSE_VIDEOS[k] = l.video;
      if (l.audio) COURSE_AUDIO[k] = l.audio;
    });
  }
}

/* Admins get a link to /admin on their dashboard (installed from apiBoot, after all scripts have loaded) */
function installAdminLink() {
  const base = renderDash;
  renderDash = function () {
    base.apply(this, arguments);
    const o = document.getElementById('dashOverlay');
    if (o && API.user && API.user.role === 'admin') {
      const a = document.createElement('a');
      a.href = '/admin'; a.textContent = '⚙ Admin';
      a.style.cssText = 'position:fixed;bottom:14px;inset-inline-end:14px;z-index:9999;background:#4c241d;color:#fff;padding:10px 14px;border-radius:24px;text-decoration:none;font-size:.9rem;box-shadow:0 2px 10px #0004';
      o.appendChild(a);
    }
  };
}

async function startDashboard(user) {
  API.user = user; dashUser = user.name;
  await loadCourses();
  openDash();
}

/* Runs once at page start: restore a signed-in session and handle e-mail links */
async function apiBoot() {
  installAdminLink();
  const r = await apiFetch('/me');
  if (r.ok) { API.user = r.data.user; dashUser = r.data.user.name; loadCourses(); }
  const p = new URLSearchParams(location.search);
  if (p.has('verified') || p.has('reset')) history.replaceState(null, '', location.pathname);
  if (p.has('verified')) {
    openLogin();
    const m = document.getElementById('loginMsg'), ok = p.get('verified') === '1';
    if (m && !API.user) { m.className = 'reset-msg ' + (ok ? 'ok' : 'err'); m.textContent = T[currentLang][ok ? 'verifiedOk' : 'verifiedBad']; }
  }
  if (p.has('reset')) openNewPassword(p.get('reset'));
}

/* ---------- set a new password (opened from the e-mail link) ---------- */
let npToken = '';
function openNewPassword(token) {
  npToken = token;
  let o = document.getElementById('newPassOverlay');
  if (!o) { o = document.createElement('div'); o.className = 'login-overlay'; o.id = 'newPassOverlay'; document.body.appendChild(o); }
  const d = T[currentLang];
  o.dir = d.dir;
  o.innerHTML = `
    <div class="login-topbar">
      <div class="brand"><svg viewBox="0 0 100 100"><use href="#logoIcon"/></svg>
        <div class="names"><span class="ar-name">برنامج أكاديمية افريقيا</span><span class="en-name">Africa Academy</span></div></div>
      <div class="login-topbar-right"><button class="close-x" aria-label="Close" onclick="closeNewPassword()">✕</button></div>
    </div>
    <div class="login-card reset-card">
      <h2>${esc(d.newPassTitle)}</h2>
      <p class="reset-desc">${esc(d.newPassDesc)}</p>
      <div class="field-label"><span>${esc(d.passwordLabel)}</span></div>
      <div class="input-wrap" style="margin-bottom:18px;"><input type="password" id="npPass" autocomplete="new-password"></div>
      <div class="field-label"><span>${esc(d.newPassConfirm)}</span></div>
      <div class="input-wrap" style="margin-bottom:26px;"><input type="password" id="npPass2" autocomplete="new-password" onkeydown="if(event.key==='Enter')submitNewPassword()"></div>
      <button class="login-btn" type="button" onclick="submitNewPassword()">${esc(d.newPassBtn)}</button>
      <p class="reset-msg" id="npMsg" role="status"></p>
    </div>`;
  closeAllDetails();
  o.classList.add('open'); o.scrollTop = 0;
}
function closeNewPassword() { const o = document.getElementById('newPassOverlay'); if (o) o.classList.remove('open'); }
async function submitNewPassword() {
  const d = T[currentLang], msg = document.getElementById('npMsg');
  const a = document.getElementById('npPass').value, b = document.getElementById('npPass2').value;
  const fail = k => { msg.className = 'reset-msg err'; msg.textContent = d[k] || d.errGeneric; };
  if (!/^[\x21-\x7E]{8,}$/.test(a)) return fail('ePass');
  if (a !== b) return fail('ePass2');
  const r = await apiFetch('/auth/reset', { method: 'POST', body: { token: npToken, password: a } });
  if (!r.ok) return fail(r.data.error);
  closeNewPassword(); API.user = null; openLogin();
  const m = document.getElementById('loginMsg');
  if (m) { m.className = 'reset-msg ok'; m.textContent = d.newPassDone; }
}

/* ---------- grades page ---------- */
async function openGrades() {
  const d = T[currentLang], L = dashLang();
  let o = document.getElementById('gradesOverlay');
  if (!o) { o = document.createElement('div'); o.className = 'detail-overlay'; o.id = 'gradesOverlay'; document.body.appendChild(o); }
  const r = await apiFetch('/grades');
  const names = {}; (DASH[L].subs || []).forEach(s => names[s[0]] = s[1]);
  const rows = (r.data.grades || []).map(g =>
    `<tr><td>${esc(names[g.subject] || g.subject)}</td><td>${esc(g.kind)}</td><td dir="ltr">${esc(g.score)} / ${esc(g.max)}</td></tr>`).join('');
  o.dir = d.dir;
  o.innerHTML = `
    <div class="login-topbar">
      <div class="brand"><svg viewBox="0 0 100 100"><use href="#logoIcon"/></svg>
        <div class="names"><span class="ar-name">برنامج أكاديمية افريقيا</span><span class="en-name">Africa Academy</span></div></div>
      <button class="close-x" aria-label="Close" onclick="closeDetail('gradesOverlay')">✕</button>
    </div>
    <div class="page-banner"><h1>${esc(d.gradesTitle)}</h1></div>
    <div class="detail-body">
      ${rows ? `<div class="schedule-table-wrap"><table class="schedule-table"><thead><tr><th>${esc(d.gradesSubject)}</th><th>${esc(d.gradesKind)}</th><th>${esc(d.gradesScore)}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p>${esc(r.ok ? d.gradesEmpty : apiMsg(r.data.error))}</p>`}
    </div>`;
  openDetail('gradesOverlay');
}
