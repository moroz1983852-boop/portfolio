// ===== Navigation: Rand beim Scrollen =====
const nav = document.querySelector('.nav');
const backFloat = document.querySelector('.back-float');
const onScroll = () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  if (backFloat) backFloat.classList.toggle('show', window.scrollY > 400);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector('.hero');
const heroTitle = document.querySelector('.hero-title');

// ===== Sanftes Einblenden beim Scrollen =====
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => {
  if (hero && hero.contains(el)) return; // Hero wird separat animiert
  io.observe(el);
});

// ===== Hero-Überschrift Wort für Wort =====
function splitWords(el) {
  let i = 0;
  const wrap = (node) => {
    const w = document.createElement('span'); w.className = 'w';
    const inner = document.createElement('span'); inner.style.setProperty('--i', i++);
    inner.appendChild(node); w.appendChild(inner); return w;
  };
  [...el.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        frag.appendChild(/^\s+$/.test(part) ? document.createTextNode(part) : wrap(document.createTextNode(part)));
      });
      el.replaceChild(frag, n);
    } else {
      const ph = document.createComment('');
      el.replaceChild(ph, n); el.replaceChild(wrap(n), ph);
    }
  });
}

function playHero() {
  if (!hero) return;
  const items = [...hero.querySelectorAll('.reveal')].filter((el) => el !== heroTitle);
  if (heroTitle) {
    heroTitle.classList.add('visible');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      heroTitle.classList.add('in');
      heroTitle.classList.remove('pre');
    }));
  }
  items.forEach((el, n) => setTimeout(() => el.classList.add('visible'), 250 + n * 140));
}

if (hero) {
  if (heroTitle && !reduceMotion) {
    heroTitle.classList.add('pre');
    splitWords(heroTitle);
  }

  // ===== Intro-Animation (einmal pro Sitzung) =====
  const intro = document.querySelector('.intro');
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; } catch (e) {}

  if (!intro || seen || reduceMotion) {
    if (intro) intro.remove();
    playHero();
  } else {
    document.documentElement.style.overflow = 'hidden';
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
      intro.classList.add('out');
      document.documentElement.style.overflow = '';
      setTimeout(playHero, 350);
      setTimeout(() => intro.remove(), 1100);
    };
    setTimeout(finish, 2100);
    intro.addEventListener('click', finish);
  }

  // Farbflächen folgen leicht der Maus
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const bg = hero.querySelector('.hero-bg');
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      bg.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      bg.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }
}

// ===== Aktuelles Jahr im Footer =====
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
