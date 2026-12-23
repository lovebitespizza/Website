document.getElementById('year').textContent = new Date().getFullYear();

const siteHeader = document.querySelector('.site-header');
function setHeaderHeight() {
  document.documentElement.style.setProperty('--header-h', `${siteHeader.getBoundingClientRect().height}px`);
}
setHeaderHeight();
window.addEventListener('resize', setHeaderHeight);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(setHeaderHeight);
}

function markScrolled() {
  siteHeader.classList.toggle('scrolled', window.scrollY > 10);
}
markScrolled();
window.addEventListener('scroll', markScrolled, { passive: true });

const tabButtons = document.querySelectorAll('.tab-btn');
const menuPanels = document.querySelectorAll('.menu-panel');

function activateTab(target) {
  tabButtons.forEach((btn) => {
    const isMatch = btn.dataset.target === target;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-selected', String(isMatch));
  });
  menuPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === target);
  });
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    activateTab(btn.dataset.target);
    // If the reader is partway down a list, start the new section from its top.
    const headerBottom = siteHeader.getBoundingClientRect().bottom;
    const panelTop = document.getElementById(btn.dataset.target).getBoundingClientRect().top;
    if (panelTop < headerBottom) {
      window.scrollTo({ top: window.scrollY + panelTop - headerBottom - 20, behavior: 'instant' });
    }
  });
});

// Links such as menu.html#deals open that tab straight away.
const linkedTab = window.location.hash.slice(1);
if ([...tabButtons].some((btn) => btn.dataset.target === linkedTab)) {
  activateTab(linkedTab);
}

// Deals carousel: swiping is built into the browser; the arrows move one screenful.
const dealsTrack = document.querySelector('.deals-track');
if (dealsTrack) {
  const prev = document.querySelector('.deals-arrow.prev');
  const next = document.querySelector('.deals-arrow.next');
  const updateArrows = () => {
    prev.disabled = dealsTrack.scrollLeft < 8;
    next.disabled = dealsTrack.scrollLeft + dealsTrack.clientWidth > dealsTrack.scrollWidth - 8;
  };
  const move = (direction) => {
    const [first, second] = dealsTrack.children;
    const step = second.offsetLeft - first.offsetLeft;
    const perView = Math.max(1, Math.floor(dealsTrack.clientWidth / step));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    dealsTrack.scrollBy({ left: direction * step * perView, behavior: calm ? 'instant' : 'smooth' });
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dealsTrack.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();
}
