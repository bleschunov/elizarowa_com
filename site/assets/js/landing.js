// Лендинг /vstrecha.
// 1. Переносит UTM-метки из адреса страницы в Calendly, чтобы в Calendly было видно,
//    откуда пришёл человек (бот, YouTube, PDF…). Без меток: utm_source=site, utm_content=landing.
// 2. Загружает виджет Calendly, только когда блок записи близко к экрану.
// 3. Отправляет в dataLayer (GTM) события: клик по кнопке записи, выбор времени, запись.
(function () {
  var dl = (window.dataLayer = window.dataLayer || []);
  var page = new URLSearchParams(location.search);
  var utm = new URLSearchParams();
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
    if (page.get(k)) utm.set(k, page.get(k));
  });
  if (!utm.has('utm_source')) utm.set('utm_source', 'site');
  if (!utm.has('utm_content')) utm.set('utm_content', 'landing');
  if (!utm.has('utm_campaign')) utm.set('utm_campaign', 'vstrecha');

  function calendlyUrl(base, extra) {
    var u = new URL(base);
    utm.forEach(function (v, k) { u.searchParams.set(k, v); });
    if (extra) Object.keys(extra).forEach(function (k) { u.searchParams.set(k, extra[k]); });
    return u.toString();
  }

  document.querySelectorAll('a[data-calendly-link]').forEach(function (a) {
    a.href = calendlyUrl(a.href);
  });

  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      dl.push({ event: 'landing_cta', cta: a.getAttribute('data-cta') });
    });
  });

  var box = document.getElementById('calendly');
  if (!box) return;
  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.src = 'https://assets.calendly.com/assets/external/widget.js';
    s.async = true;
    s.onload = function () {
      window.Calendly.initInlineWidget({
        url: calendlyUrl(box.getAttribute('data-calendly'), { hide_gdpr_banner: '1' }),
        parentElement: box,
      });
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

  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    // Календарь сообщает высоту своей страницы — растягиваем окно, чтобы внутри не было прокрутки
    if (e.data.event === 'calendly.page_height' && e.data.payload) {
      var h = parseInt(e.data.payload.height, 10);
      if (h > 300) box.style.height = h + 'px';
    }
    if (e.data.event === 'calendly.date_and_time_selected') dl.push({ event: 'calendly_time_selected' });
    if (e.data.event === 'calendly.event_scheduled') {
      dl.push({ event: 'calendly_booked', utm_source: utm.get('utm_source'), utm_content: utm.get('utm_content') });
    }
  });
})();
