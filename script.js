/**
 * Хуторок — interactions
 * - mobile nav
 * - sticky header
 * - modal (lead / policy / video)
 * - lead form validation + submission (mailto fallback)
 * - phone formatting
 * - scroll to top + mobile CTA
 * - FAQ accordion
 * - urgency date
 */
(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  var toTop = document.getElementById('to-top');
  var mobileCta = document.getElementById('mobile-cta');

  /* -------------------- Header / nav -------------------- */
  function updateHeader() {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu on nav link click
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!mainNav.classList.contains('is-open')) return;
      if (header && header.contains(e.target)) return;
      mainNav.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  }

  // Smooth anchor offset for fixed header
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      // Let modal links be handled by modal logic
      if (anchor.classList.contains('js-open-modal')) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      // update hash without jump
      history.pushState(null, '', id);
    });
  });

  /* -------------------- Scroll to top & mobile CTA -------------------- */
  function handleScrollUi() {
    var y = window.scrollY;
    if (toTop) {
      toTop.classList.toggle('is-visible', y > 700);
    }
    if (mobileCta) {
      // show after hero, hide near form/contacts/footer
      var show = y > 600;
      var form = document.getElementById('lead');
      var contacts = document.getElementById('contacts');
      var footer = document.querySelector('.site-footer');
      [form, contacts, footer].forEach(function (el) {
        if (!el) return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 80) show = false;
      });
      // also hide when modal open
      if (document.body.classList.contains('modal-open')) show = false;
      mobileCta.classList.toggle('is-visible', show);
    }
  }
  window.addEventListener('scroll', handleScrollUi, { passive: true });
  window.addEventListener('resize', handleScrollUi);
  handleScrollUi();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* -------------------- Modals -------------------- */
  var openModals = [];

  function openModal(modal) {
    if (!modal) return;
    openModals.push(modal);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    handleScrollUi();
    // focus first focusable
    var focusable = modal.querySelector('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
    if (focusable) focusable.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    openModals = openModals.filter(function (m) { return m !== modal; });
    if (openModals.length === 0) {
      document.body.classList.remove('modal-open');
      handleScrollUi();
    }
    // stop video if video modal
    if (modal.id === 'video-modal') {
      var frame = document.getElementById('video-frame');
      if (frame) frame.src = '';
    }
  }

  function closeAllModals() {
    openModals.slice().forEach(closeModal);
  }

  // Generic overlay/close handlers
  document.querySelectorAll('.modal').forEach(function (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target && e.target.classList.contains('modal-overlay')) {
        closeModal(modal);
      }
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openModals.length > 0) {
      closeModal(openModals[openModals.length - 1]);
    }
  });

  // Lead modal
  var leadModal = document.getElementById('lead-modal');
  var modalOverlay = document.getElementById('modal-overlay');
  var modalClose = document.getElementById('modal-close');
  var modalSource = document.getElementById('modal-source');
  var modalInterest = document.getElementById('modal-interest');
  var modalTitle = document.getElementById('modal-title');
  var modalSub = document.getElementById('modal-sub');
  var modalSubmitBtn = document.getElementById('modal-submit-btn');
  var modalMicro = document.getElementById('modal-microtext');

  function setModalContext(source, interest) {
    if (modalSource) modalSource.value = source || 'Модальное окно';
    if (modalInterest) modalInterest.value = interest || '';

    // Tailor copy slightly by intent
    var s = (source || '').toLowerCase();
    if (s.indexOf('ипотек') !== -1 || (interest || '').toLowerCase().indexOf('ипотек') !== -1) {
      if (modalTitle) modalTitle.textContent = 'Получите консультацию по ипотеке';
      if (modalSub) modalSub.textContent = 'Оставьте контакты — специалист подберёт программу (семейная, стандартная, с сертификатом) и объяснит шаги.';
      if (modalSubmitBtn) modalSubmitBtn.textContent = 'Получить консультацию';
      if (modalMicro) modalMicro.textContent = 'Специалист подберёт программу под вашу ситуацию. Без скрытых комиссий.';
    } else if (s.indexOf('подобрать') !== -1) {
      if (modalTitle) modalTitle.textContent = 'Подберём участок и дом под ваш бюджет';
      if (modalSub) modalSub.textContent = 'Оставьте контакты — менеджер уточнит пожелания, предложит подходящие варианты и согласует просмотр.';
      if (modalSubmitBtn) modalSubmitBtn.textContent = 'Подобрать участок';
      if (modalMicro) modalMicro.textContent = 'Бесплатная консультация, подбор под ваш бюджет и требования. Ни к чему не обязывает.';
    } else {
      if (modalTitle) modalTitle.textContent = 'Запишитесь на просмотр посёлка';
      if (modalSub) modalSub.textContent = 'Оставьте контакты — менеджер свяжется с вами, чтобы согласовать удобное время экскурсии и ответить на вопросы.';
      if (modalSubmitBtn) modalSubmitBtn.textContent = 'Записаться на просмотр';
      if (modalMicro) modalMicro.textContent = 'Экскурсия по посёлку, показ презентационного дома, ответы на все вопросы. Занимает 1–1,5 часа.';
    }
  }

  document.querySelectorAll('.js-open-modal').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var source = el.getAttribute('data-source') || el.textContent.trim() || 'Кнопка на сайте';
      var interest = el.getAttribute('data-interest') || '';
      setModalContext(source, interest);
      openModal(leadModal);
    });
  });

  if (modalClose) modalClose.addEventListener('click', function () { closeModal(leadModal); });

  // Policy modal
  var policyModal = document.getElementById('policy-modal');
  var policyClose = document.getElementById('policy-close');
  var policyLinkInline = document.getElementById('policy-link-inline');
  var policyLinkFooter = document.getElementById('policy-link-footer');

  function openPolicy(e) {
    if (e) e.preventDefault();
    openModal(policyModal);
  }
  if (policyLinkInline) policyLinkInline.addEventListener('click', openPolicy);
  if (policyLinkFooter) policyLinkFooter.addEventListener('click', openPolicy);
  if (policyClose) policyClose.addEventListener('click', function () { closeModal(policyModal); });

  // Video modal
  var videoModal = document.getElementById('video-modal');
  var videoClose = document.getElementById('video-close');
  var videoFrame = document.getElementById('video-frame');
  var videoPlayBtn = document.getElementById('video-play-btn');

  if (videoPlayBtn) {
    videoPlayBtn.addEventListener('click', function () {
      var src = videoPlayBtn.getAttribute('data-video');
      if (src && src.trim()) {
        if (videoFrame) videoFrame.src = src;
        openModal(videoModal);
      } else {
        // No video file connected yet: capture lead instead.
        setModalContext('Видеоотзыв — запрос материалов', 'Видеоотзыв / материалы посёлка');
        if (modalTitle) modalTitle.textContent = 'Пришлём видеоотзывы и материалы по посёлку';
        if (modalSub) modalSub.textContent = 'Оставьте контакты — менеджер отправит видеоотзывы собственников, презентацию и ответит на вопросы.';
        if (modalSubmitBtn) modalSubmitBtn.textContent = 'Получить материалы';
        if (modalMicro) modalMicro.textContent = 'Пришлём материалы и при желании согласуем удобное время просмотра.';
        openModal(leadModal);
      }
    });
  }
  if (videoClose) videoClose.addEventListener('click', function () { closeModal(videoModal); });
  /* -------------------- Phone formatting -------------------- */
  function formatPhoneValue(value) {
    var digits = value.replace(/\D/g, '');
    if (!digits) return '';
    // normalize leading 8/7
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);

    var res = '+7';
    if (digits.length > 1) res += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) res += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) res += '-' + digits.slice(7, 9);
    if (digits.length >= 9) res += '-' + digits.slice(9, 11);
    return res;
  }

  function attachPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', function (e) {
      var old = input.value;
      var formatted = formatPhoneValue(old);
      input.value = formatted;
    });
    input.addEventListener('focus', function () {
      if (!input.value.trim()) input.value = '+7 (';
    });
    input.addEventListener('blur', function () {
      if (input.value.trim() === '+7 (' || input.value.trim() === '+7') input.value = '';
    });
  }

  attachPhoneMask(document.getElementById('lead-phone'));
  attachPhoneMask(document.getElementById('modal-phone'));

  /* -------------------- Form validation & submission -------------------- */
  function normalizePhoneDigits(value) {
    return (value || '').replace(/\D/g, '');
  }

  function validateLeadForm(form, opts) {
    var nameInput = form.querySelector('[name="name"]');
    var phoneInput = form.querySelector('[name="phone"]');
    var nameErr = opts.nameErr;
    var phoneErr = opts.phoneErr;
    var status = opts.status;
    var ok = true;

    if (status) { status.textContent = ''; status.classList.remove('is-error'); }
    if (nameErr) nameErr.textContent = '';
    if (phoneErr) phoneErr.textContent = '';
    if (nameInput) nameInput.classList.remove('has-error');
    if (phoneInput) phoneInput.classList.remove('has-error');

    var nameVal = (nameInput ? nameInput.value : '').trim();
    var phoneVal = (phoneInput ? phoneInput.value : '').trim();
    var digits = normalizePhoneDigits(phoneVal);

    if (nameVal.length < 2) {
      ok = false;
      if (nameErr) nameErr.textContent = 'Пожалуйста, укажите ваше имя.';
      if (nameInput) nameInput.classList.add('has-error');
    }
    if (digits.length < 11) {
      ok = false;
      if (phoneErr) phoneErr.textContent = 'Введите корректный номер телефона.';
      if (phoneInput) phoneInput.classList.add('has-error');
    }

    return { ok: ok, name: nameVal, phone: phoneVal };
  }

  // === Google Sheets integration ===
  // 1) Создайте Google Таблицу и откройте: Расширения → Apps Script
  // 2) Вставьте код из файла google-apps-script.js (в папке site) и сохраните
  // 3) Нажмите Deploy → New deployment → тип: Web app
  //    Execute as: Me, Who has access: Anyone
  // 4) Скопируйте URL (https://script.google.com/macros/s/.../exec) и вставьте ниже
  var GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwqw3wL1ORbPEMJLpYbzIS9N2PkyKceWD0VdMYSMxoqvo9jCdXzA2dEcNoR95EFM7z1iQ/exec'; // <-- вставьте сюда URL веб-приложения Google Apps Script

  function submitLeadForm(form, opts) {
    var v = validateLeadForm(form, opts);
    if (!v.ok) return;

    var source = (form.querySelector('[name="source"]') || {}).value || 'Сайт';
    var interest = (form.querySelector('[name="interest"]') || {}).value || '';
    var comment = ((form.querySelector('[name="comment"]') || {}).value || '').trim();

    var payload = {
      timestamp: new Date().toLocaleString('ru-RU'),
      name: v.name,
      phone: v.phone,
      interest: interest || '-',
      source: source,
      comment: comment || '-',
      page: window.location.href
    };

    var btn = form.querySelector('button[type="submit"]');
    var originalBtnText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.dataset.originalText = originalBtnText;
      btn.textContent = 'Отправляем...';
    }
    if (opts.status) {
      opts.status.classList.remove('is-error');
      opts.status.textContent = 'Отправляем заявку...';
    }

    function onSuccess() {
      if (opts.status) {
        opts.status.classList.remove('is-error');
        opts.status.textContent = 'Спасибо! Заявка отправлена. Мы свяжемся с вами в ближайшее время.';
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = btn.dataset.originalText || originalBtnText || 'Отправить';
      }
      form.reset();
      var src = form.querySelector('[name="source"]');
      if (src && opts.defaultSource) src.value = opts.defaultSource;
      var intr = form.querySelector('[name="interest"]');
      if (intr) intr.value = '';
    }

    function onMailtoFallback() {
      var subject = 'Заявка с сайта «Хуторок»';
      var bodyLines = [
        'Новая заявка с сайта «Хуторок»',
        '',
        'Имя: ' + v.name,
        'Телефон: ' + v.phone,
        'Интерес: ' + (interest || '—'),
        'Источник: ' + source,
        'Комментарий: ' + (comment || '—'),
        '',
        'Страница: ' + window.location.href,
        'Время: ' + payload.timestamp
      ];
      var mailto = 'mailto:sales@hutorok-krd.ru'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(bodyLines.join('\n'));

      if (opts.status) {
        opts.status.classList.remove('is-error');
        opts.status.textContent = 'Открываем почту для отправки заявки. Если письмо не открылось, позвоните: +7 (861) 200-55-44.';
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = btn.dataset.originalText || originalBtnText || 'Отправить';
      }
      window.location.href = mailto;
    }

    if (!GOOGLE_SHEET_URL) {
      // URL не настроен — используем mailto как запасной вариант
      onMailtoFallback();
      return;
    }

    fetch(GOOGLE_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () {
      // no-cors возвращает opaque-ответ, считаем отправку успешной
      onSuccess();
    }).catch(function () {
      if (opts.status) {
        opts.status.classList.add('is-error');
        opts.status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните: +7 (861) 200-55-44.';
      }
      if (btn) {
        btn.disabled = false;
        btn.textContent = btn.dataset.originalText || originalBtnText || 'Отправить';
      }
    });
  }

  var leadForm = document.getElementById('lead-form');
  if (leadForm) {
    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      submitLeadForm(leadForm, {
        nameErr: document.getElementById('err-name'),
        phoneErr: document.getElementById('err-phone'),
        status: document.getElementById('form-status'),
        defaultSource: 'Форма на странице'
      });
    });
  }

  var modalForm = document.getElementById('modal-form');
  if (modalForm) {
    modalForm.addEventListener('submit', function (e) {
      e.preventDefault();
      submitLeadForm(modalForm, {
        nameErr: document.getElementById('modal-err-name'),
        phoneErr: document.getElementById('modal-err-phone'),
        status: document.getElementById('modal-status'),
        defaultSource: 'Модальное окно'
      });
    });
  }

  /* -------------------- FAQ accordion -------------------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var answer = item ? item.querySelector('.faq-answer') : null;
      if (!item || !answer) return;
      var isOpen = item.classList.contains('is-open');

      // close others
      document.querySelectorAll('.faq-item.is-open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('is-open');
        var b = other.querySelector('.faq-question');
        var a = other.querySelector('.faq-answer');
        if (b) b.setAttribute('aria-expanded', 'false');
        if (a) a.style.maxHeight = '0px';
      });

      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? (answer.scrollHeight + 'px') : '0px';
    });
  });

  // Open FAQ item from hash (e.g. faq.html#q-ipoteka)
  function openFaqFromHash() {
    if (!window.location.hash) return;
    var id = window.location.hash.slice(1);
    var target = document.getElementById(id);
    if (!target || !target.classList.contains('faq-item')) return;
    var btn = target.querySelector('.faq-question');
    var answer = target.querySelector('.faq-answer');
    if (btn && answer) {
      target.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = answer.scrollHeight + 'px';
      setTimeout(function () {
        var top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
        window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      }, 50);
    }
  }
  window.addEventListener('load', openFaqFromHash);

  /* -------------------- Urgency date -------------------- */
  (function setUrgencyDate() {
    var el = document.getElementById('urgency-date');
    if (!el) return;
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth() + 1, 0); // end of current month
    // if less than 5 days left, show next month end
    var diffDays = Math.round((end - now) / (1000 * 60 * 60 * 24));
    if (diffDays < 5) {
      end = new Date(now.getFullYear(), now.getMonth() + 2, 0);
    }
    var months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
    el.textContent = end.getDate() + ' ' + months[end.getMonth()] + ' ' + end.getFullYear();
  })();

})();



