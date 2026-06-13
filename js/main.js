// Presida interactions

// Sticky header
const header = document.getElementById('siteHeader');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Mobile nav
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => document.body.classList.toggle('nav-open'));
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => document.body.classList.remove('nav-open'))
  );
}

// Scroll spy — only applies to same-page (#anchor) nav links (e.g. the homepage).
// On multi-page nav (.html links) the active state is set in the markup, so this no-ops.
if (navLinks) {
  const spyLinks = Array.from(navLinks.querySelectorAll('a[href^="#"]'))
    .filter(a => a.getAttribute('href').length > 1 && !a.closest('.nav-cta'));
  const spyTargets = spyLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if (spyTargets.length) {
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
  }
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => observer.observe(el));
}

// Sample response tabs
document.querySelectorAll('.sample-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.sample-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.sample-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById(tab.dataset.panel);
    if (panel) panel.classList.add('active');
  });
});

// ---------------------------------------------------------------------------
// Success modal (shared by the contact forms)
// ---------------------------------------------------------------------------
const successModal = document.getElementById('successModal');
const successModalClose = document.getElementById('successModalClose');
const successModalAction = document.getElementById('successModalAction');

const toggleSuccessModal = open => {
  if (!successModal) return;
  successModal.classList.toggle('open', open);
  successModal.setAttribute('aria-hidden', open ? 'false' : 'true');
  document.body.classList.toggle('modal-open', open);
  if (open && successModalAction) successModalAction.focus();
};

if (successModal) {
  const closeSuccessModal = () => toggleSuccessModal(false);
  successModalClose?.addEventListener('click', closeSuccessModal);
  successModalAction?.addEventListener('click', closeSuccessModal);
  successModal.querySelectorAll('[data-close-modal]').forEach(el =>
    el.addEventListener('click', closeSuccessModal)
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && successModal.classList.contains('open')) closeSuccessModal();
  });
}

// ---------------------------------------------------------------------------
// Contact forms — mailto handler
//
// Both intake forms (removal eligibility + response inquiry) open a pre-filled
// email with a clear, structured subject and body. No external service or
// backend is used.
//
// TO CONNECT A REAL FORM SERVICE LATER (e.g. the existing FormSubmit endpoint):
// replace the `window.location.href = buildMailto(form)` line below with an
// AJAX POST, e.g.
//
//   const res = await fetch('https://formsubmit.co/ajax/ryan@thepresida.com', {
//     method: 'POST',
//     headers: { Accept: 'application/json' },
//     body: new FormData(form)
//   });
//
// and keep the success-modal call. Nothing else needs to change.
// ---------------------------------------------------------------------------
const PRESIDA_EMAIL = 'ryan@thepresida.com';

const buildMailto = form => {
  const get = name => (form.querySelector(`[name="${name}"]`)?.value || '').trim();
  const business = get('business');
  const subjectPrefix = form.dataset.subject || 'Website inquiry';
  const subject = subjectPrefix + (business ? ' — ' + business : '');

  let lines;
  if (form.dataset.intake === 'removal') {
    lines = [
      'Free removal eligibility check request',
      '',
      'Business name: ' + business,
      'Review / Business Profile link: ' + get('reviewLink'),
      'Contact name: ' + get('name'),
      'Email: ' + get('email'),
      '',
      'Situation: ' + (get('message') || '-')
    ];
  } else {
    lines = [
      'Review response management inquiry',
      '',
      'Business name: ' + business,
      'Website: ' + (get('website') || '-'),
      'Google Business Profile: ' + (get('gbp') || '-'),
      'Contact name: ' + get('name'),
      'Email: ' + get('email'),
      '',
      'Message: ' + (get('message') || '-')
    ];
  }

  return 'mailto:' + PRESIDA_EMAIL +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(lines.join('\n'));
};

document.querySelectorAll('form[data-intake]').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    window.location.href = buildMailto(form);
    form.reset();
    toggleSuccessModal(true);
  });
});

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
