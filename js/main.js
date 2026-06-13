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
// Contact forms — FormSubmit.co (AJAX) submission
//
// Both intake forms (removal eligibility + response inquiry) post to the
// existing, already-active FormSubmit endpoint set in each form's `action`.
// Honeypot spam protection (_honey), a structured per-form subject, and the
// shared success modal are all preserved. No API keys are involved.
//
// TO CHANGE PROVIDER LATER: update the `action` URL in contact.html (or swap
// the fetch() call below). The rest of the flow — validation, honeypot,
// subject, success modal, error fallback — stays the same.
// ---------------------------------------------------------------------------
const PRESIDA_EMAIL = 'ryan@thepresida.com';

document.querySelectorAll('form[data-intake]').forEach(form => {
  const submitButton = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-status]');

  const setError = message => {
    if (!status) return;
    status.textContent = message;
    status.classList.add('show', 'is-error');
  };
  const clearError = () => {
    if (!status) return;
    status.textContent = '';
    status.classList.remove('show', 'is-error');
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearError();
    if (!form.reportValidity()) return;

    // Honeypot — if a bot filled the hidden field, silently stop.
    const honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value.trim()) { form.reset(); return; }

    // Build a clear, structured subject and reply-to from the entered values.
    const business = (form.querySelector('[name="Business name"]')?.value || '').trim();
    const email = (form.querySelector('[name="Email"]')?.value || '').trim();
    const subjectField = form.querySelector('[name="_subject"]');
    if (subjectField) subjectField.value = form.dataset.subject + (business ? ' — ' + business : '');
    const replyField = form.querySelector('[name="_replyto"]');
    if (replyField) replyField.value = email;

    const endpoint = form.action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');
    const originalLabel = submitButton ? submitButton.innerHTML : '';
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.classList.add('is-loading');
      submitButton.innerHTML = 'Sending…';
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form)
      });
      if (!res.ok) throw new Error('Request failed');
      const result = await res.json();
      if (!(result.success === true || result.success === 'true')) throw new Error('Submission rejected');
      form.reset();
      toggleSuccessModal(true);
    } catch (err) {
      setError('We couldn’t send that just now. Please try again, or email ' + PRESIDA_EMAIL + '.');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.classList.remove('is-loading');
        submitButton.innerHTML = originalLabel;
      }
    }
  });
});

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
