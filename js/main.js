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

// Sample request form
const form = document.getElementById('sampleForm');
const submitButton = document.getElementById('formSubmitButton');
const statusMessage = document.getElementById('formSuccess');
const successModal = document.getElementById('successModal');
const successModalClose = document.getElementById('successModalClose');
const successModalAction = document.getElementById('successModalAction');
const replyToField = document.getElementById('f-replyto');

const showFormMessage = (message, isError) => {
  if (!statusMessage) return;
  statusMessage.textContent = message;
  statusMessage.classList.add('show');
  statusMessage.classList.toggle('is-error', Boolean(isError));
};

const clearFormMessage = () => {
  if (!statusMessage) return;
  statusMessage.textContent = '';
  statusMessage.classList.remove('show', 'is-error');
};

const toggleSuccessModal = open => {
  if (!successModal) return;
  successModal.classList.toggle('open', open);
  successModal.setAttribute('aria-hidden', open ? 'false' : 'true');
  document.body.classList.toggle('modal-open', open);
  if (open && successModalAction) {
    successModalAction.focus();
  }
};

if (successModal) {
  const closeSuccessModal = () => toggleSuccessModal(false);
  successModalClose?.addEventListener('click', closeSuccessModal);
  successModalAction?.addEventListener('click', closeSuccessModal);
  successModal.querySelectorAll('[data-close-modal]').forEach(el =>
    el.addEventListener('click', closeSuccessModal)
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && successModal.classList.contains('open')) {
      closeSuccessModal();
    }
  });
}

if (form && submitButton) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearFormMessage();

    if (!form.reportValidity()) return;

    const emailField = document.getElementById('f-email');
    if (replyToField && emailField) {
      replyToField.value = emailField.value.trim();
    }

    const endpoint = form.action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');
    const formData = new FormData();
    formData.append('_subject', 'New Presida sample request');
    formData.append('_template', 'table');
    formData.append('_replyto', emailField ? emailField.value.trim() : '');
    formData.append('_honey', (form.querySelector('[name="_honey"]')?.value || '').trim());
    formData.append('Business name', (document.getElementById('f-business')?.value || '').trim());
    formData.append('Your name', (document.getElementById('f-name')?.value || '').trim());
    formData.append('Email', (emailField?.value || '').trim());
    formData.append('Website', (document.getElementById('f-website')?.value || '').trim());
    formData.append(
      'Google Business Profile link',
      (document.getElementById('f-gbp')?.value || '').trim()
    );
    formData.append(
      'Anything we should know?',
      (document.getElementById('f-message')?.value || '').trim()
    );

    submitButton.disabled = true;
    submitButton.classList.add('is-loading');
    const defaultButtonHtml = submitButton.innerHTML;
    submitButton.innerHTML = 'Sending...';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      const result = await response.json();
      if (!(result.success === true || result.success === 'true')) {
        throw new Error('Submission rejected');
      }

      form.reset();
      clearFormMessage();
      toggleSuccessModal(true);
    } catch (error) {
      showFormMessage(
        "We couldn't send your request just now. Please try again, or email ryan@thepresida.com.",
        true
      );
    } finally {
      submitButton.disabled = false;
      submitButton.classList.remove('is-loading');
      submitButton.innerHTML = defaultButtonHtml;
    }
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
