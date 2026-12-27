// =========================================================
// Jonnas Willian, Portfólio
// Script único, sem dependência de framework.
// =========================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- NAV: estado ao rolar + menu mobile ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  }, { passive: true });

  function setMenu(open) {
    navLinks.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }

  navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  /* ---------- TERMINAL: frase digitada ---------- */
  const typed = document.getElementById('typed');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typed && !reduceMotion) {
    const phrase = typed.textContent;
    typed.setAttribute('aria-label', phrase);
    typed.textContent = '';
    let pos = 0;
    const type = () => {
      typed.textContent = phrase.slice(0, ++pos);
      if (pos < phrase.length) setTimeout(type, 55);
    };
    setTimeout(type, 600);
  }

  /* ---------- NAV: destaque da seção ativa ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = navLinks.querySelectorAll('a');

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach(s => spy.observe(s));

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal:not(.is-visible)');
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealer.observe(el));

  /* ---------- SPOTLIGHT NOS CARDS (segue o cursor) ---------- */
  document.querySelectorAll('.skill-group').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  /* ---------- BOTÃO VOLTAR AO TOPO ---------- */
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('is-visible', window.scrollY > 400);
  }, { passive: true });

  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- GALERIA / LIGHTBOX ---------- */
  const galleries = {
    devscody: {
      title: 'DevsCody Landing Page',
      base: 'assets/devscody/',
      files: ['devscody-1.jpeg', 'devscody-2.jpeg', 'devscody-3.jpeg', 'devscody-4.jpeg', 'devscody-5.jpeg'],
    },
  };

  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let currentGallery = null;
  let currentIndex = 0;
  let lastTrigger = null;

  function renderSlide() {
    const g = galleries[currentGallery];
    const file = g.files[currentIndex];
    lbImage.src = g.base + file;
    lbImage.alt = `${g.title}, imagem ${currentIndex + 1} de ${g.files.length}`;
    lbCaption.textContent = `${g.title} (${currentIndex + 1} / ${g.files.length})`;
  }

  function openGallery(key) {
    if (!galleries[key]) return;
    currentGallery = key;
    currentIndex = 0;
    renderSlide();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeGallery() {
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  function step(n) {
    const g = galleries[currentGallery];
    currentIndex = (currentIndex + n + g.files.length) % g.files.length;
    renderSlide();
  }

  document.querySelectorAll('[data-gallery]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      openGallery(trigger.dataset.gallery);
    });
  });

  lbClose.addEventListener('click', closeGallery);
  lbPrev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  lbNext.addEventListener('click', (e) => { e.stopPropagation(); step(1); });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeGallery();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeGallery();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

});
