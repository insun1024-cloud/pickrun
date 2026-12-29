/* =========================================================
   픽런 (PickRun) — Official Brand Site Scripts
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Header: scrolled state + mobile menu ---------- */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (menuToggle && header) {
    menuToggle.addEventListener('click', function () {
      const open = header.classList.toggle('nav-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    document.querySelectorAll('#primaryNav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('nav-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', '메뉴 열기');
      });
    });
    document.addEventListener('click', function (e) {
      if (!header.classList.contains('nav-open')) return;
      if (!header.contains(e.target)) {
        header.classList.remove('nav-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', '메뉴 열기');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('nav-open')) {
        header.classList.remove('nav-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', '메뉴 열기');
        menuToggle.focus();
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('is-open');
      faqItems.forEach(function (other) {
        other.classList.remove('is-open');
        const b = other.querySelector('.faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Price calculator ---------- */
  const MIN_FEE = 3400;
  const MAX_FEE = 20000;
  const SAFETY_FEE = 500;
  const NIGHT_EXTRA = 1500;
  const RESERVE_DISCOUNT = 500;
  const PICKER_RATE = 0.89; // 플랫폼 수수료 11%

  const feeRange = document.getElementById('feeRange');
  const feeOut = document.getElementById('feeOut');
  const presets = Array.prototype.slice.call(document.querySelectorAll('.preset'));
  const toggleNight = document.getElementById('toggleNight');
  const toggleReserve = document.getElementById('toggleReserve');

  const totalPay = document.getElementById('totalPay');
  const appliedInline = document.getElementById('appliedInline');
  const rBase = document.getElementById('rBase');
  const rNightRow = document.getElementById('rNightRow');
  const rNight = document.getElementById('rNight');
  const rReserveRow = document.getElementById('rReserveRow');
  const rReserve = document.getElementById('rReserve');
  const rApplied = document.getElementById('rApplied');
  const rSafety = document.getElementById('rSafety');
  const rFee = document.getElementById('rFee');
  const pickerPay = document.getElementById('pickerPay');
  const reserveNote = document.getElementById('reserveNote');

  function fmt(n) {
    return Math.round(n).toLocaleString('ko-KR');
  }

  function updateRangeFill(value) {
    if (!feeRange) return;
    const pct = ((value - MIN_FEE) / (MAX_FEE - MIN_FEE)) * 100;
    feeRange.style.setProperty('--fill', pct.toFixed(1) + '%');
  }

  function refreshCalc() {
    if (!feeRange) return;
    const base = Math.max(MIN_FEE, Math.min(MAX_FEE, parseInt(feeRange.value, 10) || MIN_FEE));
    const night = !!(toggleNight && toggleNight.checked);
    const reserve = !!(toggleReserve && toggleReserve.checked);

    let gross = base;
    if (night) gross += NIGHT_EXTRA;

    let applied = gross;
    let reserveDiscount = 0;
    if (reserve) {
      applied = Math.max(MIN_FEE, gross - RESERVE_DISCOUNT);
      reserveDiscount = gross - applied;
    }

    const total = applied + SAFETY_FEE;
    const picker = Math.round(applied * PICKER_RATE);
    const platformFee = applied - picker;

    /* inputs */
    feeOut.textContent = fmt(base) + '원';
    updateRangeFill(base);
    presets.forEach(function (p) {
      p.classList.toggle('is-active', parseInt(p.dataset.fee, 10) === base);
    });

    /* receipt */
    totalPay.textContent = fmt(total);
    appliedInline.textContent = fmt(applied);
    rBase.textContent = fmt(base) + '원';

    rNightRow.hidden = !night;
    rNight.textContent = '+' + fmt(NIGHT_EXTRA) + '원';

    rReserveRow.hidden = !(reserve && reserveDiscount > 0);
    rReserve.textContent = '-' + fmt(reserveDiscount) + '원';

    rApplied.textContent = fmt(applied) + '원';
    rSafety.textContent = fmt(SAFETY_FEE) + '원';
    pickerPay.textContent = fmt(picker) + '원';
    rFee.textContent = fmt(platformFee) + '원';

    reserveNote.hidden = !(reserve && reserveDiscount === 0);
  }

  if (feeRange) {
    feeRange.addEventListener('input', refreshCalc);
    feeRange.addEventListener('change', refreshCalc);

    presets.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const v = parseInt(btn.dataset.fee, 10);
        if (!isNaN(v)) {
          feeRange.value = String(Math.max(MIN_FEE, Math.min(MAX_FEE, v)));
          refreshCalc();
        }
      });
    });

    if (toggleNight) toggleNight.addEventListener('change', refreshCalc);
    if (toggleReserve) toggleReserve.addEventListener('change', refreshCalc);

    refreshCalc();
  }
})();
