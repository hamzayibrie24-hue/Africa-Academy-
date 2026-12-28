/* Core: language switching, menu, login overlay, detail pages */
let currentLang = 'en';

function applyTranslations(){
  const d = T[currentLang];
  updateMeta();
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    const val = d[key];
    if(val !== undefined) {
      if(typeof val === 'string') {
        el.textContent = val;
      } else if(Array.isArray(val)) {
        // FIX: This handles array-based translations like scheduleTableHeaders
        const parent = el.parentElement;
        if(parent) {
          const children = Array.from(parent.children);
          const idx = children.indexOf(el);
          if(val[idx] !== undefined) {
            el.textContent = val[idx];
          }
        }
      }
    }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>{
    const key = el.getAttribute('data-i18n-placeholder');
    if(d[key] !== undefined) el.setAttribute('placeholder', d[key]);
  });
  const helpEl = document.querySelector('[data-i18n-html="loginHelp"]');
  if(helpEl){ helpEl.innerHTML = d.loginHelpPre + '<a href="javascript:void(0)" onclick="openLoginSupport(\'Login to my profile\')">' + d.loginHelpLink + '</a>'; }

  document.querySelectorAll('.lang-current-label').forEach(el=> el.textContent = currentLang==='ar'?'Ar':(currentLang==='am'?'Am':'En'));
  document.querySelectorAll('[data-lang-btn]').forEach(b=> b.classList.toggle('active', b.getAttribute('data-lang-btn')===currentLang));

  renderSubjects();
  renderTestimonial();
  renderFaqs();
  renderObjectives();
  renderCurriculum();
  renderScheduleTable();
  renderFaculty(); // Now pulls from the translated T object
  renderSupport();
  renderCalendar();
  suRefresh();
  applyPolicies();
  renderDash();
  if(document.getElementById('courseOverlay').classList.contains('open')) renderCourse(true);
}

function setLang(code){
  currentLang = code;
  const d = T[code];
  const root = document.getElementById('htmlRoot');
  root.setAttribute('dir', d.dir);
  root.setAttribute('lang', d.lang);
  applyTranslations();
  closeAllLangDropdowns();
  if(store(CONSENT_KEY)==='all') store(LANG_KEY,code);
}

/* ---------------- MENU ---------------- */
function toggleMenu(){
  document.getElementById('mobileMenu').classList.toggle('open');
  document.getElementById('menuBtn').classList.toggle('active');
}
function toggleAboutSubmenu(){
  document.getElementById('aboutToggleRow').classList.toggle('open');
  document.getElementById('aboutSubmenu').classList.toggle('open');
}
function toggleStudySubmenu(){
  document.getElementById('studyToggleRow').classList.toggle('open');
  document.getElementById('studySubmenu').classList.toggle('open');
}
function goToSchedule(){
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('menuBtn').classList.remove('active');
  const el = document.getElementById('steps');
  if(el) el.scrollIntoView({behavior:'smooth'});
}
function goHome() {
  closeAllDetails();
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('menuBtn').classList.remove('active');
  const hero = document.getElementById('hero');
  if (hero) {
    hero.scrollIntoView({ behavior: 'smooth' });
  }
}
/* ---------------- LOGIN ---------------- */
function openLogin(){ if(API.user){ openDash(); return; } document.getElementById('loginOverlay').classList.add('open'); document.getElementById('mobileMenu').classList.remove('open'); }
function closeLogin(){ document.getElementById('loginOverlay').classList.remove('open'); }

/* ---------------- DETAIL PAGES ---------------- */
function closeAllDetails(){
  document.querySelectorAll('.detail-overlay.open, .login-overlay.open').forEach(o=>o.classList.remove('open'));
}
function openDetail(id){
  closeAllDetails();
  const el = document.getElementById(id);
  el.classList.add('open');
  el.scrollTop = 0;
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('menuBtn').classList.remove('active');
  window.scrollTo(0,0);
}
function closeDetail(id){ document.getElementById(id).classList.remove('open'); }
function openPrivacy(){ openDetail('privacyOverlay'); }
function openCookies(){ openDetail('cookiesOverlay'); }
function openSitemap(){ openDetail('sitemapOverlay'); }
function openVision(){ openDetail('visionOverlay'); }
function openAboutAfrica(){ openDetail('aboutAfricaOverlay'); }
function openAcademyProfile(){ openDetail('academyProfileOverlay'); }
function openCurriculum(){ openDetail('curriculumOverlay'); }
function openSchedule(){ openDetail('scheduleOverlay'); renderScheduleTable(); }
