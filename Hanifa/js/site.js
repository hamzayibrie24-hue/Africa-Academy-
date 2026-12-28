/* Meta tags, cookie consent, accessibility */
/* ---- meta tags follow the language ---- */
function updateMeta(){
  const d=T[currentLang]; document.title=d.metaTitle;
  [['meta[name="description"]',d.metaDesc],['meta[property="og:title"]',d.metaTitle],['meta[property="og:description"]',d.metaDesc]].forEach(x=>{ const el=document.querySelector(x[0]); if(el) el.setAttribute('content',x[1]); });
}

/* ---- cookie consent ---- */
function setConsent(v){
  store(CONSENT_KEY,v);
  document.getElementById('cookieBar').hidden=true;
  if(v==='all'){ store(LANG_KEY,currentLang); loadAnalytics(); } else { store(LANG_KEY,null); }
}
function resetCookieConsent(){ store(CONSENT_KEY,null); store(LANG_KEY,null); document.getElementById('cookieBar').hidden=false; }
function loadAnalytics(){ /* Add your analytics script here. It runs only after the visitor chose "Accept all". */ }

/* ---- accessibility, body-scroll lock, Back button, Esc ---- */
let histPushed=false, skipPop=false; const lastFocus={};
function overlaysOpen(){ return !!document.querySelector('.detail-overlay.open, .login-overlay.open'); }
function initA11y(){
  const all=document.querySelectorAll('.detail-overlay, .login-overlay');
  all.forEach(o=>{
    o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.setAttribute('tabindex','-1');
    const h=o.querySelector('h1, h2'); o.setAttribute('aria-label', h ? h.textContent.trim() : 'Africa Academy');
  });
  const obs=new MutationObserver(()=>{
    const open=overlaysOpen();
    document.body.classList.toggle('no-scroll',open);
    all.forEach(o=>{
      const isOpen=o.classList.contains('open');
      if(isOpen && !(o.id in lastFocus)){ lastFocus[o.id]=document.activeElement; const c=o.querySelector('.close-x'); (c||o).focus({preventScroll:true}); }
      if(!isOpen && (o.id in lastFocus)){ const f=lastFocus[o.id]; delete lastFocus[o.id]; if(!open && f && f.focus) try{ f.focus({preventScroll:true}); }catch(e){} }
    });
    try{
      if(open && !histPushed){ history.pushState({aa:1},''); histPushed=true; }
      else if(!open && histPushed){ histPushed=false; skipPop=true; history.back(); }
    }catch(e){}
  });
  all.forEach(o=>obs.observe(o,{attributes:true,attributeFilter:['class']}));
  window.addEventListener('popstate',()=>{ if(skipPop){ skipPop=false; return; } if(histPushed){ histPushed=false; closeAllDetails(); } });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      const bio=document.getElementById('bioOverlay');
      if(bio && bio.classList.contains('open')) closeBio(); else if(overlaysOpen()) closeAllDetails();
    }
    if((e.key==='Enter'||e.key===' ') && e.target.matches && e.target.matches('[role="button"]:not(button)')){ e.preventDefault(); e.target.click(); }
  });
}
