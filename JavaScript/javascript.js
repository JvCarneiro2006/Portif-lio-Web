'use strict';

  /* ─── THEME ─── */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeBtn.textContent = theme === 'dark' ? '🌙' : '☀️';
    themeMeta.content = theme === 'dark' ? '#050a14' : '#f0f4ff';
  }
  // O tema salvo já foi aplicado no <head>; aqui só sincroniza o botão
  applyTheme(root.getAttribute('data-theme'));

  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* armazenamento bloqueado */ }
  });

  /* ─── MOBILE MENU ─── */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  function setMenu(open) {
    hamburger.classList.toggle('open', open);
    mobileNav.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    hamburger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }

  hamburger.addEventListener('click', () => setMenu(!hamburger.classList.contains('open')));

  // Fecha ao clicar em um link ou apertar Esc
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      setMenu(false);
      hamburger.focus();
    }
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
      filterBtns.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? 'flex' : 'none';
      });
    });
  });

  /* ─── CONTACT FORM ─── */
  // O envio usa o FormSubmit (formsubmit.co), que repassa a mensagem por e-mail.
  const CONTACT_EMAIL = 'jvcarneiro2006@outlook.com';
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const submitLabel = document.getElementById('submitLabel');
  const formFail = document.getElementById('formFail');
  const formSuccess = document.getElementById('formSuccess');

  const fields = [
    { id: 'contactName',    err: 'errName',    valid: v => v.length >= 2 },
    { id: 'contactEmail',   err: 'errEmail',   valid: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    { id: 'contactSubject', err: 'errSubject', valid: v => v.length >= 3 },
    { id: 'contactMessage', err: 'errMessage', valid: v => v.length >= 10 },
  ].map(f => ({ ...f, input: document.getElementById(f.id), errEl: document.getElementById(f.err) }));

  function showError(field, hasError) {
    field.input.classList.toggle('error', hasError);
    field.input.setAttribute('aria-invalid', hasError);
    field.errEl.classList.toggle('show', hasError);
  }

  // Limpa borda e mensagem de erro ao digitar
  fields.forEach(f => f.input.addEventListener('input', () => showError(f, false)));

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;

    const invalid = fields.filter(f => {
      const bad = !f.valid(f.input.value.trim());
      showError(f, bad);
      return bad;
    });
    if (invalid.length) {
      invalid[0].input.focus();
      return;
    }

    const [name, email, subject, message] = fields.map(f => f.input.value.trim());
    formFail.classList.remove('show');
    submitBtn.disabled = true;
    submitLabel.textContent = 'Enviando...';

    try {
      const res = await fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {
        method: 'POST',
        signal: AbortSignal.timeout(45000), // o serviço às vezes demora ~15 s
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name, email, subject, message,
          _subject: 'Portfólio: ' + subject,
          _replyto: email,
          _template: 'table',
          _honey: contactForm.elements._honey.value,
        }),
      });
      const data = await res.json();
      // O FormSubmit responde "success" como texto ("true"/"false")
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Falha no envio');

      contactForm.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.focus();
    } catch (err) {
      console.error('Formulário de contato:', err);
      const link = document.createElement('a');
      link.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(message + '\n\n' + name + ' (' + email + ')');
      link.textContent = 'enviar pelo seu aplicativo de e-mail';
      formFail.replaceChildren('Não foi possível enviar agora. Tente de novo ou ', link, '.');
      formFail.classList.add('show');
    } finally {
      submitBtn.disabled = false;
      submitLabel.textContent = 'Enviar Mensagem';
    }
  });

  /* ─── FOOTER YEAR ─── */
  document.getElementById('year').textContent = new Date().getFullYear();
