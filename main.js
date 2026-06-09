/**
 * main.js — Portfolio Interactions & UI Logic
 */

(function () {
  'use strict';

  /* ===== CURSOR ===== */
  const glow   = document.getElementById('cursorGlow');
  const dot    = document.getElementById('cursorDot');
  let   glowX  = 0, glowY = 0, dotX = 0, dotY = 0;

  window.addEventListener('mousemove', e => {
    dotX  = e.clientX;
    dotY  = e.clientY;
    glowX = e.clientX;
    glowY = e.clientY;
    if (dot)  { dot.style.left = dotX + 'px';  dot.style.top = dotY + 'px'; }
    if (glow) { glow.style.left = glowX + 'px'; glow.style.top = glowY + 'px'; }
  });

  // Hover states
  const hoverTargets = document.querySelectorAll('a, button, .tech-tag, .project-card, .skill-category');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => dot && dot.classList.add('hovering'));
    el.addEventListener('mouseleave', () => dot && dot.classList.remove('hovering'));
  });

  /* ===== NAVBAR SCROLL ===== */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveNav();
  }, { passive: true });

  /* ===== ACTIVE NAV LINKS ===== */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
        navLinks.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[data-section="${sec.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }

  /* ===== SMOOTH SCROLL ===== */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ===== HAMBURGER MOBILE MENU ===== */
  const hamburger  = document.getElementById('hamburger');
  const navLinksEl = document.getElementById('navLinks');
  const navOverlay = document.getElementById('navOverlay');
  const navClose   = document.getElementById('navClose');

  function openMenu() {
    navLinksEl.classList.add('open');
    navOverlay.classList.add('active');
    hamburger.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    navLinksEl.classList.remove('open');
    navOverlay.classList.remove('active');
    hamburger.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger && hamburger.addEventListener('click', openMenu);
  navClose  && navClose.addEventListener('click', closeMenu);
  navOverlay && navOverlay.addEventListener('click', closeMenu);

  // Close on nav link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ===== TYPEWRITER ===== */
  const roles = [
    'Desarrollador Full Stack',
    'Arquitecto Frontend',
    'Backend Engineer',
    'UI/UX Enthusiast',
    'Problem Solver',
  ];
  const roleEl = document.getElementById('roleText');
  let  rIdx = 0, cIdx = 0, deleting = false, wait = 0;

  function typewriter() {
    if (!roleEl) return;
    const current = roles[rIdx];
    if (!deleting) {
      roleEl.textContent = current.slice(0, ++cIdx);
      if (cIdx === current.length) { deleting = true; wait = 60; }
    } else {
      if (wait-- > 0) { setTimeout(typewriter, 30); return; }
      roleEl.textContent = current.slice(0, --cIdx);
      if (cIdx === 0) { deleting = false; rIdx = (rIdx + 1) % roles.length; }
    }
    setTimeout(typewriter, deleting ? 40 : 85);
  }
  setTimeout(typewriter, 1200);

  /* ===== INTERSECTION OBSERVER — REVEAL ===== */
  const reveals = document.querySelectorAll('.glass-card, .section-tag, .section-title, .about-text, .hero-badge, .tech-tags, .contact-subtitle');
  reveals.forEach(el => el.classList.add('reveal'));

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  reveals.forEach(el => revealObs.observe(el));

  /* ===== SKILL BARS ===== */
  const skillFills = document.querySelectorAll('.skill-fill');
  const skillObs   = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('animated'), 200);
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  skillFills.forEach(el => skillObs.observe(el));

  /* ===== PARTICLES ===== */
  const particleContainer = document.getElementById('particles');
  const PARTICLE_COUNT    = 18;
  function spawnParticles() {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');
      const size = Math.random() * 3 + 1;
      Object.assign(p.style, {
        width:    size + 'px',
        height:   size + 'px',
        left:     Math.random() * 100 + '%',
        '--dur':  (Math.random() * 12 + 8) + 's',
        '--delay':(Math.random() * -20)    + 's',
        '--op':   (Math.random() * 0.18 + 0.04).toFixed(2),
      });
      particleContainer.appendChild(p);
    }
  }
  spawnParticles();

  /* ===== CONTACT FORM ===== */
  const form        = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn   = document.getElementById('submitBtn');

  form && form.addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const msg   = document.getElementById('message').value.trim();

    if (!name || !email || !msg) {
      // Shake the empty fields
      [document.getElementById('name'), document.getElementById('email'), document.getElementById('message')].forEach(f => {
        if (!f.value.trim()) { f.style.borderColor = 'rgba(200,200,220,0.5)'; shake(f); }
      });
      return;
    }

    const origText = submitBtn.innerHTML;
    submitBtn.disabled  = true;
    submitBtn.innerHTML = '<span>Enviando...</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>';

    setTimeout(() => {
      submitBtn.disabled  = false;
      submitBtn.innerHTML = origText;
      if (formSuccess) { formSuccess.classList.add('visible'); form.reset(); }
      setTimeout(() => formSuccess && formSuccess.classList.remove('visible'), 5000);
    }, 1800);
  });

  function shake(el) {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shakeField 0.4s ease';
    el.addEventListener('animationend', () => {
      el.style.animation = '';
      el.style.borderColor = '';
    }, { once: true });
  }

  /* Add shake keyframes dynamically */
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shakeField {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-8px)}
      40%{transform:translateX(8px)}
      60%{transform:translateX(-5px)}
      80%{transform:translateX(5px)}
    }
    .spin { animation: spinAnim 1s linear infinite; }
    @keyframes spinAnim { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(shakeStyle);

  /* ===== SPIDER EMBLEM INTERACT ===== */
  const emblem = document.getElementById('spiderEmblem');
  if (emblem) {
    emblem.addEventListener('mousemove', e => {
      const rect   = emblem.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top  + rect.height / 2;
      const rx     = ((e.clientX - cx) / rect.width)  * 20;
      const ry     = ((e.clientY - cy) / rect.height) * -20;
      emblem.style.transform = `perspective(600px) rotateY(${rx}deg) rotateX(${ry}deg)`;
    });
    emblem.addEventListener('mouseleave', () => {
      emblem.style.transform = '';
      emblem.style.transition = 'transform 0.6s ease';
      setTimeout(() => emblem.style.transition = '', 600);
    });
  }

  /* ===== PROJECT CARD TILT ===== */
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r    = card.getBoundingClientRect();
      const xRel = (e.clientX - r.left) / r.width  - 0.5;
      const yRel = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform    = `translateY(-4px) rotateX(${-yRel*8}deg) rotateY(${xRel*8}deg)`;
      card.style.perspective  = '800px';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ===== TECH TAGS RIPPLE ===== */
  document.querySelectorAll('.tech-tag').forEach(tag => {
    tag.addEventListener('click', e => {
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;width:1px;height:1px;border-radius:50%;
        background:rgba(255,255,255,0.3);transform:translate(-50%,-50%);
        animation:tagRipple 0.6s ease-out forwards;pointer-events:none;
      `;
      const r = tag.getBoundingClientRect();
      ripple.style.left = (e.clientX - r.left) + 'px';
      ripple.style.top  = (e.clientY - r.top)  + 'px';
      tag.style.position = 'relative';
      tag.style.overflow = 'hidden';
      tag.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
  const tagRippleStyle = document.createElement('style');
  tagRippleStyle.textContent = `@keyframes tagRipple { to { width:200px;height:200px;opacity:0; } }`;
  document.head.appendChild(tagRippleStyle);

  /* ===== SECTION NUMBER COUNTER ===== */
  const statNums = document.querySelectorAll('.stat-num');
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el  = entry.target;
        const end = parseInt(el.textContent);
        if (isNaN(end)) return;
        let  cur  = 0, steps = 40;
        const inc = end / steps;
        const timer = setInterval(() => {
          cur = Math.min(cur + inc, end);
          el.textContent = Math.round(cur) + '+';
          if (cur >= end) clearInterval(timer);
        }, 30);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => counterObs.observe(el));

  /* ===== WEB THREAD EFFECT ON NAV LINKS ===== */
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', e => {
      const r   = link.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      // The canvas spider.js will pick this up via mouse event
    });
  });

  /* ===== INITIAL ANIMATIONS ===== */
  window.dispatchEvent(new Event('scroll'));

})();
