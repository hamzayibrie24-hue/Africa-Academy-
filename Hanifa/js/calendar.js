/* Dates, countdowns and academic calendar */
/* ---- date helpers ---- */
function parseISO(x){ const a=x.split('-').map(Number); return new Date(a[0],a[1]-1,a[2]); }
function today0(){ const n=new Date(); return new Date(n.getFullYear(),n.getMonth(),n.getDate()); }
function daysBetween(a,b){ return Math.round((b-a)/86400000); }
function loc(l,cal){ return ({en:'en-GB',ar:'ar',am:'am'}[l]||'en-GB')+'-u-ca-'+cal+'-nu-latn'; }
function fmtGreg(iso,l,short){ return new Intl.DateTimeFormat(loc(l,'gregory'),short?{day:'numeric',month:'long',year:'numeric'}:{day:'2-digit',month:'long',year:'numeric'}).format(parseISO(iso)); }
function fmtHijri(iso,l){
  const parts=new Intl.DateTimeFormat(loc(l,'islamic-umalqura'),{day:'numeric',month:'long',year:'numeric'}).formatToParts(parseISO(iso));
  const g=t=>(parts.find(x=>x.type===t)||{}).value||'';
  return g('day')+' '+g('month')+' '+g('year');
}
function numPair(iso,l){
  const dt=parseISO(iso), pad=n=>String(n).padStart(2,'0');
  const hp=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(dt);
  const h=t=>pad(+hp.find(x=>x.type===t).value);
  return pad(dt.getDate())+'/'+pad(dt.getMonth()+1)+'/'+dt.getFullYear()+' – '+hp.find(x=>x.type==='year').value+'/'+h('month')+'/'+h('day');
}
function daysText(n,l){ return l==='ar' ? n+' يوماً' : (l==='am' ? n+' ቀናት' : (n===1?'1 Day':n+' Days')); }
function pickRegistration(now){
  const list=[ACADEMIC.registration,ACADEMIC.nextRegistration].filter(Boolean);
  const upcoming=list.find(w=>parseISO(w.end)>=now);
  const w=upcoming||list[list.length-1];
  const starts=[ACADEMIC.studyPeriod.start,ACADEMIC.nextStudyStart].sort();
  return {start:w.start,end:w.end,sem:starts.find(x=>x>=w.end)||null};
}
function renderCalendar(){
  const l=currentLang, d=T[l], now=today0();
  document.querySelectorAll('[data-cal]').forEach(el=>{
    const path=el.dataset.cal.split('.');
    const iso=path.length>1 ? ACADEMIC[path[0]][path[1]] : ACADEMIC[path[0]];
    el.textContent = el.dataset.calNum ? numPair(iso,l) : fmtGreg(iso,l)+' ('+fmtHijri(iso,l)+')';
  });
  const reg=pickRegistration(now), s=parseISO(reg.start), e=parseISO(reg.end);
  const set=(id,txt)=>{ const el=document.getElementById(id); if(el) el.textContent=txt; };
  set('rcStartH',fmtHijri(reg.start,l)); set('rcStartG',fmtGreg(reg.start,l));
  set('rcEndH',fmtHijri(reg.end,l));     set('rcEndG',fmtGreg(reg.end,l));
  set('rcSemH',reg.sem?fmtHijri(reg.sem,l):d.tba); set('rcSemG',reg.sem?fmtGreg(reg.sem,l):'');
  const note=document.getElementById('regNote'); if(note){ note.hidden = !(now>e); note.textContent=d.regClosedNote; }
  if(now<s){ set('statRegLabel',d.statReg); set('statRegValue',daysText(daysBetween(now,s),l)); }
  else if(now<=e){ set('statRegLabel',d.regClosesIn); set('statRegValue',daysText(daysBetween(now,e),l)); }
  else { set('statRegLabel',d.regLabel); set('statRegValue',d.regClosedVal); }
  const nxt=[ACADEMIC.studyPeriod.start,ACADEMIC.nextStudyStart].filter(x=>parseISO(x)>=now).sort()[0];
  set('statNextValue', nxt ? fmtGreg(nxt,l,true) : d.tba);
}
