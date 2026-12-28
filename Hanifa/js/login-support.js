/* Login support and password reset */
/* ---------------- LOGIN SUPPORT ---------------- */
const SUPPORT_ARTICLES = [["Login issues after registration or forgetting the password", "To reset your password, click on 'I forgot my password!' You will be redirec...", "Oct 13, 2024", "Home -> Registration"], ["How to Access Your Personal Profile on Africa Academy?", "To access your personal profile on Africa Academy, please follow these steps: -...", "Oct 13, 2024", "Home -> Accessing personal profile"], ["I Can't Access My Personal Profile (Account) on Africa Academy", "There are several potential reasons for this issue, often related to the pass...", "Oct 13, 2024", "Home -> Accessing personal profile"], ["Can I change my registered information in the academy's program later after registration?", "If someone has entered incorrect information during registration, they must ...", "Oct 13, 2024", "Home -> Personal Profile"], ["Forgot Username or Password, How Can They Be Retrieved?", "To reset your password, click on 'I forgot my password!' You will be redirec...", "Oct 13, 2024", "Home -> Accessing personal profile"], ["I am trying to register, but it is not accepting my email address and shows a red frame around the email field. What should I do?", "Please ensure that you are entering your email address correctly, considering...", "Oct 14, 2024", "Home -> Registration"], ["What are the communication channels between the participant and the academy program?", "The academy provides several forums within each participant's profile and on ...", "Oct 14, 2024", "Home -> Privacy and communication with the academy"], ["How do I register and become a participant in the program?", "Registration for the Academy Program opens during specific time periods, whic...", "Oct 14, 2024", "Home -> Registration"], ["I am trying to register, but it is not accepting the password I chose.", "The password must be composed of English letters and must be at least 6 chara...", "Oct 13, 2024", "Home -> Registration"], ["How to Take Exams and What is the Question Format?", "Participants can find the exam link in their profile and within the page of e...", "Oct 13, 2024", "Home -> Exams"]];
const SUPPORT_POPULAR = ["How to Take Exams and What is the Question Format?", "How do I register and become a participant in the program?", "How to Access Your Personal Profile on Africa Academy?", "What are the final exams for the courses?", "Downloading the Certificate of Completion", "What is the passing grade for the course?", "What is the duration of study in the academy program? And what is the duration of study in each academic level?", "Supplementary exams", "What is the teaching method in the Africa Academy program?", "What is generally required in the exams?"];
let supportQuery = '';
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function renderSupport(){
  const wrap = document.getElementById('supportResults');
  if(!wrap) return;
  const d = T[currentLang];
  const words = supportQuery.toLowerCase().split(/\s+/).filter(w=>w.length>2);
  const list = words.length ? SUPPORT_ARTICLES.filter(a=>{ const hay=(a[0]+' '+a[1]+' '+a[3]).toLowerCase(); return words.some(w=>hay.includes(w)); }) : SUPPORT_ARTICLES;
  wrap.innerHTML = list.length ? list.map(a=>`
    <article class="support-card">
      <svg class="sc-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h8l5 5v15H6z"/></svg>
      <div class="sc-body">
        <h3>${esc(a[0])}</h3>
        <p>${esc(a[1])}</p>
        <div class="sc-meta">${d.updatedLabel||'Updated:'} ${esc(a[2])}</div>
        <div class="sc-crumb">${esc(a[3])}</div>
      </div>
    </article>`).join('') : `<p class="support-none">${d.noResults||'No articles found.'}</p>`;
  const pl = document.getElementById('popularList');
  if(pl){
    pl.innerHTML = SUPPORT_POPULAR.map(t=>`<li><a href="javascript:void(0)" data-q="${esc(t)}">${esc(t)}</a></li>`).join('');
    pl.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{ document.getElementById('supportQuery').value=a.dataset.q; runSupportSearch(); }));
  }
}
function runSupportSearch(){
  supportQuery = document.getElementById('supportQuery').value.trim();
  renderSupport();
  const o = document.getElementById('supportOverlay'); if(o) o.scrollTop = 0;
}
function openLoginSupport(q){
  openDetail('supportOverlay');
  document.getElementById('supportQuery').value = q || '';
  supportQuery = q || '';
  renderSupport();
  renderDash();
}
function showResetForm(){
  document.getElementById('resetSent').style.display='none';
  document.getElementById('resetForm').style.display='';
}
function openReset(){
  closeAllDetails();
  showResetForm();
  document.getElementById('resetMsg').textContent='';
  document.getElementById('resetEmail').value='';
  document.getElementById('resetOverlay').classList.add('open');
  document.getElementById('resetOverlay').scrollTop=0;
}
function closeReset(){ document.getElementById('resetOverlay').classList.remove('open'); }
function backToSignIn(){ closeReset(); openLogin(); }
function resetDifferentEmail(){
  showResetForm();
  document.getElementById('resetEmail').value='';
  document.getElementById('resetMsg').textContent='';
  document.getElementById('resetOverlay').scrollTop=0;
}
async function submitReset(){
  const v=document.getElementById('resetEmail').value.trim();
  const msg=document.getElementById('resetMsg');
  const ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  if(!ok){ msg.className='reset-msg err'; msg.textContent=T[currentLang].resetInvalid; return; }
  msg.textContent='';
  const r=await apiFetch('/auth/forgot',{method:'POST',body:{email:v,lang:currentLang}});
  if(!r.ok){ msg.className='reset-msg err'; msg.textContent=apiMsg(r.data.error); return; }
  document.getElementById('sentEmail').textContent=v;
  document.getElementById('resetForm').style.display='none';
  document.getElementById('resetSent').style.display='';
  document.getElementById('resetOverlay').scrollTop=0;
}
function exploreFromLogin(){
  closeLogin();
  const el = document.getElementById('program');
  if(el) el.scrollIntoView({behavior:'smooth'});
}
