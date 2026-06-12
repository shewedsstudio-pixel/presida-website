// Presida interactions

// Sticky header
const header = document.getElementById('siteHeader');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile nav
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle) {
  navToggle.addEventListener('click', () => document.body.classList.toggle('nav-open'));
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => document.body.classList.remove('nav-open'))
  );
}

// Scroll spy highlights the nav link for the section in view.
const spyLinks = Array.from(navLinks.querySelectorAll('a[href^="#"]'))
  .filter(a => a.getAttribute('href').length > 1 && !a.closest('.nav-cta'));
const spyTargets = spyLinks
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      spyLinks.forEach(a =>
        a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)
      );
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
spyTargets.forEach(t => spy.observe(t));

// Scroll reveal
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Sample response tabs
document.querySelectorAll('.sample-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.sample-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.sample-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.panel).classList.add('active');
  });
});

// Show a success state after the form service redirects back to the page.
const form = document.getElementById('sampleForm');
if (form) {
  const params = new URLSearchParams(window.location.search);
  if (params.get('submitted') === '1') {
    const success = document.getElementById('formSuccess');
    success.textContent = "Thank you - your request has been sent. We'll reply by email.";
    success.classList.add('show');
    form.reset();
    history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  }
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
