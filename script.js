/* =============================================
   script.js — Dra. Ana Beatriz | Nutricionista
   ============================================= */

'use strict';

/* ── Footer year ─────────────────────────────── */
document.getElementById('year').textContent = new Date().getFullYear();

/* ── Header scroll (Glassmorphism) ───────────── */
(function initHeader() {
  const header = document.getElementById('header');
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 40);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ── Mobile nav toggle ───────────────────────── */
(function initNav() {
  const toggle = document.getElementById('navToggle');
  const list   = document.getElementById('navList');

  function closeMenu() {
    toggle.classList.remove('open');
    list.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    const isOpen = list.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on link click
  list.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !list.contains(e.target)) closeMenu();
  });
})();

/* ── Smooth scroll for all anchor links ──────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
      const y = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
})();

/* ── Scroll Reveal ───────────────────────────── */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
})();

/* ── Animated Counters ───────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat__num[data-count]');
  if (!counters.length) return;

  const easeOutQuad = (t) => t * (2 - t);
  const DURATION = 1800;

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const start  = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / DURATION, 1);
      el.textContent = Math.floor(easeOutQuad(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
})();

/* ── Testimonial Slider ──────────────────────── */
(function initSlider() {
  const track    = document.getElementById('sliderTrack');
  const prevBtn  = document.getElementById('sliderPrev');
  const nextBtn  = document.getElementById('sliderNext');
  const dotsWrap = document.getElementById('sliderDots');
  if (!track) return;

  const slides = track.querySelectorAll('.testimonial');
  const total  = slides.length;
  let current  = 0;
  let timer;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Depoimento ${i + 1}`);
    dot.setAttribute('aria-selected', String(i === 0));
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function updateDots() {
    dotsWrap.querySelectorAll('.slider__dot').forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    updateDots();
    restartTimer();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    timer = setInterval(next, 5000);
  }

  function restartTimer() {
    clearInterval(timer);
    startTimer();
  }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
  }, { passive: true });

  // Pause on focus / hover
  track.addEventListener('mouseenter', () => clearInterval(timer));
  track.addEventListener('mouseleave', startTimer);
  track.addEventListener('focusin', () => clearInterval(timer));
  track.addEventListener('focusout', startTimer);

  startTimer();
})();

/* ── FAQ Accordion ───────────────────────────── */
(function initAccordion() {
  const accordion = document.querySelector('.accordion');
  if (!accordion) return;

  accordion.addEventListener('click', (e) => {
    const btn = e.target.closest('.accordion__btn');
    if (!btn) return;

    const panel   = document.getElementById(btn.getAttribute('aria-controls'));
    const isOpen  = btn.getAttribute('aria-expanded') === 'true';

    // Close all others
    accordion.querySelectorAll('.accordion__btn').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      const p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.hidden = true;
    });

    // Toggle current
    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      // Smooth height reveal
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }
  });
})();

/* ── Contact form → WhatsApp ─────────────────── */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = form.querySelector('#name').value.trim();
    const phone   = form.querySelector('#phone').value.trim();
    const goal    = form.querySelector('#goal').value;
    const message = form.querySelector('#message').value.trim();

    if (!name || !phone || !goal) {
      showAlert(form, 'Por favor, preencha os campos obrigatórios.', 'error');
      return;
    }

    const text = encodeURIComponent(
      `Olá, Dra. Ana Beatriz! 👋\n\n` +
      `*Nome:* ${name}\n` +
      `*Telefone:* ${phone}\n` +
      `*Objetivo:* ${goal}\n` +
      (message ? `*Mensagem:* ${message}` : '')
    );

    window.open(`https://wa.me/5511999999999?text=${text}`, '_blank', 'noopener');
    form.reset();
    showAlert(form, 'Redirecionando para o WhatsApp… 🎉', 'success');
  });

  function showAlert(form, msg, type) {
    let alert = form.querySelector('.form-alert');
    if (!alert) {
      alert = document.createElement('p');
      alert.className = 'form-alert';
      Object.assign(alert.style, {
        marginTop: '.75rem',
        padding: '.65rem 1rem',
        borderRadius: '8px',
        fontSize: '.85rem',
        fontWeight: '600',
        textAlign: 'center',
      });
      form.appendChild(alert);
    }

    alert.textContent = msg;
    alert.style.background = type === 'success' ? '#E8F5E9' : '#FFEBEE';
    alert.style.color       = type === 'success' ? '#2E7D32' : '#C62828';

    clearTimeout(alert._timeout);
    alert._timeout = setTimeout(() => alert.remove(), 4500);
  }
})();

/* ── Lazy load images polyfill ───────────────── */
(function initLazyImages() {
  if ('loading' in HTMLImageElement.prototype) return; // native support

  const images = document.querySelectorAll('img[loading="lazy"]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) img.src = img.dataset.src;
        observer.unobserve(img);
      }
    });
  });

  images.forEach(img => observer.observe(img));
})();

/* ── Active nav link highlight on scroll ──────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();
