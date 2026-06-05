/* =========================================================
   QBA — Premium Interactive Behaviors
   ========================================================= */

(function(){
'use strict';

/* ---------- Reveal on scroll ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
revealEls.forEach(el=>io.observe(el));

/* ---------- Animated stat counters ---------- */
const counters = document.querySelectorAll('[data-count]');
const counterIO = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.count,10);
    const duration = 1400;
    const start = performance.now();
    const step = (now)=>{
      const t = Math.min((now - start)/duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.floor(eased * target);
      if(t < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
    counterIO.unobserve(el);
  });
},{threshold:.5});
counters.forEach(c=>counterIO.observe(c));

/* ---------- Nav scroll background ---------- */
const nav = document.getElementById('nav');
const onScroll = ()=>{
  if(window.scrollY > 8) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, {passive:true});
onScroll();

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
if(navToggle){
  navToggle.addEventListener('click', ()=>{
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
  });
  // Close on link click
  navLinks.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
    });
  });
}

/* ---------- Feature card glow follows cursor ---------- */
document.querySelectorAll('.feature-card').forEach(card=>{
  card.addEventListener('mousemove', (e)=>{
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------- Calculator ---------- */
const revenueInput = document.getElementById('revenue');
const revenueRange = document.getElementById('revenueRange');
const hoursInput = document.getElementById('hours');
const hoursRange = document.getElementById('hoursRange');
const annualSavingsEl = document.getElementById('annualSavings');
const monthlySavingsEl = document.getElementById('monthlySavings');
const hoursFreedEl = document.getElementById('hoursFreed');

const fmt = n => '$' + Math.round(n).toLocaleString();

function calc(){
  const revenue = Math.max(1000, parseFloat(revenueInput.value) || 0);
  const hours = Math.max(1, parseFloat(hoursInput.value) || 1);
  // Time freed = 70% reduction, savings = labor cost recovered + efficiency gain
  const hoursFreed = Math.round(hours * 0.7);
  const hourlyValue = revenue / (hours * 160) * 12; // approx value per hour
  const laborSavings = hoursFreed * hourlyValue * 12;
  const efficiencyGain = revenue * 12 * 0.05; // 5% efficiency
  const annual = laborSavings + efficiencyGain;
  const monthly = annual / 12;
  annualSavingsEl.textContent = fmt(annual);
  monthlySavingsEl.textContent = fmt(monthly);
  hoursFreedEl.textContent = hoursFreed + ' hrs';
}

function syncPair(input, range, otherInput, otherRange){
  input.addEventListener('input', ()=>{
    range.value = Math.min(range.max, Math.max(range.min, input.value));
    calc();
  });
  range.addEventListener('input', ()=>{
    otherInput.value = range.value;
    calc();
  });
}
if(revenueInput){
  syncPair(revenueInput, revenueRange, hoursInput, hoursRange);
  syncPair(hoursInput, hoursRange, revenueInput, revenueRange);
  calc();
}

/* ---------- Testimonial carousel ---------- */
const testimonials = [
  {
    eyebrow: 'Tech Startup · SaaS',
    headline: '"Cut our monthly close from 60 hours to under 4."',
    quote: 'Manual bookkeeping was eating our team\'s nights and weekends. QBA\'s AI categorization and auto-reconciliation let us reclaim the time — and our sanity.',
    stats: [{v:'93%',l:'Time saved'},{v:'$72K',l:'Annual savings'},{v:'3 wks',l:'To full rollout'}],
    initials:'JM', name:'Jordan M.', role:'CFO, Tech Startup Inc.'
  },
  {
    eyebrow: 'E-commerce · DTC',
    headline: '"We finally trust our numbers — in real time."',
    quote: 'Inventory, COGS, multi-currency — QBA handled complexity our old bookkeeper couldn\'t. Our tax season went from 6 weeks of dread to a single afternoon.',
    stats: [{v:'6x',l:'Faster reporting'},{v:'$124K',l:'Tax savings'},{v:'0',l:'Compliance issues'}],
    initials:'SR', name:'Sasha R.', role:'Founder, Northwind Goods'
  },
  {
    eyebrow: 'Agency · 40-person team',
    headline: '"The ROI was visible in the first month."',
    quote: 'Project profitability, billing automation, and clean books the moment we needed a loan — QBA pays for itself many times over. Wish we\'d done it sooner.',
    stats: [{v:'4.2x',l:'ROI in 90 days'},{v:'32 hrs',l:'Saved monthly'},{v:'100%',l:'Audit-ready'}],
    initials:'DL', name:'Diego L.', role:'COO, Halcyon Studio'
  },
  {
    eyebrow: 'Manufacturing · B2B',
    headline: '"Their team is a real extension of ours."',
    quote: 'QuickBooks is the easy part — the strategic guidance on cash flow, forecasting, and ops is what made the difference. The dedicated account manager feels like a CFO on call.',
    stats: [{v:'28%',l:'Margin lift'},{v:'$310K',l:'Cash unlocked'},{v:'15 min',l:'Support response'}],
    initials:'AT', name:'Aisha T.', role:'CFO, Vertex Manufacturing'
  }
];

const tCard = document.getElementById('testimonialCard');
const tPrev = document.getElementById('tPrev');
const tNext = document.getElementById('tNext');
const tDots = document.getElementById('tDots');
let tIndex = 0;

function renderTestimonial(i){
  const t = testimonials[i];
  tCard.classList.add('switching');
  setTimeout(()=>{
    document.getElementById('tEyebrow').textContent = t.eyebrow;
    document.getElementById('tHeadline').textContent = t.headline;
    document.getElementById('tQuote').textContent = t.quote;
    const statsEl = document.getElementById('tStats');
    statsEl.innerHTML = t.stats.map(s=>`<div class="t-stat"><div class="t-stat-value">${s.v}</div><div class="t-stat-label">${s.l}</div></div>`).join('');
    const authorEl = document.getElementById('tAuthor');
    authorEl.innerHTML = `<div class="t-avatar">${t.initials}</div><div><div class="t-name">${t.name}</div><div class="t-role">${t.role}</div></div>`;
    tCard.classList.remove('switching');
  }, 200);
  // Update dots
  tDots.querySelectorAll('.t-dot').forEach((d,di)=>{
    d.classList.toggle('active', di===i);
  });
}

if(tCard){
  // Build dots
  testimonials.forEach((_,i)=>{
    const d = document.createElement('div');
    d.className = 't-dot' + (i===0?' active':'');
    d.addEventListener('click',()=>{ tIndex = i; renderTestimonial(tIndex); });
    tDots.appendChild(d);
  });
  tPrev.addEventListener('click',()=>{ tIndex = (tIndex-1+testimonials.length)%testimonials.length; renderTestimonial(tIndex); });
  tNext.addEventListener('click',()=>{ tIndex = (tIndex+1)%testimonials.length; renderTestimonial(tIndex); });
  // Auto-rotate
  let auto = setInterval(()=>{ tIndex = (tIndex+1)%testimonials.length; renderTestimonial(tIndex); }, 7000);
  // Pause on hover
  tCard.parentElement.addEventListener('mouseenter', ()=>clearInterval(auto));
  tCard.parentElement.addEventListener('mouseleave', ()=>{
    auto = setInterval(()=>{ tIndex = (tIndex+1)%testimonials.length; renderTestimonial(tIndex); }, 7000);
  });
}

/* ---------- Pricing billing toggle ---------- */
const btOpts = document.querySelectorAll('.bt-opt');
const priceNums = document.querySelectorAll('.price-num');
btOpts.forEach(opt=>{
  opt.addEventListener('click',()=>{
    btOpts.forEach(o=>o.classList.remove('active'));
    opt.classList.add('active');
    const billing = opt.dataset.billing;
    priceNums.forEach(p=>{
      const target = parseInt(p.dataset[billing], 10);
      // animate number
      const start = parseInt(p.textContent,10);
      const dur = 400;
      const t0 = performance.now();
      const step = (now)=>{
        const t = Math.min((now - t0)/dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        p.textContent = Math.round(start + (target - start) * eased);
        if(t < 1) requestAnimationFrame(step);
        else p.textContent = target;
      };
      requestAnimationFrame(step);
    });
  });
});

/* ---------- Smooth anchor scroll with offset ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href');
    if(id === '#' || id.length < 2) return;
    const target = document.querySelector(id);
    if(!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({top, behavior:'smooth'});
  });
});

/* ---------- Subtle parallax for hero orbs ---------- */
const orbs = document.querySelectorAll('.orb');
if(orbs.length && window.matchMedia('(min-width:960px)').matches){
  window.addEventListener('mousemove', (e)=>{
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;
    orbs.forEach((o,i)=>{
      const factor = (i+1) * 0.5;
      o.style.transform = `translate(${x*factor}px, ${y*factor}px)`;
    });
  }, {passive:true});
}

/* ---------- Console tag ---------- */
console.log('%cQBA — Built with care','background:linear-gradient(135deg,#00d084,#6366f1);color:#0a0e1a;padding:8px 16px;border-radius:8px;font-weight:600;font-size:13px');

})();
