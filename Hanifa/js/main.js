/* Start-up */
/* ---------------- INIT ---------------- */
(function(){
  const Y=new Date().getFullYear();
  Object.values(T).forEach(t=>{ if(t.copyrightText) t.copyrightText=t.copyrightText.replace('2026',Y); });
  Object.values(DASH).forEach(x=>{ if(x.rights) x.rights=x.rights.replace('2026',Y); });
  const yt=document.querySelector('[data-social="youtube"]');
  if(yt && SOCIAL.youtube){ yt.href=SOCIAL.youtube; yt.target='_blank'; yt.rel='noopener'; yt.hidden=false; }
  const consent=store(CONSENT_KEY), saved=consent==='all' ? store(LANG_KEY) : null;
  if(saved && T[saved]) setLang(saved); else applyTranslations();
  document.getElementById('cookieBar').hidden = !!consent;
  if(consent==='all') loadAnalytics();
  initA11y();
})();
restartTestimonialTimer();
apiBoot();
