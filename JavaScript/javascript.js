'use strict';

  /* ─── THEME ─── */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  root.setAttribute('data-theme', savedTheme);
  themeBtn.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

  themeBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    themeBtn.textContent = next === 'dark' ? '🌙' : '☀️';
    localStorage.setItem('theme', next);
  });

  /* ─── MOBILE MENU ─── */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile nav on link click
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  /* ─── TYPING EFFECT ─── */
  const phrases = [
    'Desenvolvedor Full Stack',
    'Especialista em Front-End',
    'Criador de Interfaces Modernas',
    'Apaixonado por Clean Code',
  ];
  let phraseIdx = 0, charIdx = 0, deleting = false;
  const typingEl = document.getElementById('typingText');

  function typeLoop() {
    const current = phrases[phraseIdx];
    if (deleting) {
      charIdx--;
      typingEl.textContent = current.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(typeLoop, 500);
        return;
      }
      setTimeout(typeLoop, 45);
    } else {
      charIdx++;
      typingEl.textContent = current.slice(0, charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(typeLoop, 2200);
        return;
      }
      setTimeout(typeLoop, 80);
    }
  }
  typeLoop();

  /* ─── SCROLL REVEAL ─── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger children in the same parent
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, (entry.target.dataset.delay || 0));
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el, i) => {
    // Stagger sibling cards
    const siblings = Array.from(el.parentElement.children).filter(c => c.classList.contains('reveal'));
    const idx = siblings.indexOf(el);
    el.dataset.delay = idx * 80;
    revealObs.observe(el);
  });

  /* ─── SKILL BARS ANIMATION ─── */
  const skillObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(fill => {
          fill.style.width = fill.dataset.width + '%';
        });
        skillObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skill-category').forEach(cat => skillObs.observe(cat));

  /* ─── ACTIVE NAV LINK ─── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => navObs.observe(s));

  /* ─── BACK TO TOP ─── */
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ─── PROJECT FILTER ─── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? 'flex' : 'none';
      });
    });
  });

  /* ─── CONTACT FORM VALIDATION ─── */
  const submitBtn = document.getElementById('submitBtn');

  function validateField(id, errId, validator) {
    const input = document.getElementById(id);
    const err = document.getElementById(errId);
    const valid = validator(input.value.trim());
    input.classList.toggle('error', !valid);
    err.classList.toggle('show', !valid);
    return valid;
  }

  submitBtn.addEventListener('click', () => {
    const nameOk    = validateField('contactName',    'errName',    v => v.length >= 2);
    const emailOk   = validateField('contactEmail',   'errEmail',   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    const subjectOk = validateField('contactSubject', 'errSubject', v => v.length >= 3);
    const msgOk     = validateField('contactMessage', 'errMessage', v => v.length >= 10);

    if (nameOk && emailOk && subjectOk && msgOk) {
      // Simulate sending
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;
      setTimeout(() => {
        document.getElementById('formBody').style.display = 'none';
        document.getElementById('formSuccess').classList.add('show');
      }, 1200);
    }
  });

  // Clear error on input
  ['contactName','contactEmail','contactSubject','contactMessage'].forEach(id => {
    document.getElementById(id).addEventListener('input', function() {
      this.classList.remove('error');
    });
  });