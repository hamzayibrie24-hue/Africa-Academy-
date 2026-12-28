/* Page sections: faculty, schedule, curriculum, language dropdown */
/* ---------------- NEW PAGES ---------------- */
function openFaculty(){ openDetail('facultyOverlay'); renderFaculty(); }
function openKnowledgeSeries(){ openDetail('knowledgeSeriesOverlay'); }
function openRegistration(){ openDetail('registrationOverlay'); }

/* ---------------- FACULTY RENDER (UPDATED) ---------------- */
function renderFaculty(){
  const list = document.getElementById('facultyList');
  if(!list) return;
  list.innerHTML = '';
  const faculty = T[currentLang].facultyData || [];
  faculty.forEach(t => {
    const card = document.createElement('div');
    card.className = 'teacher-card';
    card.innerHTML = `
      <img loading="lazy" decoding="async" class="teacher-avatar" src="${t.img}" alt="${t.name}">
      <div class="teacher-info">
        <span class="shaykh">${t.title}</span>
        <div class="name">${t.name}</div>
        <span class="uni">${t.uni}</span>
      </div>
      <button class="subject-tag ${t.tagColor}" onclick="openBio(${t.id})">${t.subject}</button>
    `;
    list.appendChild(card);
  });
}

/* ---------------- BIO MODAL (UPDATED) ---------------- */
function openBio(id){
  const faculty = T[currentLang].facultyData || [];
  const t = faculty.find(m => m.id === id);
  if(!t) return;
  document.getElementById('bioAvatar').src = t.img;
  document.getElementById('bioShaykh').textContent = t.title;
  document.getElementById('bioName').textContent = t.name;
  document.getElementById('bioTag').textContent = t.subject;
  document.getElementById('bioTag').className = `bio-tag ${t.tagColor}`;
  document.getElementById('bioText').textContent = t.bio;
  document.getElementById('bioOverlay').classList.add('open');
}
function closeBio(){
  document.getElementById('bioOverlay').classList.remove('open');
}
// Click outside bio to close
document.getElementById('bioOverlay').addEventListener('click', function(e) {
  if (e.target === this) closeBio();
});

/* ---------------- SCHEDULE ---------------- */
function renderScheduleTable() {
  const tbody = document.getElementById('scheduleTableBody');
  if (!tbody) return;
  const rows = T[currentLang].scheduleRows || [];
  tbody.innerHTML = '';
  rows.forEach(row => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${row.event}</td><td>${row.date}</td><td>${row.hijri}</td>`;
    tbody.appendChild(tr);
  });
}

function renderObjectives(){
  ['azObjList','vsObjList'].forEach(id=>{
    const list = document.getElementById(id);
    if(!list) return;
    list.innerHTML='';
    (T[currentLang].azObjectives||[]).forEach(txt=>{
      const li = document.createElement('li');
      li.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg><span>${txt}</span>`;
      list.appendChild(li);
    });
  });
}

/* ---------------- CURRICULUM TIMELINE ---------------- */
let openSemesters = {};
function toggleSemester(i){
  openSemesters[i] = !openSemesters[i];
  renderCurriculum();
}
function renderCurriculum(){
  const wrap = document.getElementById('curriculumTimeline');
  if(!wrap) return;
  const d = T[currentLang];
  wrap.innerHTML='';
  d.semesterNames.forEach((name,i)=>{
    const card = document.createElement('div');
    card.className='tl-card';
    card.innerHTML = `
      <div class="tl-num">${i+1}</div>
      <h4>${name}</h4>
      <p>${d.semesterDesc(d.semesterOrdinals[i])}</p>
      <div class="tl-subjects ${openSemesters[i]?'open':''}" id="tlSubjects${i}"></div>
    `;
    wrap.appendChild(card);

    const subjWrap = card.querySelector('.tl-subjects');
    d.subjects.forEach(s=>{
      const sc = document.createElement('div');
      sc.className='subj-detail-card';
      sc.innerHTML = `
        <div class="subj-detail-head">
          <img loading="lazy" decoding="async" src="${IMG}book.250y90gsf1f_4.svg" alt="">
          <span class="subj-lectures">${s.lectures} ${d.lectures}</span>
        </div>
        <h5>${s.name}</h5>
        <p>${s.desc}</p>`;
      subjWrap.appendChild(sc);
    });

    const moreBtn = document.createElement('button');
    moreBtn.className = 'tl-more' + (openSemesters[i]?' open':'');
    moreBtn.innerHTML = `<div class="chev-circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg></div><span>${openSemesters[i]?d.showLess:d.showMore}</span>`;
    moreBtn.onclick = ()=> toggleSemester(i);
    wrap.appendChild(moreBtn);

    if(i < d.semesterNames.length-1){
      const dots = document.createElement('div');
      dots.className='tl-dots';
      dots.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
      wrap.appendChild(dots);
    }
  });

  const completion = document.createElement('div');
  completion.className='completion-card';
  completion.innerHTML = `
    <div class="completion-icon"><img loading="lazy" decoding="async" src="${IMG}graduation.0shzp9n4hj1mt.svg" alt=""></div>
    <h4>${d.completionTitle}</h4>
    <p>${d.completionP}</p>
    <img loading="lazy" decoding="async" class="cert-img" src="${IMG}1796986922253.webp" alt="Africa Academy graduation certificate">
  `;
  wrap.appendChild(completion);
}

/* ---------------- LANGUAGE DROPDOWN ---------------- */
function closeAllLangDropdowns(){
  document.querySelectorAll('.lang-dropdown').forEach(dd=> dd.classList.remove('open'));
}
function toggleLangDropdown(id){
  const dd = document.getElementById(id);
  const wasOpen = dd.classList.contains('open');
  closeAllLangDropdowns();
  if(!wasOpen) dd.classList.add('open');
}
document.addEventListener('click', e=>{
  if(!e.target.closest('.lang-switch') && !e.target.closest('.lang-row')){
    closeAllLangDropdowns();
  }
});
