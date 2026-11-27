const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const menu = document.getElementById('mobileMenu');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const spyMap = new Map();

navLinks.forEach((link) => {
  const id = link.getAttribute('href')?.slice(1);
  if (id) spyMap.set(id, link);
});

let isScrolledState = null;
let cachedNavHeight = navbar ? navbar.offsetHeight : 72;

function updateNavbar() {
  if (!navbar || !menu) return;
  const shouldScroll = window.scrollY > 60 || menu.classList.contains('open');
  if (shouldScroll !== isScrolledState) {
    isScrolledState = shouldScroll;
    navbar.classList.toggle('scrolled', shouldScroll);
    cachedNavHeight = navbar.offsetHeight;
  }
}

function setMenu(open) {
  if (!menu || !hamburger) return;
  menu.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  isScrolledState = null;
  updateNavbar();
}

window.addEventListener('scroll', updateNavbar, { passive: true });
window.addEventListener('resize', () => {
  if (navbar) cachedNavHeight = navbar.offsetHeight;
}, { passive: true });
updateNavbar();

if (hamburger && menu) {
  hamburger.addEventListener('click', () => {
    setMenu(!menu.classList.contains('open'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
    }
  });

  menu.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('.mobile-link')) {
      setMenu(false);
    }
  });
}

// Smooth scroll with cached navbar offset (avoids forced reflow on click)
document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest('a[href^="#"]');
  if (!anchor) return;

  const href = anchor.getAttribute('href');
  if (!href || href === '#') {
    event.preventDefault();
    return;
  }

  const dest = document.querySelector(href);
  if (!dest) return;

  event.preventDefault();
  const offset = href === '#hero' ? 0 : cachedNavHeight;
  const top = dest.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
});

// Active section scroll spy
if ('IntersectionObserver' in window && spyMap.size > 0) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((link) => link.classList.remove('active'));
        const activeLink = spyMap.get(entry.target.id);
        if (activeLink) activeLink.classList.add('active');
      }
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );

  document.querySelectorAll('[data-spy]').forEach((section) => {
    spyObserver.observe(section);
  });
}

// Reveal elements on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
}
