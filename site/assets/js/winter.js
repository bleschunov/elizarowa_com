/*
 * Новогоднее оформление визитки: еловая гирлянда, шары и снег.
 * Включается само с 1 ноября по 31 января, в остальное время ничего не делает.
 * Подключение на каждой странице: <script src="/assets/js/winter.js" defer></script>, стили — в site.css.
 * Страница со шапкой (fixed или sticky) сдвигается вниз, гирлянда висит над шапкой и уходит при прокрутке;
 * шары не опускаются ниже верха шапки. Без шапки (визитка, лендинг) просто добавляется отступ сверху.
 * Основано на winter.js с b8v.dev. Еловая ветка: «Fir branch with cones» (OlKu, Openclipart, CC0).
 */
(function () {
  var now = new Date(), m = now.getMonth();
  if (!(m === 10 || m === 11 || m === 0)) return;

  document.documentElement.classList.add('winter');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FIR = '/images/fir-branch.svg';

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function stemY(x) { return 22 + Math.sin(x / 95) * 4; }

  /* Еловая гирлянда */
  function drawGarland(box, W) {
    var r = rng(5), mobile = W < 640;
    var w = mobile ? 230 : 300, step = mobile ? 135 : 175, baseTop = mobile ? 58 : 74;
    box.innerHTML = '';
    for (var x = -w * 0.45, i = 0; x < W; x += step * (0.85 + r() * 0.3), i++) {
      var img = new Image();
      img.src = FIR; img.alt = ''; img.width = w;
      img.style.left = x.toFixed(0) + 'px';
      img.style.top = (-baseTop - r() * 12).toFixed(0) + 'px';
      img.style.transform = 'scaleX(' + (i % 2 ? -1 : 1) + ') rotate(' + (r() * 10 - 5).toFixed(1) + 'deg)';
      img.style.zIndex = 1 + (i % 3);
      box.appendChild(img);
    }
  }

  /* Шары в цветах сайта: малиновый, золотой, зелёный, и огоньки-лампочки */
  var LIMIT = Infinity; // нижняя граница для шаров (верх шапки)

  function drawBaubles(svg, W) {
    var mobile = W < 640, k = mobile ? 0.7 : 1;
    svg.setAttribute('width', W);
    svg.setAttribute('viewBox', '0 0 ' + W + ' 170');
    var out = '<defs>' +
      '<radialGradient id="w-crimson" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#f28aa0"/><stop offset=".45" stop-color="#b8304f"/><stop offset="1" stop-color="#6e1428"/></radialGradient>' +
      '<radialGradient id="w-gold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe2a3"/><stop offset=".45" stop-color="#d99a3c"/><stop offset="1" stop-color="#8a5a16"/></radialGradient>' +
      '<radialGradient id="w-green" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#a9d49b"/><stop offset=".45" stop-color="#4f8a45"/><stop offset="1" stop-color="#1f4a1c"/></radialGradient>' +
      '<radialGradient id="w-glow"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".9"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    var r = rng(21), colors = ['crimson', 'gold', 'green'], gap = mobile ? 34 : 52, prev = -1, i = 0;
    for (var x = 16 + r() * 10; x < W - 10; x += gap * (0.75 + r() * 0.5), i++) {
      var xi = Math.round(x), y0 = stemY(xi) + 3;
      if (i % 3 === 1) { // огонёк гирлянды
        out += '<circle class="w-light" data-delay="' + (r() * 3).toFixed(2) + '" cx="' + xi + '" cy="' + (y0 + 4) + '" r="' + (9 * k).toFixed(1) + '" fill="url(#w-glow)"/>';
        continue;
      }
      var c; do { c = colors[Math.floor(r() * 3)]; } while (c === prev); prev = c;
      var L = (30 + r() * 44) * k, rad = (8 + r() * 6) * k;
      if (y0 + L + 5 + 2 * rad > LIMIT) { L = LIMIT - y0 - 5 - 2 * rad; if (L < 6) continue; }
      var cy = y0 + L + 5 + rad;
      out += '<g class="w-ornament" data-ox="' + xi + '" data-oy="' + y0 + '" data-dur="' + (4 + (i % 3) * 1.1).toFixed(1) +
        '" data-delay="-' + (i * 0.7).toFixed(1) + '" data-amp="' + (6 - Math.min(L, 80) / 25).toFixed(1) + '">' +
        '<line x1="' + xi + '" y1="' + y0 + '" x2="' + xi + '" y2="' + (y0 + L + 1) + '" stroke="#8a8f98" stroke-width="1"/>' +
        '<rect x="' + (xi - 3.5 * k) + '" y="' + (y0 + L) + '" width="' + (7 * k) + '" height="' + (6 * k) + '" rx="1" fill="#c9b48a"/>' +
        '<circle cx="' + xi + '" cy="' + cy + '" r="' + rad + '" fill="url(#w-' + c + ')"/>' +
        '<ellipse cx="' + (xi - rad * 0.35) + '" cy="' + (cy - rad * 0.4) + '" rx="' + (rad * 0.22) + '" ry="' + (rad * 0.13) +
        '" fill="#fff" opacity=".7" transform="rotate(-30 ' + (xi - rad * 0.35) + ' ' + (cy - rad * 0.4) + ')"/></g>';
    }
    svg.innerHTML = out;
    Array.prototype.forEach.call(svg.querySelectorAll('.w-ornament'), function (g) {
      g.style.transformOrigin = g.dataset.ox + 'px ' + g.dataset.oy + 'px';
      g.style.setProperty('--dur', g.dataset.dur + 's');
      g.style.setProperty('--delay', g.dataset.delay + 's');
      g.style.setProperty('--amp', g.dataset.amp + 'deg');
    });
    Array.prototype.forEach.call(svg.querySelectorAll('.w-light'), function (c) {
      c.style.animationDelay = '-' + c.dataset.delay + 's';
    });
  }

  /* Снег */
  function startSnow(cv) {
    var ctx = cv.getContext('2d'), flakes = [], W = 0, H = 0;
    function flake(anywhere) {
      var z = Math.random();
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -20, z: z, size: 1 + z * 2.6,
        vy: 0.25 + z * 0.9, amp: 0.3 + Math.random() * 0.8, ph: Math.random() * Math.PI * 2, a: 0.45 + z * 0.5 };
    }
    function draw(move) {
      ctx.clearRect(0, 0, W, H);
      for (var j = 0; j < flakes.length; j++) {
        var f = flakes[j];
        if (move) {
          f.y += f.vy; f.ph += 0.012; f.x += Math.sin(f.ph) * f.amp * 0.4;
          if (f.y > H + 20) flakes[j] = f = flake(false);
        }
        ctx.fillStyle = 'rgba(160, 178, 200, ' + f.a + ')';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = [];
      for (var n = Math.round(W * H / 9000); n > 0; n--) flakes.push(flake(true));
      if (reduce) draw(false);
    }
    var running = false;
    function loop() { if (!running) return; draw(true); requestAnimationFrame(loop); }
    resize();
    return {
      resize: resize,
      set: function (on) {
        cv.hidden = !on;
        if (on && !reduce && !running) { running = true; requestAnimationFrame(loop); }
        if (!on) running = false;
      }
    };
  }

  /* Кнопка «снег вкл/выкл»: в шапке, а на страницах без шапки — в углу экрана. Выбор запоминается. */
  var SNOW_KEY = 'elizarowa-snow';
  function snowWanted() { try { return localStorage.getItem(SNOW_KEY) !== 'off'; } catch (e) { return true; } }
  function addSnowToggle(header, snow) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-snow-toggle' + (header ? '' : ' w-snow-toggle--float');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3 9.5l3.3.9-.9 3.3M21 14.5l-3.3-.9.9-3.3M3 14.5l3.3-.9-.9-3.3M21 9.5l-3.3.9.9 3.3"/>' +
      '<path class="w-snow-off" d="M3 3l18 18"/></svg>';
    function render(on) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Выключить снег' : 'Включить снег');
      btn.title = on ? 'Выключить снег' : 'Включить снег';
      btn.classList.toggle('is-off', !on);
    }
    btn.addEventListener('click', function () {
      var on = btn.classList.contains('is-off');
      try { localStorage.setItem(SNOW_KEY, on ? 'on' : 'off'); } catch (e) {}
      snow.set(on);
      render(on);
    });
    render(snowWanted());
    var row = header && (header.querySelector('.lp-top__row') || header.firstElementChild);
    var toggle = row && row.querySelector('#menu-toggle, .lp-btn');
    if (toggle && toggle.parentNode === row) row.insertBefore(btn, toggle);
    else if (row) row.appendChild(btn);
    else document.body.appendChild(btn);
  }

  function mount() {
    var root = document.documentElement;
    var header = document.querySelector('body > header');
    var fixed = header && getComputedStyle(header).position === 'fixed';
    root.classList.add(header ? 'winter-header' : 'winter-plain');
    function offset() { return parseFloat(getComputedStyle(document.body).paddingTop) || 0; }
    function placeHeader() {
      if (fixed) root.style.setProperty('--w-top', Math.max(0, offset() - window.scrollY) + 'px');
    }

    var xmas = document.createElement('div');
    xmas.className = 'xmas';
    xmas.setAttribute('aria-hidden', 'true');
    xmas.innerHTML = '<svg class="ornaments" height="170"></svg><div class="branches"></div>';
    // Страховка: если браузер взял старую копию site.css без новогодних стилей — ничего не рисуем
    document.body.prepend(xmas);
    if (getComputedStyle(xmas).position !== 'absolute') {
      xmas.remove();
      root.classList.remove('winter', 'winter-header', 'winter-plain');
      return;
    }
    if (header) xmas.style.zIndex = Math.max(0, (parseInt(getComputedStyle(header).zIndex, 10) || 1) - 1);

    var cv = document.createElement('canvas');
    cv.id = 'w-snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);

    // Снежная шапка на визитке
    Array.prototype.forEach.call(document.querySelectorAll('.vcard'), function (card) {
      card.insertAdjacentHTML('afterbegin',
        '<svg class="w-drift" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">' +
        '<path fill="#fff" d="M0 10 L0 6 C6 2 14 2 20 5 C28 1 40 1 48 5 C56 2 66 3 72 6 C80 2 92 0 102 4 C112 1 122 2 130 5 C138 2 150 1 160 5 C168 2 178 3 186 5 C192 3 198 4 200 6 L200 10 Z"/></svg>');
    });

    var svg = xmas.querySelector('.ornaments'), box = xmas.querySelector('.branches');
    var snow = startSnow(cv);
    snow.set(snowWanted());
    addSnowToggle(header, snow);
    function layout() {
      var W = document.documentElement.clientWidth;
      LIMIT = header ? offset() - 4 : Infinity;
      drawGarland(box, W); drawBaubles(svg, W); placeHeader();
    }
    layout();
    if (fixed) window.addEventListener('scroll', placeHeader, { passive: true });
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { layout(); snow.resize(); }, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
