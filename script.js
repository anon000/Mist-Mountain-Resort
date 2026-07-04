// Mist Mountain Resort — interactions

const AVAILABILITY_KEY = 'mistMountainAvailability';

function readAvailability() {
  try {
    const raw = localStorage.getItem(AVAILABILITY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function applyAvailabilityToPage() {
  const data = readAvailability();
  document.querySelectorAll('[data-room]').forEach((badge) => {
    const key = badge.getAttribute('data-room');
    const fallback = badge.getAttribute('data-default');
    const count = Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
    const n = Number(count);
    if (n <= 0) {
      badge.textContent = 'Fully booked';
      badge.classList.add('room-badge--full');
    } else {
      badge.textContent = `${n} room${n === 1 ? '' : 's'} available`;
      badge.classList.remove('room-badge--full');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  applyAvailabilityToPage();

  // Keep in sync if admin dashboard updates counts in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === AVAILABILITY_KEY) applyAvailabilityToPage();
  });

  // Header background on scroll
  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile nav toggle
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      header.classList.toggle('nav-open', isOpen);
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        header.classList.remove('nav-open');
      });
    });
  }

  // Reveal-on-scroll for section headings and cards
  const revealTargets = document.querySelectorAll(
    '.exp-card, .room-card, .amenity-tile, .about-figure, .events-figure'
  );

  if ('IntersectionObserver' in window && revealTargets.length) {
    revealTargets.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealTargets.forEach((el) => io.observe(el));
  }
});
