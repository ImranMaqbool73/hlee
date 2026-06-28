/**
 * HLE Engineering — script.js
 * Vanilla JavaScript — no frameworks, no libraries
 */
 
'use strict';
 
/* ============================================================
   UTILITIES
   ============================================================ */
 
/** Debounce: throttles rapid-fire calls (e.g. scroll/resize) */
function debounce(fn, delay = 60) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
 
/** Throttle: ensures fn fires at most once per `limit` ms */
function throttle(fn, limit = 40) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= limit) { last = now; fn(...args); }
  };
}
 
/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
(function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
 
  const update = throttle(() => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct.toFixed(2) + '%';
  });
 
  window.addEventListener('scroll', update, { passive: true });
})();
 
/* ============================================================
   STICKY NAVBAR — becomes solid on scroll
   ============================================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
 
  const onScroll = throttle(() => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
 
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run once on load
})();
 
/* ============================================================
   MOBILE HAMBURGER MENU
   ============================================================ */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;
 
  function closeMenu() {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
 
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
 
  // Close menu when a nav link is clicked
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
 
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) closeMenu();
  });
 
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();
 
/* ============================================================
   SMOOTH SCROLLING (for browsers that don't support CSS)
   ============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '70', 10);
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
 
/* ============================================================
   ACTIVE NAVIGATION LINK (highlights current section)
   ============================================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;
 
  const offset = 100;
 
  const update = throttle(() => {
    const scrollY = window.scrollY;
    let current = '';
 
    sections.forEach(section => {
      const sTop = section.offsetTop - offset;
      if (scrollY >= sTop) current = section.id;
    });
 
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', href === current);
    });
  });
 
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
 
/* ============================================================
   FAQ ACCORDION
   ============================================================ */
(function initFAQ() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;
 
  items.forEach(item => {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;
 
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
 
      // Close all open items
      items.forEach(i => {
        i.classList.remove('open');
        const a = i.querySelector('.faq-answer');
        const b = i.querySelector('.faq-question');
        if (a) a.classList.remove('open');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
 
      // Toggle current
      if (!isOpen) {
        item.classList.add('open');
        answer.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
 
/* ============================================================
   ANIMATED COUNTERS (stats section)
   ============================================================ */
(function initCounters() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (!statNumbers.length) return;
 
  function animateCounter(el) {
    const target  = parseInt(el.dataset.target, 10);
    const suffix  = el.dataset.suffix || '';
    const duration = 2000; // ms
    const steps   = 60;
    const step    = target / steps;
    let current   = 0;
    let frame     = 0;
 
    const timer = setInterval(() => {
      frame++;
      current = Math.min(Math.round(step * frame), target);
      el.textContent = current + suffix;
      if (current >= target) clearInterval(timer);
    }, duration / steps);
  }
 
  // Use IntersectionObserver to fire once when section enters view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
 
  statNumbers.forEach(el => observer.observe(el));
})();
 
/* ============================================================
   SCROLL REVEAL ANIMATIONS
   ============================================================ */
(function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal, .reveal-right');
  if (!reveals.length) return;
 
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
 
  reveals.forEach(el => observer.observe(el));
})();
 
/* ============================================================
   SCROLL-TO-TOP BUTTON
   ============================================================ */
(function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
 
  const toggleVisibility = throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
 
  window.addEventListener('scroll', toggleVisibility, { passive: true });
 
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
 
/* ============================================================
   CONTACT FORM VALIDATION
   ============================================================ */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;
 
  function getError(field) {
    const value = field.value.trim();
    const type  = field.type;
 
    if (field.required && !value) return 'This field is required.';
 
    if (type === 'email' && value) {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(value)) return 'Please enter a valid email address.';
    }
 
    if (field.tagName === 'SELECT' && field.required && !value) return 'Please select a service.';
 
    return '';
  }
 
  function validateField(field) {
    const errorEl = field.closest('.form-group')?.querySelector('.form-error');
    const message = getError(field);
    if (errorEl) errorEl.textContent = message;
    field.classList.toggle('error', !!message);
    return !message;
  }
 
  // Live validation on blur
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });
 
  form.addEventListener('submit', (e) => {
    e.preventDefault();
 
    const fields = form.querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;
    fields.forEach(field => { if (!validateField(field)) valid = false; });
 
    if (!valid) {
      // Focus first error
      const firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }
 
    // Simulate form submission
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
 
    setTimeout(() => {
      form.reset();
      form.querySelectorAll('.error').forEach(f => f.classList.remove('error'));
      form.querySelectorAll('.form-error').forEach(e => e.textContent = '');
      success.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
 
      // Hide success after 6s
      setTimeout(() => { success.hidden = true; }, 6000);
    }, 1200);
  });
})();
 
/* ============================================================
   RIPPLE EFFECT ON BUTTONS
   ============================================================ */
(function initRipple() {
  document.querySelectorAll('.ripple').forEach(el => {
    el.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
 
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;
        width:${size}px;height:${size}px;
        left:${x}px;top:${y}px;
        border-radius:50%;
        background:rgba(255,255,255,.3);
        transform:scale(0);
        animation:rippleAnim .6s linear;
        pointer-events:none;
        z-index:0;
      `;
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
 
  // Inject ripple keyframes once
  if (!document.getElementById('rippleStyle')) {
    const style = document.createElement('style');
    style.id = 'rippleStyle';
    style.textContent = `
      @keyframes rippleAnim {
        to { transform: scale(4); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
})();
 
/* ============================================================
   SERVICE CARD HOVER MICRO-INTERACTIONS
   ============================================================ */
(function initServiceCardHover() {
  document.querySelectorAll('.service-card').forEach(card => {
    const link = card.querySelector('.service-link');
    card.addEventListener('mouseenter', () => {
      if (link) link.style.gap = '.7rem';
    });
    card.addEventListener('mouseleave', () => {
      if (link) link.style.gap = '.4rem';
    });
  });
})();
 
/* ============================================================
   LAZY LOADING IMAGES
   ============================================================ */
(function initLazyLoading() {
  if ('loading' in HTMLImageElement.prototype) {
    // Browser supports native lazy loading
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      img.loading = 'lazy';
    });
  } else {
    // IntersectionObserver fallback
    const lazyImages = document.querySelectorAll('img[data-src]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
 
    lazyImages.forEach(img => imgObserver.observe(img));
  }
})();
 
/* ============================================================
   FOOTER COPYRIGHT YEAR
   ============================================================ */
(function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();
 
/* ============================================================
   HERO BADGE PULSE (subtle entrance animation)
   ============================================================ */
(function initHeroBadge() {
  const badge = document.querySelector('.hero-badge');
  if (!badge) return;
  // Already revealed via CSS animation; ensure it's visible
  badge.style.opacity = '1';
})();
 
/* ============================================================
   NAVBAR BACKGROUND ON HERO
   ============================================================ */
(function initNavbarTransparency() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
 
  // On hero, keep transparent until scrolled
  const update = throttle(() => {
    if (window.scrollY < 10) {
      navbar.style.background = 'transparent';
    } else {
      navbar.style.background = '';
    }
  });
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
 
/* ============================================================
   KEYBOARD FOCUS ACCESSIBILITY ENHANCEMENT
   ============================================================ */
(function initFocusVisible() {
  // Add class to body on keyboard navigation, remove on mouse use
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') document.body.classList.add('keyboard-nav');
  });
  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
 
  // Inject focus styles for keyboard nav
  const style = document.createElement('style');
  style.textContent = `
    .keyboard-nav *:focus {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
    *:focus:not(:focus-visible) { outline: none; }
    *:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
  `;
  document.head.appendChild(style);
})();