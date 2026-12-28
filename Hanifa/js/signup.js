/* 5-step registration (language, gender, personal info, qualifications, account) */
const COUNTRY_CODES = "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PS PT PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TM TN TO TR TT TZ UA UG US UY UZ VA VC VE VN WS YE ZA ZM ZW".split(' ');
const STUDY_LANGS = [['ar','العربية'],['am','አማርኛ'],['om','Afaan Oromoo'],['en','English']];
const DIAL = Object.fromEntries("AD376 AE971 AF93 AG1268 AL355 AM374 AO244 AR54 AT43 AU61 AZ994 BA387 BB1246 BD880 BE32 BF226 BG359 BH973 BI257 BJ229 BN673 BO591 BR55 BS1242 BT975 BW267 BY375 BZ501 CA1 CD243 CF236 CG242 CH41 CI225 CL56 CM237 CN86 CO57 CR506 CU53 CV238 CY357 CZ420 DE49 DJ253 DK45 DM1767 DO1809 DZ213 EC593 EE372 EG20 ER291 ES34 ET251 FI358 FJ679 FR33 GA241 GB44 GD1473 GE995 GH233 GM220 GN224 GQ240 GR30 GT502 GW245 GY592 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IN91 IQ964 IR98 IS354 IT39 JM1876 JO962 JP81 KE254 KG996 KH855 KM269 KN1869 KP850 KR82 KW965 KZ7 LA856 LB961 LC1758 LI423 LK94 LR231 LS266 LT370 LU352 LV371 LY218 MA212 MC377 MD373 ME382 MG261 MK389 ML223 MM95 MN976 MR222 MT356 MU230 MV960 MW265 MX52 MY60 MZ258 NA264 NE227 NG234 NI505 NL31 NO47 NP977 NZ64 OM968 PA507 PE51 PG675 PH63 PK92 PL48 PS970 PT351 PY595 QA974 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 SI386 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SY963 SZ268 TD235 TG228 TH66 TJ992 TM993 TN216 TO676 TR90 TT1868 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1784 VE58 VN84 WS685 YE967 ZA27 ZM260 ZW263".split(' ').map(x=>[x.slice(0,2),x.slice(2)]));
const NATIVE_LANGS = ['am','ar','en','om','ti','so','aa','sw','ha','fr','other'];
const MARITAL = ['single','married','divorced','widowed'];
const EDU_LEVELS = ['primary','secondary','diploma','bachelor','master','doctorate','other'];
const SU_STEPS = 5;
let SU = { step:1, d:{} };

function suDefaults(){
  return {studyLanguage:'',gender:'',firstName:'',middleName:'',lastName:'',nationality:'',country:'',city:'',nativeLanguage:'',
    birthDate:'',maritalStatus:'',eduLevel:'',specialty:'',jobTitle:'',graduationYear:'',dialIso:'',phone:'',smsConsent:false,
    email:'',email2:'',password:'',password2:'',terms:false};
}
const suEl = k => document.getElementById('su_'+k);
const suMsg = t => { const m=document.getElementById('signupMsg'); m.className='reset-msg err'; m.textContent=t||''; };

/* read what is currently typed in the visible step into SU.d */
function suCollect(){
  Object.keys(SU.d).forEach(k=>{
    const el=suEl(k); if(!el) return;
    SU.d[k] = el.type==='checkbox' ? el.checked : (el.type==='password'||k==='phone'||k==='city'||k==='firstName'||k==='middleName'||k==='lastName'||k==='specialty'||k==='jobTitle'||k==='email'||k==='email2' ? el.value.trim() : el.value);
  });
  // never trim passwords
  ['password','password2'].forEach(k=>{ const el=suEl(k); if(el) SU.d[k]=el.value; });
}

function suCountryList(){
  let names; try{ names=new Intl.DisplayNames([currentLang],{type:'region'}); }catch(e){ names=null; }
  return COUNTRY_CODES.map(c=>[c,names?names.of(c):c]).sort((a,b)=>a[1].localeCompare(b[1],currentLang));
}
function suLangName(code){
  if(code==='other') return T[currentLang].wOther;
  try{ const n=new Intl.DisplayNames([currentLang],{type:'language'}).of(code); if(n) return n; }catch(e){}
  return code;
}

const suInp=(k,type,ph,extra)=>`<input type="${type}" id="su_${k}" value="${esc(SU.d[k])}" placeholder="${esc(ph||'')}" ${extra||''}>`;
const suSel=(k,ph,opts)=>`<select id="su_${k}"><option value="">${esc(ph)}</option>${opts.map(o=>`<option value="${esc(o[0])}"${SU.d[k]===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
const suField=(k,label,inner,wrapExtra)=>`<div class="field-label"><label for="su_${k}">${esc(label)}</label></div><div class="input-wrap ${wrapExtra||''}">${inner}</div>`;
const SU_ICON={
  user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>',
  at:'<span class="at">@</span>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
};
const suIc=(n)=>SU_ICON[n]+'<div class="sep"></div>';

function suPersonCard(kind){
  const f=kind==='f';
  const svg=f?'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10c-14 0-22 10-22 24 0 8 3 14 6 18-9 6-20 14-24 26h80c-4-12-15-20-24-26 3-4 6-10 6-18 0-14-8-24-22-24z" fill="currentColor"/><ellipse cx="50" cy="38" rx="12" ry="14" fill="#fff"/></svg>'
    :'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8c-12 0-20 8-20 20v8c0 14 8 24 20 24s20-10 20-24v-8c0-12-8-20-20-20z" fill="currentColor"/><path d="M14 92c2-16 16-26 36-26s34 10 36 26z" fill="currentColor"/><path d="M36 36h28v6c0 8-6 14-14 14s-14-6-14-14z" fill="#fff"/></svg>';
  const d=T[currentLang], on=SU.d.gender===kind;
  return `<button type="button" class="su-card su-gender${on?' on':''}" aria-pressed="${on}" onclick="suPick('gender','${kind}')">${svg}<span>${esc(f?d.gFemale:d.gMale)}</span></button>`;
}

function suStepHtml(){
  const d=T[currentLang], n=SU.step;
  if(n===1){
    return `<h2>${esc(d.wS1T)}</h2><p class="su-intro">${esc(d.wS1P)}</p>
    <div class="su-grid">${STUDY_LANGS.map(([c,name])=>{ const on=SU.d.studyLanguage===c;
      return `<button type="button" class="su-card su-lang${on?' on':''}" aria-pressed="${on}" onclick="suPick('studyLanguage','${c}')">
        <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#logoIcon"/></svg><small>AFRICA ACADEMY · ${c.toUpperCase()}</small><b>${esc(name)}</b></button>`; }).join('')}</div>`;
  }
  if(n===2){
    return `<h2>${esc(d.wS2T)}</h2><p class="su-intro">${esc(d.wS2P)}</p><div class="su-grid">${suPersonCard('f')}${suPersonCard('m')}</div>`;
  }
  if(n===3){
    const cl=suCountryList().map(x=>[x[0],x[1]]);
    return `<h2>${esc(d.wS3T)}</h2><p class="su-intro">${esc(d.wS3P)}</p>
    ${suField('firstName',d.wFirst,suIc('user')+suInp('firstName','text',d.wFirst,'autocomplete="given-name" maxlength="50"'))}
    ${suField('middleName',d.wMiddle,suIc('user')+suInp('middleName','text',d.wMiddle,'autocomplete="additional-name" maxlength="50"'))}
    ${suField('lastName',d.wLast,suIc('user')+suInp('lastName','text',d.wLast,'autocomplete="family-name" maxlength="50"'))}
    ${suField('nationality',d.wNat,suSel('nationality',d.wNat,cl))}
    ${suField('country',d.wCountry,suSel('country',d.wCountry,cl))}
    ${suField('city',d.wCity,suInp('city','text',d.wCity,'autocomplete="address-level2" maxlength="80"'))}
    ${suField('nativeLanguage',d.wNative,suSel('nativeLanguage',d.wNative,NATIVE_LANGS.map(c=>[c,suLangName(c)])))}
    ${suField('birthDate',d.wBirth,suInp('birthDate','date','', 'max="'+new Date().toISOString().slice(0,10)+'" min="1900-01-01" autocomplete="bday"'))}
    ${suField('maritalStatus',d.wMarital,suSel('maritalStatus',d.wMarital,MARITAL.map(c=>[c,d.mrt[c]])))}`;
  }
  if(n===4){
    if(!SU.d.dialIso) SU.d.dialIso = DIAL[SU.d.country]?SU.d.country:(DIAL[SU.d.nationality]?SU.d.nationality:'ET');
    const y=new Date().getFullYear(), years=[]; for(let i=y+6;i>=1960;i--) years.push([String(i),String(i)]);
    const dials=suCountryList().map(x=>[x[0],'+'+DIAL[x[0]]+'  '+x[0]]);
    return `<h2>${esc(d.wS4T)}</h2><p class="su-intro">${esc(d.wS4P)}</p>
    ${suField('eduLevel',d.wEdu,suSel('eduLevel',d.wEdu,EDU_LEVELS.map(c=>[c,d.edl[c]])))}
    ${suField('specialty',d.wSpec,suInp('specialty','text',d.wSpecPh,'maxlength="100"'))}
    ${suField('jobTitle',d.wJob,suInp('jobTitle','text',d.wJobPh,'maxlength="100"'))}
    ${suField('graduationYear',d.wGrad,suSel('graduationYear',d.wGrad,years))}
    <p class="su-intro" style="margin-top:10px">${esc(d.wPhoneP)}</p>
    <div class="field-label"><label for="su_phone">${esc(d.wPhone)}</label></div>
    <div class="input-wrap su-phone" dir="ltr">
      <select id="su_dialIso" aria-label="${esc(d.wDial)}">${dials.map(o=>`<option value="${o[0]}"${SU.d.dialIso===o[0]?' selected':''}>${esc(o[1])}</option>`).join('')}</select>
      <input type="tel" id="su_phone" inputmode="tel" autocomplete="tel-national" value="${esc(SU.d.phone)}" placeholder="911 234 567" maxlength="20">
    </div>
    <label class="s-terms"><input type="checkbox" id="su_smsConsent"${SU.d.smsConsent?' checked':''}><span>${esc(d.wSms)}</span></label>`;
  }
  const eye=k=>`<button type="button" class="su-eye" aria-label="${esc(d.wShow)}" onclick="suToggle('${k}')">${SU_ICON.eye}</button>`;
  return `<h2>${esc(d.wS5T)}</h2><p class="su-intro">${esc(d.wS5P)}</p>
    ${suField('email',d.emailLabel,suIc('at')+suInp('email','email','','autocomplete="email" dir="ltr"'))}
    ${suField('email2',d.wEmail2,suIc('at')+suInp('email2','email','','autocomplete="off" dir="ltr"'))}
    ${suField('password',d.passwordLabel,suIc('lock')+suInp('password','password','','autocomplete="new-password"')+eye('password'))}
    ${suField('password2',d.fPass2,suIc('lock')+suInp('password2','password','','autocomplete="new-password"')+eye('password2'))}
    <label class="s-terms"><input type="checkbox" id="su_terms"${SU.d.terms?' checked':''}><span>${esc(d.termsPre)}<a href="javascript:void(0)" onclick="openPrivacy()">${esc(d.termsLink)}</a>${esc(d.termsPost||'')}</span></label>`;
}

function renderSignup(){
  if(!document.getElementById('suBody')) return;
  if(!SU.d || !('studyLanguage' in SU.d)) SU={step:1,d:suDefaults()};
  const d=T[currentLang];
  document.getElementById('suSteps').innerHTML=Array.from({length:SU_STEPS},(_,i)=>{
    const n=i+1, cls=n<SU.step?'done':n===SU.step?'now':'';
    return `<li class="su-dot ${cls}" ${n===SU.step?'aria-current="step"':''}>${n<SU.step?'✓':''}</li>`; }).join('');
  document.getElementById('suBody').innerHTML=suStepHtml();
  const last=SU.step===SU_STEPS;
  document.getElementById('suNav').innerHTML=
    (SU.step>1?`<button type="button" class="su-btn su-prev" onclick="suPrev()">${esc(d.wPrev)}</button>`:'<span></span>')+
    `<button type="button" class="su-btn su-next" onclick="${last?'submitSignup()':'suNext()'}">${esc(last?d.signupBtn:d.wNext)}</button>`;
  const m=document.getElementById('signupMsg'); m.textContent='';
}
/* used when the page language changes: keep what the person already typed */
function suRefresh(){ const b=document.getElementById('suBody'); if(b && b.firstChild) suCollect(); renderSignup(); }
function suPick(k,v){ SU.d[k]=v; renderSignup(); document.getElementById('signupMsg').textContent=''; }
function suToggle(k){ const el=suEl(k); if(el) el.type = el.type==='password'?'text':'password'; }
function suGo(n){ suCollect(); SU.step=n; renderSignup(); document.getElementById('signupOverlay').scrollTop=0; window.scrollTo(0,0); }
function suPrev(){ if(SU.step>1) suGo(SU.step-1); }
function suNext(){
  suCollect();
  const e=suValidate(SU.step);
  if(e){ suMsg(T[currentLang][e]); return; }
  suGo(SU.step+1);
}

function suPhoneFull(){
  const raw=(SU.d.phone||'').replace(/[\s().-]/g,'');
  if(raw.startsWith('+')) return '+'+raw.replace(/\D/g,'');
  const digits=raw.replace(/\D/g,'').replace(/^0+/,'');
  return '+'+(DIAL[SU.d.dialIso]||'')+digits;
}
const SU_NAME=/^[^\d<>@#$%^*_=+\\|{}[\]]{2,50}$/u;
function suValidate(step){
  const d=SU.d;
  if(step===1 && !d.studyLanguage) return 'eLang';
  if(step===2 && !d.gender) return 'eGender';
  if(step===3){
    if(!SU_NAME.test(d.firstName)) return 'eFirst';
    if(d.middleName && !SU_NAME.test(d.middleName)) return 'eFirst';
    if(!SU_NAME.test(d.lastName)) return 'eLast';
    if(!d.nationality) return 'eNationality';
    if(!d.country) return 'eCountry';
    if(d.city.length<2) return 'eCity';
    if(!d.nativeLanguage) return 'eNative';
    const t=Date.parse(d.birthDate); const age=(Date.now()-t)/31557600000;
    if(!d.birthDate||isNaN(t)||age<5||age>120) return 'eBirth';
    if(!d.maritalStatus) return 'eMarital';
  }
  if(step===4){
    if(!d.eduLevel) return 'eEdu';
    if(!/^\+[1-9]\d{6,14}$/.test(suPhoneFull())) return 'ePhone';
  }
  if(step===5){
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'eEmail';
    if(d.email.toLowerCase()!==d.email2.toLowerCase()) return 'eEmail2';
    if(!/^[\x21-\x7E]{8,}$/.test(d.password)) return 'ePass';
    if(d.password!==d.password2) return 'ePass2';
    if(!d.terms) return 'eTerms';
  }
  return '';
}

function openSignup(){
  closeAllDetails();
  SU={step:1,d:suDefaults()};
  document.getElementById('signupDone').style.display='none';
  document.getElementById('signupForm').style.display='';
  renderSignup();
  const o=document.getElementById('signupOverlay'); o.classList.add('open'); o.scrollTop=0;
}
function closeSignup(){ document.getElementById('signupOverlay').classList.remove('open'); }
function backFromSignup(){ closeSignup(); openLogin(); }

const SU_STEP_OF_ERROR={eLang:1,eGender:2,eFirst:3,eLast:3,eNationality:3,eCountry:3,eCity:3,eNative:3,eBirth:3,eMarital:3,eEdu:4,eGrad:4,ePhone:4,eEmail:5,eEmail2:5,ePass:5,ePass2:5,eTerms:5};
async function submitSignup(){
  suCollect();
  const e=suValidate(5);
  if(e) return suMsg(T[currentLang][e]);
  const d=SU.d;
  // re-check the earlier steps so nothing invalid is sent
  for(let s=1;s<=4;s++){ const er=suValidate(s); if(er){ suGo(s); return suMsg(T[currentLang][er]); } }
  const btn=document.querySelector('#suNav .su-next'); if(btn) btn.disabled=true;
  const r=await apiFetch('/auth/signup',{method:'POST',body:{
    firstName:d.firstName,middleName:d.middleName,lastName:d.lastName,email:d.email,password:d.password,
    gender:d.gender,studyLanguage:d.studyLanguage,nationality:d.nationality,country:d.country,city:d.city,
    nativeLanguage:d.nativeLanguage,birthDate:d.birthDate,maritalStatus:d.maritalStatus,eduLevel:d.eduLevel,
    specialty:d.specialty,jobTitle:d.jobTitle,graduationYear:d.graduationYear?Number(d.graduationYear):null,
    phone:suPhoneFull(),smsConsent:!!d.smsConsent,terms:true,lang:currentLang}});
  if(btn) btn.disabled=false;
  if(!r.ok){
    const code=r.data.error, st=SU_STEP_OF_ERROR[code];
    if(st && st!==SU.step) suGo(st);
    return suMsg(T[currentLang][code]||T[currentLang].errGeneric);
  }
  document.getElementById('sDoneEmail').textContent=d.email;
  SU.d=suDefaults();      // do not keep the password in memory
  document.getElementById('signupForm').style.display='none';
  document.getElementById('signupDone').style.display='';
  document.getElementById('signupOverlay').scrollTop=0;
}
