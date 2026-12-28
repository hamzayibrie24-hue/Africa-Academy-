/* Site configuration: edit dates and social links here */
const IMG='assets/img/';
const SUBJ_BG=['subject-aqeedah.webp','subject-fiqh.webp','subject-tafsir.webp','subject-hadith.webp','subject-seerah.webp','subject-arabic.webp','subject-tarbiyah.webp'];
const RIBBONS=['red.webp','gold.webp','teal.webp','green.webp','blue.webp','purple.webp','gold.webp'];
const FEM=['Fatima','Amina','فاطمة','أمينة','ፋጢማ','አሚና'];
/* ================= SITE CONFIG (edit here) ================= */
const SOCIAL = { youtube: '' };   // paste your YouTube channel link here to show the icon in the footer
// All dates are YYYY-MM-DD. The countdowns, the Registration page and the Academic Calendar boxes read from here.
const ACADEMIC = {
  registration:       { start:'2026-02-01', end:'2026-08-02' },
  studyPeriod:        { start:'2026-08-23', end:'2026-12-05' },
  interactiveExams:   { start:'2026-11-20', end:'2026-12-04' },
  supplementaryExams: { start:'2026-12-05', end:'2026-12-11' },
  nextStudyStart:     '2027-01-24',
  nextRegistration:   null          // e.g. { start:'2026-12-20', end:'2027-01-17' } once announced
};
const CONSENT_KEY='aa_cookie_consent', LANG_KEY='aa_lang';
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){ return null; } }
