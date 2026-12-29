import { initCookieDialog } from './cookies.js';
import { initIntro } from './intro.js';
import { initNavbar } from './navbar.js';

function initLegalModals() {
  const triggers = document.querySelectorAll('[data-open-modal]');
  const modals = document.querySelectorAll('.legal-backdrop');

  const closeAll = () => {
    for (const modal of modals) {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  for (const trigger of triggers) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = trigger.dataset.openModal;
      const modal = targetId ? document.getElementById(targetId) : null;
      if (!modal) return;
      closeAll();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      modal.querySelector('[data-close-modal]')?.focus();
    });
  }

  for (const modal of modals) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal || event.target.closest('[data-close-modal]')) {
        closeAll();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAll();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initLegalModals();
  const cookieDialog = initCookieDialog();

  initIntro({
    onComplete: () => {
      cookieDialog.openIfNeeded();
    },
  });
});
