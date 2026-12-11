// Весь интерактив сайта. Каждый блок проверяет, что нужные элементы есть на странице.
(function () {
  'use strict';

  // ── Год в футере ──────────────────────────────────────────────────────────
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // ── Профиль на b17.ru в ряду соцсетей (после каждой иконки TikTok) ──────────
  document.querySelectorAll('a[aria-label="TikTok"]').forEach(function (tiktok) {
    var vcard = tiktok.classList.contains('vcard-social');
    var size = vcard ? 36 : 18;
    var link = document.createElement('a');
    link.href = 'https://www.b17.ru/elizarowa_ekaterina/?prt=1407658';
    link.target = '_blank';
    link.rel = 'noopener';
    link.setAttribute('aria-label', 'b17.ru');
    link.className = vcard ? 'vcard-social vcard-social-img' : 'social-img';
    var img = document.createElement('img');
    img.src = 'https://www.b17.ru/img/logo_2022/512_white.png';
    img.width = size;
    img.height = size;
    img.alt = '';
    link.appendChild(img);
    tiktok.insertAdjacentElement('afterend', link);
  });

  // ── Мобильное меню в шапке ────────────────────────────────────────────────
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var hidden = mobileMenu.classList.toggle('hidden');
      menuToggle.setAttribute('aria-expanded', String(!hidden));
    });
  }

  // ── Бургер на главной (мобильная версия) ──────────────────────────────────
  var burger = document.getElementById('burger');
  var burgerMenu = document.getElementById('burger-menu');
  var burgerClose = document.getElementById('burger-close');
  if (burger && burgerMenu) {
    burger.addEventListener('click', function () { burgerMenu.classList.remove('hidden'); });
    if (burgerClose) burgerClose.addEventListener('click', function () { burgerMenu.classList.add('hidden'); });
  }

  // ── Общие правила для <dialog>: закрытие по кнопке и по клику на фон ──────
  function wireDialog(dialog, onClose) {
    dialog.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', function () { dialog.close(); });
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (onClose) onClose();
    });
  }

  function openDialog(dialog) {
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }

  // ── «Записаться» / «Хочу получить» → окно с контактом в Telegram ─────────
  var contact = document.getElementById('contact-dialog');
  if (contact) {
    var title = contact.querySelector('[data-contact-title]');
    var product = contact.querySelector('[data-contact-product]');
    var text = contact.querySelector('[data-contact-text]');
    wireDialog(contact);

    document.querySelectorAll('[data-contact]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var productTitle = btn.getAttribute('data-product');
        if (productTitle) {
          title.textContent = 'Получить материал';
          product.textContent = '«' + productTitle + '»';
          product.classList.remove('hidden');
          text.textContent = 'Чтобы получить материал, напишите мне в Telegram — расскажу, как оплатить и получить его.';
        } else {
          title.textContent = 'Записаться на консультацию';
          product.classList.add('hidden');
          text.textContent = 'Чтобы записаться, напишите мне в Telegram — отвечу и подберём удобное время.';
        }
        if (mobileMenu) mobileMenu.classList.add('hidden');
        openDialog(contact);
      });
    });
  }

  // ── Просмотр дипломов (страница «Обо мне») ────────────────────────────────
  var diploma = document.getElementById('diploma-dialog');
  if (diploma) {
    var diplomaImg = diploma.querySelector('[data-diploma-img]');
    wireDialog(diploma, function () { diplomaImg.removeAttribute('src'); });

    document.querySelectorAll('[data-diploma]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        diplomaImg.src = btn.getAttribute('data-diploma');
        openDialog(diploma);
      });
    });
  }

  // ── Оглавление с подсветкой текущего раздела (страница «Обо мне») ────────
  var desktopLinks = document.querySelectorAll('[data-toc-link]');
  var mobileLinks = document.querySelectorAll('[data-toc-mobile-link]');
  if ((desktopLinks.length || mobileLinks.length) && 'IntersectionObserver' in window) {
    var activate = function (href) {
      desktopLinks.forEach(function (l) {
        var active = l.getAttribute('href') === href;
        l.classList.toggle('text-beige-700', active);
        l.classList.toggle('font-medium', active);
        l.classList.toggle('text-gray-400', !active);
      });
      mobileLinks.forEach(function (l) {
        var active = l.getAttribute('href') === href;
        l.classList.toggle('bg-beige-100', active);
        l.classList.toggle('text-beige-700', active);
        l.classList.toggle('font-medium', active);
        l.classList.toggle('text-gray-500', !active);
        if (active && l.offsetParent !== null) {
          l.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) activate('#' + entry.target.id);
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    // Разделы берутся из самих ссылок меню: новый пункт подсвечивается без правки скрипта.
    var tocIds = {};
    [desktopLinks, mobileLinks].forEach(function (list) {
      list.forEach(function (l) { tocIds[l.getAttribute('href').slice(1)] = true; });
    });
    Object.keys(tocIds).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    activate('#about');
  }

  // ── Видео-виджет в углу (страница «Обо мне») ─────────────────────────────
  var vwWrapper = document.getElementById('vw-wrapper');
  var vwContainer = document.getElementById('vw-container');
  var vwVideo = document.getElementById('vw-video');
  var vwClose = document.getElementById('vw-close');
  var vwIconClose = document.getElementById('vw-icon-close');
  var vwIconCollapse = document.getElementById('vw-icon-collapse');
  if (vwWrapper && vwContainer && vwVideo && vwClose) {
    var expanded = false;

    var collapse = function () {
      expanded = false;
      vwContainer.classList.remove('is-expanded');
      vwVideo.muted = true;
      vwVideo.loop = true;
      vwVideo.play();
      vwIconClose.classList.remove('hidden');
      vwIconCollapse.classList.add('hidden');
    };

    var expand = function () {
      expanded = true;
      vwContainer.classList.add('is-expanded');
      vwVideo.muted = false;
      vwVideo.loop = false;
      vwVideo.currentTime = 0;
      vwVideo.play();
      vwIconClose.classList.add('hidden');
      vwIconCollapse.classList.remove('hidden');
    };

    vwContainer.addEventListener('click', function (e) {
      if (vwClose.contains(e.target)) return;
      if (expanded) collapse(); else expand();
    });

    vwClose.addEventListener('click', function () {
      if (expanded) {
        collapse();
      } else {
        vwVideo.pause();
        vwWrapper.classList.add('hidden');
      }
    });
  }

  // ── Calendly → событие в GTM при успешной записи (лендинг /podrostki) ────
  if (document.querySelector('.calendly-inline-widget, [data-calendly]')) {
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://calendly.com') return;
      var data = e.data;
      // Календарь сообщает высоту своей страницы — растягиваем окно, чтобы внутри не было прокрутки
      if (data && data.event === 'calendly.page_height' && data.payload) {
        var h = parseInt(data.payload.height, 10);
        var box = document.querySelector('.calendly-inline-widget, [data-calendly]');
        if (h > 300 && box) box.style.height = h + 'px';
      }
      if (data && data.event === 'calendly.event_scheduled') {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'calendly_booking',
          calendly_event_name: (data.payload && data.payload.event_type && data.payload.event_type.name) || '',
        });
      }
    });
  }
})();

// Визитка: переворот по нажатию
(function () {
  var card = document.querySelector('[data-vcard]');
  if (!card) return;
  var btn = card.querySelector('[data-vcard-flip]');
  btn.addEventListener('click', function () {
    var flipped = card.classList.toggle('is-flipped');
    btn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  });
})();

// Визитка: параллакс фона (мышь на компьютере, прокрутка и наклон на телефоне)
(function () {
  var bg = document.querySelector('[data-parallax]');
  if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var layers = Array.prototype.map.call(bg.querySelectorAll('[data-depth]'), function (el) {
    return { el: el, depth: parseFloat(el.getAttribute('data-depth')) || 0 };
  });
  var tx = 0, ty = 0, x = 0, y = 0, ticking = false;
  function frame() {
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    var sy = window.scrollY || 0;
    layers.forEach(function (l) {
      l.el.style.transform = 'translate3d(' + (x * l.depth * 40).toFixed(1) + 'px,' +
        (y * l.depth * 40 - sy * l.depth * 0.25).toFixed(1) + 'px,0)';
    });
    if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) { requestAnimationFrame(frame); } else { ticking = false; }
  }
  function kick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / window.innerWidth - 0.5) * -2;
    ty = (e.clientY / window.innerHeight - 0.5) * -2;
    kick();
  }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30)) * -1;
    ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * -1;
    kick();
  }, { passive: true });
  window.addEventListener('scroll', kick, { passive: true });
  kick();
})();

// Календарь записи на странице ([data-calendly]): грузим Calendly, только когда до него доскроллили
(function () {
  var box = document.querySelector('[data-calendly]');
  if (!box) return;
  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onload = function () {
      var url = box.getAttribute('data-calendly');
      window.Calendly.initInlineWidget({ url: url + (url.indexOf('?') < 0 ? '?' : '&') + 'hide_gdpr_banner=1', parentElement: box });
    };
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
    }, { rootMargin: '800px 0px' });
    io.observe(box);
  } else {
    load();
  }
  if (location.hash === '#zapis') load();
  window.addEventListener('hashchange', function () { if (location.hash === '#zapis') load(); });
})();
