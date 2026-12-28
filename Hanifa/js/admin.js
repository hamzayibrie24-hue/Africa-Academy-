/* Admin page (admin.html). All data changes go through /api/admin/*, which the server only allows for admins. */
const SUBJECTS = [['aqeedah','ዐቂዳ'],['fiqh','ፊቅህ'],['tafsir','ተፍሲር'],['hadith','ሐዲስ'],['seerah','ሲራ'],['arabic','አረብኛ ቋንቋ'],['tarbiyah','ተርቢያ']];
const $ = id => document.getElementById(id);
const subjName = k => (SUBJECTS.find(s => s[0] === k) || [k, k])[1];
const ERR = {
  errNetwork:'ከሰርቨሩ ጋር መገናኘት አልተቻለም።', errGeneric:'ስህተት ተፈጥሯል። ያስገቡትን መረጃ ያረጋግጡ።',
  errTooBig:'ፋይሉ በጣም ትልቅ ነው።', loginInvalid:'ኢሜይሉ ወይም የይለፍ ቃሉ ትክክል አይደለም።',
  loginUnverified:'መጀመሪያ ኢሜይልዎን ያረጋግጡ።', tooMany:'ብዙ ሙከራዎች ተደርገዋል፤ ጥቂት ቆይተው ይሞክሩ።',
  forbidden:'አስተዳዳሪ አይደሉም።', unauthorized:'እባክዎ ይግቡ።'
};
const errText = c => ERR[c] || ERR.errGeneric;

async function api(path, method = 'GET', body) {
  try {
    const r = await fetch('/api' + path, { method, credentials: 'same-origin',
      headers: method === 'GET' || method === 'DELETE' ? {} : { 'Content-Type': 'application/json' },
      body: method === 'GET' || method === 'DELETE' ? undefined : JSON.stringify(body || {}) });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
  } catch (e) { return { ok: false, status: 0, data: { error: 'errNetwork' } }; }
}
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
  kids.forEach(k => e.append(k));
  return e;
}
function say(id, text, ok) { const m = $(id); m.className = 'msg ' + (ok ? 'ok' : 'err'); m.textContent = text; }

/* Upload one file with a progress bar; resolves to the /media/... address */
function uploadFile(file, bar) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', '/api/admin/upload?name=' + encodeURIComponent(file.name));
    x.setRequestHeader('Content-Type', 'application/octet-stream');
    bar.style.display = 'block'; bar.value = 0;
    x.upload.onprogress = e => { if (e.lengthComputable) bar.value = Math.round(e.loaded / e.total * 100); };
    x.onload = () => {
      bar.style.display = 'none';
      let d = {}; try { d = JSON.parse(x.responseText); } catch (e) {}
      x.status === 201 ? resolve(d.url) : reject(new Error(d.error || 'errGeneric'));
    };
    x.onerror = () => { bar.style.display = 'none'; reject(new Error('errNetwork')); };
    x.send(file);
  });
}
/* A chosen file wins over the pasted link */
async function fileOrUrl(fileId, urlId, barId) {
  const f = $(fileId).files[0];
  return f ? uploadFile(f, $(barId)) : $(urlId).value.trim();
}

/* ---------- sign-in gate ---------- */
function showGate(msg) {
  $('app').style.display = 'none'; $('logout').style.display = 'none';
  const g = $('gate'); g.style.display = 'block'; g.replaceChildren(
    el('h2', {}, 'የአስተዳዳሪ መግቢያ'),
    el('label', { for: 'aEmail' }, 'ኢሜይል'), el('input', { id: 'aEmail', type: 'email', autocomplete: 'username' }),
    el('label', { for: 'aPass' }, 'የይለፍ ቃል'), el('input', { id: 'aPass', type: 'password', autocomplete: 'current-password' }),
    el('button', { class: 'btn', id: 'aGo' }, 'ግባ'), el('p', { class: 'msg err', id: 'aMsg' }, msg || ''));
  $('aGo').onclick = async () => {
    const r = await api('/auth/login', 'POST', { email: $('aEmail').value.trim(), password: $('aPass').value });
    if (!r.ok) return say('aMsg', errText(r.data.error), false);
    boot();
  };
  $('aPass').onkeydown = e => { if (e.key === 'Enter') $('aGo').click(); };
}

async function boot() {
  const r = await api('/me');
  if (!r.ok) return showGate('');
  if (r.data.user.role !== 'admin') return showGate('ይህ መለያ አስተዳዳሪ አይደለም። በአስተዳዳሪ መለያ ይግቡ።');
  $('gate').style.display = 'none'; $('app').style.display = 'block'; $('logout').style.display = '';
  await refreshCourses();
}
$('logout').onclick = async () => { await api('/auth/logout', 'POST'); showGate(''); };

/* ---------- tabs ---------- */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('main section').forEach(s => s.classList.toggle('on', s.id === b.dataset.tab));
  if (b.dataset.tab === 'students') loadStudents();
});
['lSubject', 'bSubject', 'gSubject'].forEach(id => SUBJECTS.forEach(s => $(id).append(el('option', { value: s[0] }, s[1]))));

/* ---------- lectures ---------- */
let COURSES = {}, BOOKS = {};
async function refreshCourses() {
  const r = await api('/courses');
  COURSES = r.data.courses || {}; BOOKS = r.data.books || {};
  renderLectureList(); fillBookForm();
}
function renderLectureList() {
  const subj = $('lSubject').value, ul = $('lList');
  ul.replaceChildren();
  const list = COURSES[subj] || [];
  if (!list.length) ul.append(el('li', {}, el('span', {}, 'እስካሁን ምንም የለም።')));
  list.forEach(l => ul.append(el('li', {},
    el('span', {}, (l.number === 0 ? 'መግቢያ' : '#' + l.number) + (l.title ? ' – ' + l.title : '') + (l.video ? ' 🎬' : '') + (l.audio ? ' 🎧' : '')),
    el('span', { class: 'acts' },
      el('button', { class: 'small', onclick: () => editLecture(l) }, 'አርም'),
      el('button', { class: 'small del', onclick: () => delLecture(l) }, 'ሰርዝ')))));
}
function editLecture(l) {
  $('lNumber').value = l.number; $('lTitle').value = l.title || '';
  $('lVideoUrl').value = l.video || ''; $('lAudioUrl').value = l.audio || '';
  $('lVideoFile').value = ''; $('lAudioFile').value = '';
  say('lMsg', 'ከታች ያለውን መረጃ አርመው "አስቀምጥ" ይጫኑ።', true); window.scrollTo(0, 0);
}
async function delLecture(l) {
  if (!confirm('ይህን ትምህርት ይሰረዝ?')) return;
  const r = await api(`/admin/lectures/${$('lSubject').value}/${l.number}`, 'DELETE');
  if (r.ok) await refreshCourses(); else say('lMsg', errText(r.data.error), false);
}
$('lSubject').onchange = renderLectureList;
$('lSave').onclick = async () => {
  const btn = $('lSave'); btn.disabled = true; say('lMsg', '…', true);
  try {
    const videoUrl = await fileOrUrl('lVideoFile', 'lVideoUrl', 'lVideoProg');
    const audioUrl = await fileOrUrl('lAudioFile', 'lAudioUrl', 'lAudioProg');
    const r = await api('/admin/lectures', 'PUT', { subject: $('lSubject').value, number: Number($('lNumber').value),
      title: $('lTitle').value, videoUrl, audioUrl });
    if (!r.ok) throw new Error(r.data.error);
    say('lMsg', 'ተቀምጧል ✓', true);
    $('lVideoFile').value = ''; $('lAudioFile').value = '';
    await refreshCourses();
  } catch (e) { say('lMsg', errText(e.message), false); }
  btn.disabled = false;
};

/* ---------- books ---------- */
function fillBookForm() {
  const b = BOOKS[$('bSubject').value] || {};
  $('bPdfUrl').value = b.pdf || ''; $('bCoverUrl').value = b.cover || '';
  $('bPdfFile').value = ''; $('bCoverFile').value = '';
}
$('bSubject').onchange = fillBookForm;
$('bSave').onclick = async () => {
  const btn = $('bSave'); btn.disabled = true; say('bMsg', '…', true);
  try {
    const pdfUrl = await fileOrUrl('bPdfFile', 'bPdfUrl', 'bPdfProg');
    const coverUrl = await fileOrUrl('bCoverFile', 'bCoverUrl', 'bCoverProg');
    const r = await api('/admin/books', 'PUT', { subject: $('bSubject').value, pdfUrl, coverUrl });
    if (!r.ok) throw new Error(r.data.error);
    say('bMsg', 'ተቀምጧል ✓', true); await refreshCourses();
  } catch (e) { say('bMsg', errText(e.message), false); }
  btn.disabled = false;
};

/* ---------- grades ---------- */
async function showGrades() {
  const email = $('gEmail').value.trim(), ul = $('gList');
  ul.replaceChildren();
  if (!email) return;
  const r = await api('/admin/grades?email=' + encodeURIComponent(email));
  if (!r.ok) return say('gMsg', errText(r.data.error), false);
  if (!r.data.grades.length) ul.append(el('li', {}, el('span', {}, 'ለዚህ ተማሪ ምንም ውጤት የለም።')));
  r.data.grades.forEach(g => ul.append(el('li', {},
    el('span', {}, `${subjName(g.subject)} · ${g.kind} · ${g.score}/${g.max}`),
    el('button', { class: 'small del', onclick: async () => {
      if (!confirm('ይህ ውጤት ይሰረዝ?')) return;
      await api('/admin/grades/' + g.id, 'DELETE'); showGrades();
    } }, 'ሰርዝ'))));
}
$('gShow').onclick = showGrades;
$('gSave').onclick = async () => {
  const r = await api('/admin/grades', 'POST', { email: $('gEmail').value, subject: $('gSubject').value,
    kind: $('gKind').value, score: Number($('gScore').value), max: Number($('gMax').value) });
  if (!r.ok) return say('gMsg', 'አልተመዘገበም፦ ኢሜይሉ የተመዘገበ ተማሪ መሆኑንና ውጤቱ ከከፍተኛው እንደማይበልጥ ያረጋግጡ።', false);
  say('gMsg', 'ተመዝግቧል ✓', true); $('gScore').value = ''; showGrades();
};

/* ---------- students ---------- */
let sTimer;
async function loadStudents() {
  const r = await api('/admin/users?limit=100&q=' + encodeURIComponent($('sQuery').value.trim()));
  const ul = $('sList'); ul.replaceChildren();
  (r.data.users || []).forEach(u => ul.append(el('li', {},
    el('span', {}, `${u.name} · ${u.email} · ${u.country}${u.verified ? '' : ' · (ኢሜይል አልተረጋገጠም)'}${u.role === 'admin' ? ' · አስተዳዳሪ' : ''}`),
    el('button', { class: 'small', onclick: () => {
      $('gEmail').value = u.email; document.querySelector('[data-tab=grades]').click(); showGrades();
    } }, 'ውጤት'))));
}
$('sQuery').oninput = () => { clearTimeout(sTimer); sTimer = setTimeout(loadStudents, 300); };

boot();
