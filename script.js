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
    nav.classList.toggle('is-menu-open', open);
    navToggle.firstElementChild.className = `fas ${open ? 'fa-times' : 'fa-bars'}`;
  }

  navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenu(false));
  });

  // Tab para fora do menu fecha a lista, para ela não cobrir o elemento focado
  nav.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !navLinks.classList.contains('is-open')) return;
    setMenu(false);
    navToggle.focus();
  });

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) setMenu(false);
  });

  window.matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false));

  /* ---------- TERMINAL: frase digitada ---------- */
  const typed = document.getElementById('typed');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // oculta no celular (offsetParent nulo): não anima, e a frase do HTML fica inteira
  if (typed && typed.offsetParent && !reduceMotion) {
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
  document.querySelectorAll('.duty').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  /* ---------- BOTÃO VOLTAR AO TOPO ---------- */
  const backTop = document.getElementById('backTop');
  // aparece ao rolar para cima ou no fim da página, para não cobrir o texto durante a leitura;
  // com foco do teclado nele, não some
  let lastY = window.scrollY;
  function updateBackTop() {
    const y = window.scrollY;
    const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 80;
    const show = backTop.matches(':focus-visible') || (y > 400 && (y < lastY || atEnd));
    backTop.classList.toggle('is-visible', show);
    lastY = y;
  }
  window.addEventListener('scroll', updateBackTop, { passive: true });
  backTop.addEventListener('blur', updateBackTop);

  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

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
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  // Escape, foco preso e restante da página inerte ficam por conta do <dialog>
  lightbox.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  });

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

  lbClose.addEventListener('click', () => lightbox.close());
  lbPrev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  lbNext.addEventListener('click', (e) => { e.stopPropagation(); step(1); });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  /* ---------- IMPRESSÃO: abre os detalhes (navegadores sem ::details-content) ---------- */
  let closedDetails = [];
  window.addEventListener('beforeprint', () => {
    closedDetails = [...document.querySelectorAll('details:not([open])')];
    closedDetails.forEach(d => { d.open = true; });
  });
  window.addEventListener('afterprint', () => closedDetails.forEach(d => { d.open = false; }));

});
