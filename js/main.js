// Presida — interactions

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

// Scroll spy — highlight the nav link for the section in view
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

// Sample request form — opens a prefilled email (no backend required).
// To switch to a form service later (e.g. Formspree), replace this handler
// with a POST to your form endpoint.
const form = document.getElementById('sampleForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => (document.getElementById(id).value || '').trim();
    const business = v('f-business'), name = v('f-name'), email = v('f-email');
    if (!business || !name || !email) {
      form.reportValidity();
      return;
    }
    const body = [
      'Hi Ryan,',
      '',
      'I\'d like to request a free sample review response.',
      '',
      'Business name: ' + business,
      'Contact name: ' + name,
      'Email: ' + email,
      'Website: ' + (v('f-website') || '-'),
      'Google Business Profile: ' + (v('f-gbp') || '-'),
      '',
      'Notes: ' + (v('f-message') || '-')
    ].join('\n');
    const subject = 'Free sample request — ' + business;
    window.location.href = 'mailto:ryan@thepresida.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.getElementById('formSuccess').classList.add('show');
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
