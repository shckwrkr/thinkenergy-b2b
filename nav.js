/**
 * nav.js — Think Energy Universal Navigation & Mobile Drawer
 * Handles hamburger toggle, outside clicks, Escape key, and body scroll locking.
 */
function initMobileNav() {
  const toggle = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileNavDrawer');
  const closeBtn = document.getElementById('mobileNavClose');
  if (!toggle || !drawer) return;

  function openDrawer() {
    toggle.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('mobile-nav-open');
    if (closeBtn) {
      setTimeout(function() {
        closeBtn.focus();
      }, 50);
    }
  }

  function closeDrawer(restoreFocus) {
    if (restoreFocus === undefined) restoreFocus = true;
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.body.classList.remove('mobile-nav-open');
    if (restoreFocus && window.innerWidth < 768) {
      try {
        toggle.focus();
      } catch (err) {}
    }
  }

  toggle.addEventListener('click', function(e) {
    e.stopPropagation();
    const isOpen = drawer.classList.contains('is-open');
    if (isOpen) {
      closeDrawer(true);
    } else {
      openDrawer();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeDrawer(true);
    });
  }

  // Close when clicking outside drawer content
  document.addEventListener('click', function(e) {
    if (drawer.classList.contains('is-open')) {
      const content = drawer.querySelector('.mobile-nav-content');
      const header = drawer.querySelector('.mobile-nav-header');
      if (content && !content.contains(e.target) && (!header || !header.contains(e.target)) && !toggle.contains(e.target)) {
        closeDrawer(true);
      }
    }
  });

  // Close when clicking any navigation link or CTA inside drawer
  drawer.querySelectorAll('.mobile-nav-link, .mobile-nav-phone, .mobile-nav-cta').forEach(function(el) {
    el.addEventListener('click', function() {
      closeDrawer(false);
    });
  });

  // Keyboard navigation & Focus Trap
  drawer.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
      const focusables = Array.from(drawer.querySelectorAll(focusableSelectors)).filter(function(el) {
        return !el.hasAttribute('disabled') && el.offsetParent !== null;
      });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === drawer) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer(true);
    }
  });

  // Close if window resized to >= 768px
  window.addEventListener('resize', function() {
    if (window.innerWidth >= 768 && drawer.classList.contains('is-open')) {
      closeDrawer(false);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileNav);
} else {
  initMobileNav();
}

/**
 * Shared Ukrainian phone validation, inline form feedback, and non-blocking toast.
 */
window.teValidatePhone = function(raw) {
  if (!raw || typeof raw !== 'string') return false;
  if (/[a-zA-Zа-яА-ЯіїєґІЇЄҐ]/.test(raw)) return false;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('380')) return true;
  if (digits.length === 10 && digits.startsWith('0')) return true;
  return false;
};

window.teShowToast = function(message, durationMs) {
  let toast = document.getElementById('teGlobalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'teGlobalToast';
    toast.className = 'te-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(window._teToastTimer);
  window._teToastTimer = setTimeout(function() {
    toast.classList.remove('is-visible');
  }, durationMs || 4200);
};

window.teHandleLeadSubmit = function(e, options) {
  e.preventDefault();
  const form = e.target;
  const opts = options || {};
  const oldErr = form.querySelector('.te-form-error');
  if (oldErr) oldErr.remove();

  const phoneInput = form.querySelector('input[type="tel"], input[name="phone"]');
  if (phoneInput && !window.teValidatePhone(phoneInput.value.trim())) {
    const err = document.createElement('div');
    err.className = 'te-form-error';
    err.setAttribute('role', 'alert');
    err.textContent = 'Введіть коректний український номер телефону (наприклад, +380 77 888 80 98 або 077 888 80 98).';
    phoneInput.insertAdjacentElement('afterend', err);
    phoneInput.focus();
    return false;
  }

  const dlg = form.closest('dialog');
  if (opts.redirectUrl) {
    if (dlg && typeof dlg.close === 'function') dlg.close();
    window.location.href = opts.redirectUrl;
    return true;
  }

  form.reset();
  if (dlg && typeof dlg.close === 'function') {
    dlg.close();
  } else if (dlg) {
    dlg.removeAttribute('open');
  }
  window.teShowToast(opts.successMessage || 'Дякуємо! Заявку прийнято. Трейдер Think Energy зв’яжеться з вами протягом 15 хвилин.');
  return true;
};
