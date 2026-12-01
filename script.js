/* =========================================================
   APEX DETAILING & SOUND — script.js
   ========================================================= */
(function () {
  'use strict';

  const formatRub = (n) => n.toLocaleString('ru-RU') + ' ₽';

  /* Блокировка прокрутки с подсчётом (модалка + лайтбокс) */
  let scrollLocks = 0;
  const lockBody = () => {
    scrollLocks++;
    if (scrollLocks === 1) document.body.style.overflow = 'hidden';
  };
  const unlockBody = () => {
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) document.body.style.overflow = '';
  };

  /* -------------------------------------------------------
     1. Шапка при скролле
     ------------------------------------------------------- */
  const header = document.getElementById('header');

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------------
     2. Мобильное меню
     ------------------------------------------------------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const closeNav = () => {
    nav.classList.remove('is-open');
    burger.classList.remove('is-active');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.classList.toggle('is-active', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  /* -------------------------------------------------------
     3. КЕЙСЫ: переключатель ДО/ПОСЛЕ + лайтбокс
     ------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxAfter = document.getElementById('lightboxAfter');
  const lightboxBefore = document.getElementById('lightboxBefore');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxToggleBtns = lightbox.querySelectorAll('.lightbox__toggle-btn');

  function setLightboxState(state) {
    lightboxAfter.classList.toggle('is-visible', state === 'after');
    lightboxBefore.classList.toggle('is-visible', state === 'before');
    lightboxToggleBtns.forEach((btn) => {
      const isActive = btn.dataset.lightboxState === state;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  function openLightbox(card) {
    const afterSrc = card.dataset.after;
    const beforeSrc = card.dataset.before;
    const title = card.querySelector('.work-card h3');
    const initial = card.dataset.state || 'after';

    if (lightboxAfter.src !== new URL(afterSrc, location.href).href) {
      lightboxAfter.src = afterSrc;
      lightboxBefore.src = beforeSrc;
    }

    lightboxCaption.textContent = title ? title.textContent : '';
    setLightboxState(initial);

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lockBody();

    const closeBtn = lightbox.querySelector('.lightbox__close');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 120);
  }

  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    unlockBody();
  }

  lightboxToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => setLightboxState(btn.dataset.lightboxState));
  });

  lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  /* Карточки работ */
  document.querySelectorAll('[data-work-card]').forEach((card) => {
    const afterImg = card.querySelector('.work-card__img--after');
    const beforeImg = card.querySelector('.work-card__img--before');
    const toggleBtns = card.querySelectorAll('.work-card__toggle-btn');
    const zoomBtn = card.querySelector('.work-card__zoom');

    const setState = (state) => {
      card.dataset.state = state;
      afterImg.classList.toggle('is-visible', state === 'after');
      beforeImg.classList.toggle('is-visible', state === 'before');
      toggleBtns.forEach((btn) => {
        const isActive = btn.dataset.state === state;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    };

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setState(btn.dataset.state);
      });
    });

    if (zoomBtn) {
      zoomBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openLightbox(card);
      });
    }

    // Инициализация — показываем «После»
    setState('after');
  });

  /* -------------------------------------------------------
     4. Калькулятор
     ------------------------------------------------------- */
  const bodyInputs = document.querySelectorAll('input[name="calcBody"]');
  const serviceInputs = document.querySelectorAll('.service-option input[type="checkbox"]');
  const calcPrice = document.getElementById('calcPrice');
  const calcConfirm = document.getElementById('calcConfirm');

  function getCalcData() {
    const bodyEl = document.querySelector('input[name="calcBody"]:checked');
    const multiplier = bodyEl ? parseFloat(bodyEl.value) : 1;
    const bodyName = bodyEl
      ? bodyEl.closest('.body-option').querySelector('strong').textContent.trim()
      : 'Седан';

    let baseDetail = 0;
    let baseSound = 0;
    const chosen = [];

    serviceInputs.forEach((cb) => {
      if (!cb.checked) return;
      const price = parseInt(cb.dataset.price, 10);
      if (cb.dataset.type === 'sound') baseSound += price;
      else baseDetail += price;
      chosen.push(cb.dataset.name);
    });

    const base = baseDetail + baseSound;
    // Детейлинг умножаем на коэффициент кузова, автозвук — нет
    const total = Math.round(baseDetail * multiplier) + baseSound;

    return { bodyName, multiplier, chosen, base, baseDetail, baseSound, total };
  }

  function updateCalc() {
    const data = getCalcData();

    if (data.base === 0) {
      calcPrice.textContent = '0 ₽';
      calcPrice.classList.remove('is-active');
      calcConfirm.disabled = true;
      return;
    }

    calcPrice.textContent = formatRub(data.total);
    calcPrice.classList.add('is-active');
    calcConfirm.disabled = false;

    calcPrice.classList.remove('is-updating');
    void calcPrice.offsetWidth;
    calcPrice.classList.add('is-updating');
  }

  bodyInputs.forEach((el) => el.addEventListener('change', updateCalc));
  serviceInputs.forEach((el) => el.addEventListener('change', updateCalc));
  updateCalc();

  /* -------------------------------------------------------
     5. Модальное окно записи
     ------------------------------------------------------- */
  const modal = document.getElementById('modal');
  const modalDialog = modal.querySelector('.modal__dialog');
  const modalEstimate = document.getElementById('modalEstimate');
  const modalEstimateSum = document.getElementById('modalEstimateSum');
  const modalEstimateDetails = document.getElementById('modalEstimateDetails');
  const form = document.getElementById('bookingForm');
  const serviceSelect = document.getElementById('service');
  const successName = document.getElementById('successName');

  let lastFocused = null;
  let resetTimer = null;

  function clearCalcOption() {
    const prev = serviceSelect.querySelector('option[data-calc-option]');
    if (prev) prev.remove();
  }

  function openModal(service, estimate) {
    clearTimeout(resetTimer);
    lastFocused = document.activeElement;
    clearCalcOption();

    if (estimate && estimate.total > 0) {
      modalEstimate.hidden = false;
      modalEstimateSum.textContent = formatRub(estimate.total);

      const parts = [];
      if (estimate.chosen.length) parts.push(estimate.chosen.join(' + '));
      if (estimate.baseDetail > 0) parts.push(estimate.bodyName);
      modalEstimateDetails.textContent = parts.join(' • ');

      const calcOption = document.createElement('option');
      calcOption.value = 'Расчёт из калькулятора';
      calcOption.textContent = 'Расчёт из калькулятора (уточним детали)';
      calcOption.dataset.calcOption = 'true';
      serviceSelect.appendChild(calcOption);
      serviceSelect.value = 'Расчёт из калькулятора';
    } else {
      modalEstimate.hidden = true;

      if (service) {
        const option = Array.from(serviceSelect.options).find(
          (o) => o.value.toLowerCase() === service.toLowerCase()
        );
        if (option) serviceSelect.value = option.value;
      } else {
        serviceSelect.selectedIndex = 0;
      }
    }

    modal.classList.remove('is-success');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lockBody();

    setTimeout(() => {
      const firstInput = modal.querySelector('input');
      if (firstInput) firstInput.focus();
    }, 220);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    unlockBody();

    resetTimer = setTimeout(() => {
      modal.classList.remove('is-success');
      form.reset();
      clearErrors();
      clearCalcOption();
      modalEstimate.hidden = true;
    }, 350);

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.service || '');
    });
  });

  calcConfirm.addEventListener('click', () => {
    const data = getCalcData();
    if (data.total <= 0) return;
    openModal('', data);
  });

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  modalDialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;

    const focusables = modalDialog.querySelectorAll(
      'input, select, button, a[href]'
    );
    const visible = Array.from(focusables).filter(
      (el) => el.offsetParent !== null
    );
    if (!visible.length) return;

    const first = visible[0];
    const last = visible[visible.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* -------------------------------------------------------
     6. Валидация и отправка
     ------------------------------------------------------- */
  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const carInput = document.getElementById('car');

  function clearErrors() {
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-error'));
  }

  function setError(input) {
    input.closest('.field').classList.add('is-error');
  }

  phoneInput.addEventListener('input', () => {
    let digits = phoneInput.value.replace(/\D/g, '');

    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7')) digits = '7' + digits;
    digits = digits.slice(0, 11);

    let out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
    if (digits.length >= 8) out += '-' + digits.slice(7, 9);
    if (digits.length >= 10) out += '-' + digits.slice(9, 11);

    phoneInput.value = out;
  });

  [nameInput, phoneInput].forEach((input) => {
    input.addEventListener('input', () => {
      input.closest('.field').classList.remove('is-error');
    });
  });

  function validate() {
    clearErrors();
    let valid = true;

    if (nameInput.value.trim().length < 2) {
      setError(nameInput);
      valid = false;
    }

    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length < 11) {
      setError(phoneInput);
      valid = false;
    }

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validate()) {
      const firstError = form.querySelector('.field.is-error input');
      if (firstError) firstError.focus();
      return;
    }

    const calcData = !modalEstimate.hidden ? getCalcData() : null;

    const payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      car: carInput.value.trim(),
      service: serviceSelect.value,
      estimate: calcData ? calcData.total : null,
      estimateDetails: calcData
        ? calcData.chosen.join(' + ') +
          (calcData.baseDetail > 0 ? ' • ' + calcData.bodyName : '')
        : null
    };

    console.log('Заявка отправлена:', payload);

    successName.textContent = payload.name;
    modal.classList.add('is-success');

    const okBtn = modal.querySelector('.modal__success .btn');
    if (okBtn) setTimeout(() => okBtn.focus(), 120);
  });

  /* -------------------------------------------------------
     7. Плавное появление при скролле
     ------------------------------------------------------- */
  const revealTargets = document.querySelectorAll(
    '.section__head, .service-card, .feature, .work-card, .cta__inner, .founder, .hero__content, .hero__media, .calc'
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealTargets.forEach((el, index) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', (index % 4) * 80 + 'ms');
      observer.observe(el);
    });
  }
})();