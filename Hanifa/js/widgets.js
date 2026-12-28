/* Widgets: subject carousel, testimonials, FAQ */
/* ---------------- SUBJECT CAROUSEL (with swipe) ---------------- */
let subIndex = 0;
const track = document.getElementById('subjectTrack');
const viewport = document.getElementById('subjectViewport');
const dotsWrap = document.getElementById('subjectDots');

function renderSubjects(){
  const subjects = T[currentLang].subjects;
  track.innerHTML='';
  dotsWrap.innerHTML='';
  subjects.forEach((s,i)=>{
    const card = document.createElement('div');
    card.className='subject-card';
    card.tabIndex=0; card.setAttribute('role','button');
    const hasBg = currentLang==='en' && SUBJ_BG[i];
    if(hasBg) card.classList.add('has-bg');
    card.innerHTML = `
      <img loading="lazy" decoding="async" class="ribbon" src="${IMG}${RIBBONS[i%RIBBONS.length]}" alt="">
      ${hasBg?`<img loading="lazy" decoding="async" class="subj-bg" src="${IMG}${SUBJ_BG[i]}" alt="${s.name}" draggable="false">`:''}
      <h3>${s.name}</h3>
      <div class="desc">${s.desc}</div>
      <div class="tap-hint">${T[currentLang].tapHint}</div>`;
    card.addEventListener('click', ()=>{ if(!wasDrag) card.classList.toggle('expanded'); });
    track.appendChild(card);

    const dot = document.createElement('span');
    if(i===subIndex) dot.classList.add('active');
    dotsWrap.appendChild(dot);
  });
  if(subIndex > subjects.length-1) subIndex = subjects.length-1;
  updateCarousel(false);
}

function updateCarousel(animate){
  track.classList.toggle('animate', animate!==false);
  track.style.transform = `translateX(-${subIndex*100}%)`;
  [...dotsWrap.children].forEach((d,i)=>d.classList.toggle('active', i===subIndex));
  document.getElementById('prevBtn').disabled = subIndex===0;
  document.getElementById('nextBtn').disabled = subIndex===T[currentLang].subjects.length-1;
}
function slide(dir){
  const max = T[currentLang].subjects.length-1;
  subIndex = Math.max(0, Math.min(max, subIndex+dir));
  updateCarousel(true);
}

/* swipe / drag support */
let dragStartX = 0, dragDeltaX = 0, isDragging = false, wasDrag = false, startTransform = 0;
function pointerDown(e){
  isDragging = true; wasDrag = false;
  dragStartX = (e.touches ? e.touches[0].clientX : e.clientX);
  dragDeltaX = 0;
  track.classList.remove('animate');
  viewport.classList.add('dragging');
  startTransform = -subIndex*viewport.clientWidth;
}
function pointerMove(e){
  if(!isDragging) return;
  const x = (e.touches ? e.touches[0].clientX : e.clientX);
  dragDeltaX = x - dragStartX;
  if(Math.abs(dragDeltaX) > 8) wasDrag = true;
  track.style.transform = `translateX(${startTransform + dragDeltaX}px)`;
}
function pointerUp(){
  if(!isDragging) return;
  isDragging = false;
  viewport.classList.remove('dragging');
  const threshold = viewport.clientWidth * 0.18;
  if(dragDeltaX < -threshold) slide(1);
  else if(dragDeltaX > threshold) slide(-1);
  else updateCarousel(true);
  setTimeout(()=>{ wasDrag = false; }, 50);
}
viewport.addEventListener('mousedown', pointerDown);
window.addEventListener('mousemove', pointerMove);
window.addEventListener('mouseup', pointerUp);
viewport.addEventListener('touchstart', pointerDown, {passive:true});
viewport.addEventListener('touchmove', pointerMove, {passive:true});
viewport.addEventListener('touchend', pointerUp);

/* ---------------- TESTIMONIALS ---------------- */
let tIndex = 0;
let tTimer = null;
const tWrap = document.getElementById('testimonialWrap');
const tDots = document.getElementById('testimonialDots');

function renderTestimonial(){
  const testimonials = T[currentLang].testimonials;
  if(tIndex > testimonials.length-1) tIndex = 0;
  tDots.innerHTML='';
  testimonials.forEach((t,i)=>{
    const d = document.createElement('span');
    if(i===tIndex) d.classList.add('active');
    tDots.appendChild(d);
  });
  const t = testimonials[tIndex];
  tWrap.innerHTML = `
    <div class="flag-circle"><img loading="lazy" decoding="async" src="${t.flag}" alt="${t.loc} flag"></div>
    <div class="quote-card">
      <div class="quote-mark">&ldquo;</div>
      <div class="quote-text">${t.text}</div>
      <div class="quote-person">
        <div class="quote-avatar"><img loading="lazy" decoding="async" src="${IMG}${FEM.includes(t.name)?'girl.36b5gkymeutxm.svg':'man.2ls4ay88wzw1z.svg'}" alt=""></div>
        <div><div class="quote-name">${t.name}</div><div class="quote-loc">${t.loc}</div></div>
      </div>
    </div>`;
  [...tDots.children].forEach((d,i)=>d.classList.toggle('active', i===tIndex));
}
function restartTestimonialTimer(){
  if(tTimer) clearInterval(tTimer);
  tTimer = setInterval(()=>{ tIndex=(tIndex+1)%T[currentLang].testimonials.length; renderTestimonial(); }, 6000);
}
tDots.addEventListener('click', e=>{
  const idx=[...tDots.children].indexOf(e.target);
  if(idx>-1){ tIndex=idx; renderTestimonial(); restartTestimonialTimer(); }
});

/* ---------------- FAQ ---------------- */
const faqList = document.getElementById('faqList');
function renderFaqs(){
  faqList.innerHTML='';
  T[currentLang].faqs.forEach(f=>{
    const item = document.createElement('div');
    item.className='faq-item';
    item.innerHTML = `
      <div class="faq-q">
        <div class="q-left">
          <img loading="lazy" decoding="async" class="q-icon" src="${IMG}faq.23l9vu5i86924.svg" alt="">
          <span>${f.q}</span>
        </div>
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
      </div>
      <div class="faq-a"><div class="faq-a-inner">${f.a}</div></div>`;
    const q = item.querySelector('.faq-q');
    q.tabIndex=0; q.setAttribute('role','button'); q.setAttribute('aria-expanded','false');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', ()=>{
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o=>{ o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight=null; });
      if(!wasOpen){ item.classList.add('open'); a.style.maxHeight = a.scrollHeight+'px'; }
      q.setAttribute('aria-expanded', String(!wasOpen));
    });
    faqList.appendChild(item);
  });
}
