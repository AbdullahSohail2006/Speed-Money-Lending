// ═══════════════════════════════════════════════════════
// All original form backend preserved + new interactions
// ═══════════════════════════════════════════════════════

// ── PAGE LOADER ──────────────────────────────────────
(function(){
  const loader = document.getElementById('pageLoader');
  const fill = document.getElementById('loaderFill');
  if(!loader || !fill) return;
  let pct = 0;
  const iv = setInterval(()=>{
    pct += Math.random() * 18 + 5;
    if(pct > 95) pct = 95;
    fill.style.width = pct + '%';
  }, 80);
  window.addEventListener('load', ()=>{
    clearInterval(iv);
    fill.style.width = '100%';
    setTimeout(()=>{ loader.classList.add('done'); }, 350);
  });
})();

// ── CUSTOM CURSOR ─────────────────────────────────────

// ── NAVBAR SCROLL ─────────────────────────────────────
const header = document.getElementById('mainHeader');
if(header){
  window.addEventListener('scroll', ()=>{
    header.classList.toggle('scrolled', window.scrollY > 60);
  }, {passive:true});
}

// ── HAMBURGER ─────────────────────────────────────────
const ham = document.getElementById('hamburger');
const mob = document.getElementById('mobileMenu');
if(ham && mob){
  ham.addEventListener('click', ()=>{
    const open = ham.classList.toggle('active');
    mob.classList.toggle('active');
    ham.setAttribute('aria-expanded', String(open));
  });
  mob.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', ()=>{
      ham.classList.remove('active');
      mob.classList.remove('active');
      ham.setAttribute('aria-expanded','false');
    });
  });
  document.addEventListener('click', e => {
    if(!header.contains(e.target)){
      ham.classList.remove('active');
      mob.classList.remove('active');
      ham.setAttribute('aria-expanded','false');
    }
  });
}

// ── SMOOTH SCROLL ─────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e){
    const id = this.getAttribute('href').slice(1);
    if(!id) return;
    const el = document.getElementById(id);
    if(el){
      e.preventDefault();
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior:'smooth' });
    }
  });
});

// ── PARALLAX HERO BG ──────────────────────────────────
const heroBg = document.getElementById('heroBgImg');
if(heroBg){
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(y < window.innerHeight * 1.5)
      heroBg.style.transform = `translateY(${y * 0.3}px)`;
  }, {passive:true});
}

// ── SCROLL REVEAL ─────────────────────────────────────
const revealObs = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if(!entry.isIntersecting) return;
    const siblings = entry.target.parentElement
      ? [...entry.target.parentElement.children].filter(c => c.classList.contains('reveal'))
      : [];
    const idx = siblings.indexOf(entry.target);
    setTimeout(()=>{ entry.target.classList.add('visible'); }, idx * 100);
    obs.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin:'0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ── COUNTER ANIMATION ─────────────────────────────────
function animateCounter(el, target, duration){
  let start = 0, startTime = null;
  function step(ts){
    if(!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if(progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  }
  requestAnimationFrame(step);
}
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.getAttribute('data-target'), 10);
    animateCounter(el, target, 2000);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num[data-target]').forEach(el => counterObs.observe(el));

// ── INVESTMENTS INFINITE CAROUSEL ──────────────────────
(function () {
  const track = document.getElementById('invTrack');
  const dotsWrap = document.getElementById('invDots');
  const prevBtn = document.getElementById('invPrev');
  const nextBtn = document.getElementById('invNext');
  if (!track) return;

  const GAP = 20;
  let TOTAL = 6; // original card count
  let currentIdx = 0;
  let auto = null;
  let isInitialized = false;

  // How many cards visible per breakpoint
  function visibleCount() {
    return window.innerWidth < 768 ? 1 : window.innerWidth < 1100 ? 2 : 3;
  }

  // Clone cards for infinite looping - only once
  function buildClones() {
    // Check if clones already exist
    if (track.querySelectorAll('.inv-clone').length > 0) return;

    const originals = [...track.querySelectorAll('.inv-card:not(.inv-clone)')];
    TOTAL = originals.length;

    // Append clones
    originals.forEach(c => {
      const cl = c.cloneNode(true);
      cl.classList.add('inv-clone');
      track.appendChild(cl);
    });

    // Prepend clones
    const prepend = originals.slice().reverse();
    prepend.forEach(c => {
      const cl = c.cloneNode(true);
      cl.classList.add('inv-clone');
      track.prepend(cl);
    });
  }

  function cardWidth() {
    const vp = track.parentElement.offsetWidth;
    const vis = visibleCount();
    return (vp - GAP * (vis - 1)) / vis;
  }

  function setCardWidths() {
    const w = cardWidth();
    track.querySelectorAll('.inv-card').forEach(c => { c.style.width = w + 'px'; });
  }

  function offsetForIndex(idx) {
    const w = cardWidth();
    const domPos = idx + TOTAL;
    return domPos * (w + GAP);
  }

  function moveTo(idx, animate = true) {
    if (!animate) track.classList.add('no-transition');
    track.style.transform = 'translateX(-' + offsetForIndex(idx) + 'px)';
    if (!animate) {
      track.offsetHeight; // reflow
      track.classList.remove('no-transition');
    }
    updateDots(idx);
  }

  // After transition ends, silently jump if we're in clone territory
  function handleTransitionEnd() {
    if (currentIdx >= TOTAL) {
      currentIdx = currentIdx - TOTAL;
      moveTo(currentIdx, false);
    } else if (currentIdx < 0) {
      currentIdx = currentIdx + TOTAL;
      moveTo(currentIdx, false);
    }
  }

  function goTo(idx) {
    currentIdx = idx;
    moveTo(currentIdx, true);
  }

  function next() { goTo(currentIdx + 1); }
  function prev() { goTo(currentIdx - 1); }

  function updateDots(idx) {
    if (!dotsWrap) return;
    const norm = ((idx % TOTAL) + TOTAL) % TOTAL;
    dotsWrap.querySelectorAll('.inv-dot').forEach((d, i) => d.classList.toggle('active', i === norm));
  }

  function resetAuto() {
    if (auto) clearInterval(auto);
    auto = setInterval(next, 3500);
  }

  function stopAuto() {
    if (auto) clearInterval(auto);
    auto = null;
  }

  // Initialize dots
  function initDots() {
    if (!dotsWrap || dotsWrap.children.length > 0) return;

    for (let i = 0; i < TOTAL; i++) {
      const d = document.createElement('button');
      d.className = 'inv-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
    }
  }

  // Handle tab visibility changes
  function handleVisibilityChange() {
    if (document.hidden) {
      // Tab is hidden, stop auto-play to save resources
      stopAuto();
    } else {
      // Tab is visible again, restart auto-play and refresh position
      resetAuto();
      // Force recalculation of widths and position
      setTimeout(() => {
        if (track && track.parentElement) {
          setCardWidths();
          moveTo(currentIdx, false);
        }
      }, 100);
    }
  }

  // Setup event listeners
  function setupEventListeners() {
    prevBtn?.addEventListener('click', () => { prev(); resetAuto(); });
    nextBtn?.addEventListener('click', () => { next(); resetAuto(); });
    track.addEventListener('transitionend', handleTransitionEnd);

    // Mouse enter/leave for auto-play
    const viewport = track.parentElement;
    viewport?.addEventListener('mouseenter', stopAuto);
    viewport?.addEventListener('mouseleave', resetAuto);

    // Visibility change for tab switching
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Touch / drag swipe
    let touchStartX = 0, isDrag = false, dragStartX = 0;

    track.addEventListener('mousedown', e => {
      isDrag = true;
      dragStartX = e.clientX;
      track.classList.add('no-transition');
    });

    window.addEventListener('mouseup', e => {
      if (!isDrag) return;
      isDrag = false;
      track.classList.remove('no-transition');
      const delta = dragStartX - e.clientX;
      if (Math.abs(delta) > 50) {
        delta > 0 ? next() : prev();
        resetAuto();
      } else {
        moveTo(currentIdx, false);
      }
    });

    track.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) {
        delta > 0 ? next() : prev();
        resetAuto();
      }
    });
  }

  // Debounced resize handler
  let resizeTimer;
  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (track && track.parentElement) {
        setCardWidths();
        moveTo(currentIdx, false);
      }
    }, 150);
  }

  // Initialize carousel
  function init() {
    if (isInitialized) return;

    buildClones();
    initDots();
    setCardWidths();
    setupEventListeners();
    moveTo(currentIdx, false);
    resetAuto();

    window.addEventListener('resize', handleResize);
    isInitialized = true;
  }

  // Start initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ── TESTIMONIALS CAROUSEL ─────────────────────────────
(function(){
  const carousel = document.getElementById('testiCarousel');
  const dotsWrap = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');
  if(!carousel) return;
  const slides = carousel.querySelectorAll('.testi-slide');
  let current = 0, auto;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Testimonial ${i+1}`);
    dot.addEventListener('click', ()=>{ goTo(i); resetAuto(); });
    dotsWrap?.appendChild(dot);
  });

  function updateDots(){
    dotsWrap?.querySelectorAll('.testi-dot').forEach((d,i) => d.classList.toggle('active', i===current));
  }
  function goTo(idx){
    current = (idx + slides.length) % slides.length;
    carousel.style.transform = `translateX(-${current * 100}%)`;
    updateDots();
  }
  function resetAuto(){
    clearInterval(auto);
    auto = setInterval(()=> goTo(current + 1), 5500);
  }
  prevBtn?.addEventListener('click', ()=>{ goTo(current - 1); resetAuto(); });
  nextBtn?.addEventListener('click', ()=>{ goTo(current + 1); resetAuto(); });
  carousel.closest('.testi-carousel-wrap')?.addEventListener('mouseenter', ()=> clearInterval(auto));
  carousel.closest('.testi-carousel-wrap')?.addEventListener('mouseleave', resetAuto);
  let touchStart = 0;
  carousel.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; }, {passive:true});
  carousel.addEventListener('touchend', e => {
    const delta = touchStart - e.changedTouches[0].clientX;
    if(Math.abs(delta) > 50){ goTo(delta > 0 ? current + 1 : current - 1); resetAuto(); }
  });
  resetAuto();
})();

// ── FAQ ACCORDION ─────────────────────────────────────
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', function(){
    const isOpen = this.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-q').forEach(b => {
      b.setAttribute('aria-expanded','false');
      b.nextElementSibling.style.maxHeight = null;
    });
    if(!isOpen){
      this.setAttribute('aria-expanded','true');
      this.nextElementSibling.style.maxHeight = this.nextElementSibling.scrollHeight + 'px';
    }
  });
});

// ── PHONE MASK ────────────────────────────────────────
const phoneInput = document.getElementById('phone');
if(phoneInput){
  phoneInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g,'').slice(0,10);
    if(v.length > 6) e.target.value = v.replace(/(\d{3})(\d{3})(\d{1,4})/,'($1) $2-$3');
    else if(v.length > 3) e.target.value = v.replace(/(\d{3})(\d{1,3})/,'($1) $2');
    else e.target.value = v;
  });
}

// ── FORM VALIDATION HELPERS ───────────────────────────
function validateField(input, errEl, rules={}){
  const val = input.value.trim();
  let msg = '';
  if(!val){ msg = 'This field is required.'; }
  else if(input.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){ msg = 'Please enter a valid email address.'; }
  else if(input.type==='tel' && val.replace(/\D/g,'').length < 10){ msg = 'Please enter a valid 10-digit phone number.'; }
  if(errEl) errEl.textContent = msg;
  input.classList.toggle('error', !!msg);
  if(msg) input.style.animation = 'shake .4s ease';
  setTimeout(()=>{ input.style.animation=''; }, 400);
  return !msg;
}

// ── HERO FORM (loanForm) ──────────────────────────────
document.getElementById('loanForm')?.addEventListener('submit', async function(e){
  e.preventDefault();
  const form = e.target;
  const fullNameEl = form.querySelector('#fullName');
  const emailEl = form.querySelector('#email');
  const phoneEl = form.querySelector('#phone');

  const v1 = validateField(fullNameEl, document.getElementById('err-fullName'));
  const v2 = validateField(emailEl, document.getElementById('err-email'));
  const v3 = validateField(phoneEl, document.getElementById('err-phone'));
  if(!v1 || !v2 || !v3) return;

  const formData = {
    fullName: fullNameEl.value.trim(),
    email: emailEl.value.trim(),
    phone: phoneEl.value.trim()
  };

  const btn = form.querySelector('#submitBtn');
  if(btn){ btn.disabled = true; btn.querySelector('.btn-txt').textContent = 'Sending…'; }

  try {
    const res = await fetch(
      'https://script.google.com/macros/s/AKfycbwxwpfICzD_DSA2coKdx1YoxYUR_sF84GZShxT66mycRJVr_5Unqtz34QnWzZcDU5i5/exec',
      { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(formData) }
    );
    const result = await res.json();
    if(result.status === 'success'){
      Swal.fire({
        html:`<div style="padding:28px;text-align:center">
          <div style="width:60px;height:60px;background:#2d7a3a;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="white" style="width:26px;height:26px"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
          </div>
          <h2 style="font-family:'Bebas Neue',sans-serif;font-size:2rem;letter-spacing:.05em;color:#1a1a1a;margin-bottom:10px">Thank You, ${formData.fullName}!</h2>
          <p style="font-family:'Figtree',sans-serif;font-size:.95rem;color:#6b6b6b;line-height:1.65">We've received your request.<br>Our team will be in touch very shortly.</p>
          <p style="margin-top:18px;font-family:'Playfair Display',serif;font-style:italic;font-size:1rem;color:#1a1a1a">— Speed Money Lending</p>
        </div>`,
        background:'#fff',width:460,allowOutsideClick:false,allowEscapeKey:false,
        confirmButtonText:'Close',confirmButtonColor:'#2d7a3a',
      }).then(()=>{ form.reset(); ['err-fullName','err-email','err-phone'].forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=''; }); });
    } else throw new Error(result.message || 'Something went wrong. Please try again.');
  } catch(err){
    Swal.fire({title:'Oops!',text:err.message,icon:'error',confirmButtonColor:'#2d7a3a'});
  } finally {
    if(btn){ btn.disabled=false; btn.querySelector('.btn-txt').textContent='Get Started'; }
  }
});

// ── INQUIRY FORM (inquiryForm) ────────────────────────
document.getElementById('inquiryForm')?.addEventListener('submit', async function(e){
  e.preventDefault();
  const form = e.target;
  const fullNameEl = form.querySelector('#inq-fullName');
  const emailEl = form.querySelector('#inq-email');
  const messageEl = form.querySelector('#inq-message');

  const formData = {
    fullName: fullNameEl?.value.trim() || '',
    email: emailEl?.value.trim() || '',
    message: messageEl?.value.trim() || ''
  };

  if(!formData.fullName || !formData.email || !formData.message){
    Swal.fire({title:'Missing Fields',text:'Please fill all required fields.',icon:'warning',confirmButtonColor:'#2d7a3a'});
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  if(btn){ btn.disabled=true; btn.querySelector('.btn-txt').textContent='Sending…'; }

  try {
    const res = await fetch(
      'https://script.google.com/macros/s/AKfycby5Un5JKLaeK33pgLefKV3hwGBEONpVc0yWDu42UVyFnBTqOm1-AXuLapEB2HVV5LSt4A/exec',
      { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(formData) }
    );
    const result = await res.json();
    if(result.status === 'success'){
      Swal.fire({
        html:`<div style="padding:28px;text-align:center">
          <div style="width:60px;height:60px;background:#2d7a3a;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="white" style="width:26px;height:26px"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
          </div>
          <h2 style="font-family:'Bebas Neue',sans-serif;font-size:2rem;letter-spacing:.05em;color:#1a1a1a;margin-bottom:10px">Thank You, ${formData.fullName}!</h2>
          <p style="font-family:'Figtree',sans-serif;font-size:.95rem;color:#6b6b6b;line-height:1.65">Your inquiry has been received.<br>We'll connect with you shortly.</p>
          <p style="margin-top:18px;font-family:'Playfair Display',serif;font-style:italic;font-size:1rem;color:#1a1a1a">— Speed Money Lending</p>
        </div>`,
        background:'#fff',width:460,allowOutsideClick:false,allowEscapeKey:false,
        confirmButtonText:'Close',confirmButtonColor:'#2d7a3a',
      }).then(()=> form.reset());
    } else throw new Error(result.message || 'Something went wrong. Please try again.');
  } catch(err){
    Swal.fire({title:'Oops!',text:err.message,icon:'error',confirmButtonColor:'#2d7a3a'});
  } finally {
    if(btn){ btn.disabled=false; btn.querySelector('.btn-txt').textContent='Submit Inquiry'; }
  }
});

// ── SHAKE ANIMATION ──────────────────────────────────
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}`;
document.head.appendChild(shakeStyle);