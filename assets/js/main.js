/* VK Tours & Travels — landing page script
   All editable content comes from /content.json (edited in /admin). */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = null; // content

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function get(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (/^(https?:|mailto:|tel:|assets\/|\.\/|\/)/i.test(u) || /^[\w\-./]+$/.test(u)) return u;
    return '';
  }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 3600);
  }

  /* ---------------- icons ---------------- */
  var ICON = {
    check: '<path d="m5 12 5 5L20 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    winter: '<path d="M12 2v20M4.9 6l14.2 12M4.9 18 19.1 6"/><path d="m9 3.5 3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/>',
    summer: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    monsoon: '<path d="M7 15a5 5 0 1 1 1.5-9.8A6 6 0 0 1 20 9a4 4 0 0 1-1 6"/><path d="m9 18-1 3M13 18l-1 3M17 18l-1 3"/>',
    festive: '<path d="M12 3c2 3 3 4.5 3 6.5a3 3 0 0 1-6 0C9 7.5 10 6 12 3z"/><path d="M4 15h16l-2 5H6z"/>',
    permit: '<path d="M9 4H5a1 1 0 0 0-1 1v15l4-2 4 2 4-2 4 2V5a1 1 0 0 0-1-1h-4"/><path d="M9 4a3 3 0 0 0 6 0"/><path d="m9 12 2 2 4-4"/>',
    clean: '<path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/><path d="m9 12 2 2 4-4"/>',
    driver: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V21M9.6 11.2 3.4 9.5M14.4 11.2l6.2-1.7"/>',
    price: '<path d="M7 5h10M7 9h10M10 5c3 0 5 1.5 5 4s-2 4-5 4H8l7 7"/>'
  };
  function svg(name, extra) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '>' + (ICON[name] || '') + '</svg>'; }
  var WHY_ICONS = ['permit', 'clean', 'driver', 'price'];

  // simple line-art vehicles for fleet items without a photo
  var ART = {
    bus: '<svg class="art" viewBox="0 0 320 150" aria-hidden="true"><rect class="body" x="12" y="14" width="294" height="104" rx="16" stroke-width="3"/><rect class="win" x="30" y="28" width="40" height="38" rx="6" stroke-width="2.5"/><rect class="win" x="78" y="28" width="40" height="38" rx="6" stroke-width="2.5"/><rect class="win" x="126" y="28" width="40" height="38" rx="6" stroke-width="2.5"/><rect class="win" x="174" y="28" width="40" height="38" rx="6" stroke-width="2.5"/><rect class="win" x="222" y="28" width="30" height="74" rx="5" stroke-width="2.5"/><path class="win" d="M262 28h26a8 8 0 0 1 8 8v30h-34z" stroke-width="2.5"/><rect class="stripe" x="14" y="78" width="200" height="6"/><rect class="light" x="294" y="96" width="10" height="8" rx="2"/><circle class="tyre" cx="70" cy="120" r="19"/><circle class="hub" cx="70" cy="120" r="7"/><circle class="tyre" cx="250" cy="120" r="19"/><circle class="hub" cx="250" cy="120" r="7"/></svg>',
    cab: '<svg class="art" viewBox="0 0 320 150" aria-hidden="true"><path class="body" d="M22 100V84c0-8 4-13 12-15l34-8 34-30c6-5 12-7 20-7h70c9 0 16 3 22 9l28 28 46 8c9 2 14 8 14 17v14c0 6-4 10-10 10H32c-6 0-10-4-10-10z" stroke-width="3"/><path class="win" d="M108 58l24-22c3-3 6-4 10-4h28v26z" stroke-width="2.5"/><path class="win" d="M180 32h22c5 0 9 2 12 5l20 21h-54z" stroke-width="2.5"/><rect class="stripe" x="40" y="80" width="240" height="5"/><rect class="light" x="290" y="86" width="12" height="7" rx="2"/><circle class="tyre" cx="86" cy="112" r="20"/><circle class="hub" cx="86" cy="112" r="7.5"/><circle class="tyre" cx="248" cy="112" r="20"/><circle class="hub" cx="248" cy="112" r="7.5"/></svg>'
  };
  function artFor(name) { return /cab|car|sedan|suv/i.test(name) ? ART.cab : ART.bus; }

  /* ---------------- theme ---------------- */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('vk-theme', t); } catch (e) {}
    var b = $('#themeToggle');
    if (b) b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  $('#themeToggle').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme');
    setTheme(cur === 'dark' ? 'light' : 'dark');
  });
  setTheme(document.documentElement.getAttribute('data-theme') || 'light');

  /* ---------------- nav ---------------- */
  var nav = $('#nav'), burger = $('#burger'), links = $('#navLinks');
  function closeMenu() { links.classList.remove('is-open'); nav.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = !links.classList.contains('is-open');
    links.classList.toggle('is-open', open); nav.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------------- fill simple bindings ---------------- */
  function bind() {
    $$('[data-c]').forEach(function (el) {
      var v = get(C, el.getAttribute('data-c'));
      if (v != null && v !== '') el.textContent = v;
    });
    $$('[data-c-src]').forEach(function (el) {
      var v = safeUrl(get(C, el.getAttribute('data-c-src')));
      if (v) el.src = v;
    });
    var s = C.site || {};
    var tel = 'tel:' + String(s.phone || '').replace(/[^\d+]/g, '');
    $$('a[href^="tel:"]').forEach(function (a) { a.href = tel; });
    if (s.email) $('#infoEmail').href = 'mailto:' + s.email;
    if (s.instagramUrl) $('#infoInsta').href = safeUrl(s.instagramUrl) || '#';
    if (s.whatsappNumber) $('#waFloat').href = 'https://wa.me/' + String(s.whatsappNumber).replace(/\D/g, '');
    if (s.mapQuery) $('#mapFrame').src = 'https://maps.google.com/maps?q=' + encodeURIComponent(s.mapQuery) + '&z=15&output=embed';
  }

  /* ---------------- hero ---------------- */
  function renderHero() {
    var h = C.hero || {};
    $('#heroBadges').innerHTML = (h.badges || []).map(function (b) {
      return '<li>' + svg('check') + esc(b) + '</li>';
    }).join('');
    startRotator(h.rotatingWords && h.rotatingWords.length ? h.rotatingWords : ['India']);
    var routes = h.popularRoutes || [];
    var busIco = '<svg viewBox="0 0 36 24" aria-hidden="true"><rect x="1" y="2" width="33" height="16" rx="4"/><path d="M5 7h26M13 2v9M22 2v9"/><circle cx="9" cy="19.5" r="3"/><circle cx="27" cy="19.5" r="3"/></svg>';
    var one = routes.map(function (r) {
      var parts = String(r).split('→');
      return '<span class="marquee__item">' + busIco + esc(parts[0].trim()) + (parts[1] ? ' <span class="marquee__arrow">→</span> ' + esc(parts[1].trim()) : '') + '</span>';
    }).join('');
    $('#marquee').innerHTML = one + one;
    $('#marquee').parentNode.hidden = !routes.length;
  }

  var rotTimer;
  function startRotator(words) {
    var host = $('#rotator'); var i = 0;
    function paint(word) {
      var w = document.createElement('span'); w.className = 'rotator__word';
      w.innerHTML = Array.from(word).map(function (ch, k) {
        return '<span class="ch" style="animation-delay:' + (k * 0.035).toFixed(3) + 's">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>';
      }).join('');
      host.innerHTML = ''; host.appendChild(w);
      host.setAttribute('aria-label', word);
    }
    paint(words[0]);
    clearInterval(rotTimer);
    if (reduceMotion || words.length < 2) return;
    rotTimer = setInterval(function () {
      var cur = $('.rotator__word', host);
      if (cur) cur.classList.add('out');
      setTimeout(function () { i = (i + 1) % words.length; paint(words[i]); }, 380);
    }, 2600);
  }

  /* ---------------- fleet ---------------- */
  function renderFleet() {
    var items = (C.fleet && C.fleet.items) || [];
    var sel = $('#vehicleSelect');
    $('#fleetList').innerHTML = items.map(function (v, idx) {
      var img = safeUrl(v.image);
      var isCutout = /traveller\.webp$|\.png$|\.webp$/i.test(img) && !/unsplash/i.test(img);
      var media = img
        ? '<img src="' + esc(img) + '" alt="' + esc(v.name) + '" loading="lazy"' + (isCutout ? '' : ' class="is-photo"') + '>'
        : artFor(v.name);
      return '<article class="vehicle card reveal" style="transition-delay:' + (idx * 0.08) + 's">' +
        '<div class="vehicle__media">' + media + '<span class="vehicle__seats">' + esc(v.seats) + '</span></div>' +
        '<div class="vehicle__body"><h3>' + esc(v.name) + '</h3><p>' + esc(v.description) + '</p>' +
        '<ul class="ticks">' + (v.features || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<a class="vehicle__cta" href="#contact" data-vehicle="' + esc(v.name) + '">Book a ' + esc(v.name) + svg('arrow') + '</a></div></article>';
    }).join('');
    sel.innerHTML = '<option value="">Not sure</option>' + items.map(function (v) { return '<option>' + esc(v.name) + '</option>'; }).join('');
    $$('[data-vehicle]').forEach(function (a) {
      a.addEventListener('click', function () { sel.value = a.getAttribute('data-vehicle'); });
    });
  }

  /* ---------------- packages ---------------- */
  function currentSeasonId() {
    var m = new Date().getMonth() + 1;
    if (m === 12 || m <= 2) return 'winter';
    if (m <= 6) return 'summer';
    if (m <= 9) return 'monsoon';
    return 'festive';
  }
  function seasonIcon(id) { return ICON[id] ? id : 'summer'; }

  function renderSeasons() {
    var P = C.packages || {}; var seasons = P.seasons || [];
    var now = currentSeasonId();
    var active = seasons.some(function (s) { return s.id === now; }) ? now : (seasons[0] && seasons[0].id);
    $('#seasonTabs').innerHTML = seasons.map(function (s) {
      var sel = s.id === active;
      return '<button class="season" role="tab" type="button" data-season="' + esc(s.id) + '" aria-selected="' + sel + '">' +
        '<span class="season__icon">' + svg(seasonIcon(s.id)) + '</span>' +
        '<span class="season__txt"><strong>' + esc(s.name) + '</strong><small>' + esc(s.months) + '</small></span>' +
        (s.id === now ? '<span class="season__now">Now</span>' : '') + '</button>';
    }).join('');
    $$('.season').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.season').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        renderPackages(b.getAttribute('data-season'));
      });
    });
    renderPackages(active);

    // destination suggestions for the form
    var opts = [];
    seasons.forEach(function (s) { (s.packages || []).forEach(function (p) { opts.push(p.title); }); });
    $('#pkgOptions').innerHTML = opts.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('');
  }

  var sky = $('#seasonSky'), activeSeason = 'winter';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function makeFx(season) {
    var out = [], i, n;
    if (season === 'winter') {
      for (i = 0; i < 38; i++) out.push('<i style="--x:' + rnd(-5, 102).toFixed(1) + '%;--s:' + rnd(2, 6.5).toFixed(1) + 'px;--o:' + rnd(.55, 1).toFixed(2) + ';--d:' + rnd(3.2, 7).toFixed(2) + 's;--dl:-' + rnd(0, 7).toFixed(2) + 's;--dx:' + rnd(-40, 40).toFixed(0) + 'px"></i>');
    } else if (season === 'summer') {
      for (i = 0; i < 18; i++) out.push('<i style="--x:' + rnd(0, 100).toFixed(1) + '%;--s:' + rnd(2.5, 6).toFixed(1) + 'px;--o:' + rnd(.5, .95).toFixed(2) + ';--d:' + rnd(3, 6).toFixed(2) + 's;--dl:-' + rnd(0, 6).toFixed(2) + 's;--dx:' + rnd(-30, 30).toFixed(0) + 'px"></i>');
    } else if (season === 'monsoon') {
      for (i = 0; i < 60; i++) out.push('<i style="--x:' + rnd(-5, 125).toFixed(1) + '%;--h:' + rnd(12, 26).toFixed(0) + 'px;--o:' + rnd(.35, .9).toFixed(2) + ';--d:' + rnd(.5, .85).toFixed(2) + 's;--dl:-' + rnd(0, 1).toFixed(2) + 's"></i>');
    } else {
      var cols = ['#FF9933', '#FFB020', '#E8721C', '#FFD24D', '#F25C2A'];
      for (i = 0; i < 14; i++) out.push('<i class="sp" style="--x:' + rnd(4, 94).toFixed(1) + '%;--y:' + rnd(6, 80).toFixed(1) + '%;--s:' + rnd(8, 15).toFixed(0) + 'px;--d:' + rnd(1.6, 3).toFixed(2) + 's;--dl:-' + rnd(0, 3).toFixed(2) + 's"></i>');
      for (i = 0; i < 18; i++) out.push('<i class="pt" style="--x:' + rnd(-5, 100).toFixed(1) + '%;--s:' + rnd(6, 10).toFixed(0) + 'px;--c:' + cols[i % cols.length] + ';--d:' + rnd(3, 6).toFixed(2) + 's;--dl:-' + rnd(0, 6).toFixed(2) + 's;--dx:' + rnd(-50, 50).toFixed(0) + 'px"></i>');
    }
    return out.join('');
  }
  function fxKey(id) { return /winter|summer|monsoon|festive/.test(id) ? id : 'summer'; }
  function setSky(id) { if (sky) sky.setAttribute('data-season', fxKey(id)); }

  function renderPackages(id) {
    var P = C.packages || {};
    var s = (P.seasons || []).filter(function (x) { return x.id === id; })[0] || { packages: [] };
    var cur = P.currency || '₹', from = (C.site && C.site.fromCity) || 'Delhi NCR', fk = fxKey(id);
    activeSeason = id; setSky(id);
    $('#pkgList').innerHTML = (s.packages || []).map(function (p) {
      var img = safeUrl(p.image);
      var to = String(p.region || p.title || '').split(/[·,]/)[0].trim();
      return '<article class="pkg card fx-' + fk + '">' +
        '<div class="pkg__media">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(p.title) + '" loading="lazy">' : '') +
        '<div class="fx fx--' + fk + '" aria-hidden="true"></div>' +
        '<span class="pkg__dur">' + esc(p.duration) + '</span>' +
        '<span class="pkg__pass">' + esc(String(s.name || '').split(/[\s&/]+/)[0]) + ' pass</span>' +
        '<span class="pkg__region">' + svg('pin') + esc(p.region) + '</span></div>' +
        '<div class="pkg__body">' +
        '<div class="pkg__route"><span>' + esc(from) + '</span><i><b></b></i><span>' + esc(to) + '</span></div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<ul class="pkg__hl">' + (p.highlights || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
        '<div class="pkg__foot"><div class="price"><small>Starting from</small><strong>' + esc(cur) + esc(p.price) + '</strong><em>' + esc(P.priceNote || '') + '</em></div>' +
        '<a class="btn btn--primary btn--sm" href="#contact" data-pkg="' + esc(p.title) + '">Enquire</a></div></div></article>';
    }).join('');
    $$('[data-pkg]').forEach(function (a) {
      a.addEventListener('click', function () {
        var f = $('#enquiry'); f.elements.to.value = a.getAttribute('data-pkg');
        setTimeout(function () { f.elements.name.focus({ preventScroll: true }); }, 700);
      });
    });
    wireFx();
  }

  var fxIO = null;
  function fxOn(card) {
    if (reduceMotion || card.classList.contains('fx-on')) return;
    var layer = $('.fx', card); layer.innerHTML = makeFx(fxKey(activeSeason));
    card.classList.add('fx-on'); setSky(activeSeason);
  }
  function fxOff(card) {
    card.classList.remove('fx-on');
    var layer = $('.fx', card); setTimeout(function () { if (!card.classList.contains('fx-on')) layer.innerHTML = ''; }, 650);
  }
  function wireFx() {
    var cards = $$('.pkg');
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) {
      cards.forEach(function (c) {
        c.addEventListener('mouseenter', function () { fxOn(c); });
        c.addEventListener('mouseleave', function () { fxOff(c); });
        c.addEventListener('focusin', function () { fxOn(c); });
        c.addEventListener('focusout', function () { fxOff(c); });
      });
    } else if ('IntersectionObserver' in window) {
      // touch screens: play the season effect on the card that is centred in view
      if (fxIO) fxIO.disconnect();
      fxIO = new IntersectionObserver(function (es) {
        es.forEach(function (en) { en.intersectionRatio > 0.75 ? fxOn(en.target) : fxOff(en.target); });
      }, { threshold: [0, 0.75], root: null });
      cards.forEach(function (c) { fxIO.observe(c); c.addEventListener('click', function () { fxOn(c); }); });
    }
  }

  /* ---------------- why ---------------- */
  function renderWhy() {
    var W = C.why || {};
    $('#whyList').innerHTML = (W.items || []).map(function (w, i) {
      return '<article class="why__item card reveal" style="transition-delay:' + (i * 0.07) + 's">' +
        '<span class="why__num">0' + (i + 1) + '</span>' +
        '<div class="why__icon">' + svg(WHY_ICONS[i % WHY_ICONS.length]) + '</div>' +
        '<h3>' + esc(w.title) + '</h3><p>' + esc(w.text) + '</p></article>';
    }).join('');
    $('#statList').innerHTML = (W.stats || []).map(function (s) {
      return '<div class="stat"><strong><span class="num" data-to="' + esc(s.value) + '">0</span><span class="suf">' + esc(s.suffix) + '</span></strong><span>' + esc(s.label) + '</span></div>';
    }).join('');
  }

  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-to')); if (isNaN(to)) { el.textContent = el.getAttribute('data-to'); return; }
    if (reduceMotion) { el.textContent = to; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- inside the ride: real Traveller, door, looping video ---------------- */
  function isYouTube(u) { return /youtu\.?be/.test(u); }
  function ytId(u) { var m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{6,})/); return m ? m[1] : ''; }
  var ride = $('#coach'), media = $('#coachMedia'), stage = $('#rideStage'), rideBus = $('#rideBus');
  var doorBtn = $('#doorBtn'), soundBtn = $('#soundBtn'), stateEl = $('#rideState');
  var R = { drove: false, open: false, playing: false, timers: [] };
  function later(fn, ms) { R.timers.push(setTimeout(fn, reduceMotion ? 0 : ms)); }
  function clearTimers() { R.timers.forEach(clearTimeout); R.timers = []; }
  function setState(t) { stateEl.textContent = t; }
  function setDoorLabel() {
    var lbl = $('span', doorBtn);
    lbl.textContent = R.open ? 'Close the door' : ((C.video && C.video.buttonLabel) || 'Open the door');
  }
  function placeScreen() {
    // start the video exactly inside the doorway, then grow it to fill the stage
    var sb = stage.getBoundingClientRect(), bb = rideBus.getBoundingClientRect();
    if (!sb.width || !bb.width) return;
    var l = bb.left + bb.width * .4827 - sb.left, r = sb.right - (bb.left + bb.width * .6246);
    var t = bb.top + bb.height * .1495 - sb.top, btm = sb.bottom - (bb.top + bb.height * .785);
    stage.style.setProperty('--cl', l.toFixed(1) + 'px'); stage.style.setProperty('--cr', r.toFixed(1) + 'px');
    stage.style.setProperty('--ct', t.toFixed(1) + 'px'); stage.style.setProperty('--cb', btm.toFixed(1) + 'px');
  }
  function drive(cb) {
    if (R.drove) { cb && cb(); return; }
    R.drove = true; setState('Arriving…');
    ride.classList.remove('is-arrived'); void rideBus.offsetWidth;
    ride.classList.add('is-driving');
    later(function () { ride.classList.add('is-arrived'); setState('Door closed'); cb && cb(); }, 2650);
  }
  function mountVideo() {
    var V = C.video || {}, u = safeUrl(V.videoUrl), loop = V.loop !== false;
    if (!u) { media.innerHTML = ''; return; }
    if (isYouTube(u)) {
      var id = ytId(u);
      media.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?autoplay=1&mute=1&playsinline=1&rel=0' + (loop ? '&loop=1&playlist=' + esc(id) : '') +
        '" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      soundBtn.hidden = true;
    } else {
      media.innerHTML = '<video playsinline muted ' + (loop ? 'loop ' : '') + 'controls preload="metadata"' +
        (V.poster ? ' poster="' + esc(safeUrl(V.poster)) + '"' : '') + '><source src="' + esc(u) + '" type="video/mp4"></video>';
      soundBtn.hidden = false; soundBtn.setAttribute('aria-pressed', 'false');
      var v = $('video', media); v.play().catch(function () {});
    }
  }
  function openDoor() {
    if (R.open) return;
    clearTimers();
    drive(function () {
      R.open = true; ride.classList.add('is-open'); setDoorLabel(); setState('Door open');
      later(function () {
        placeScreen(); void stage.offsetWidth;
        mountVideo(); ride.classList.add('is-playing'); R.playing = true; setState('Playing on loop');
      }, 1300);
    });
  }
  function closeDoor() {
    clearTimers();
    var v = $('video', media); if (v) v.pause();
    placeScreen();
    ride.classList.remove('is-playing'); R.playing = false; setState('Closing…');
    later(function () {
      media.innerHTML = ''; ride.classList.remove('is-open'); ride.classList.add('is-closing'); setState('Closing door…');
      later(function () { ride.classList.remove('is-closing'); R.open = false; setDoorLabel(); setState('Door closed'); }, 1000);
    }, 900);
  }
  doorBtn.addEventListener('click', function () { R.open ? closeDoor() : openDoor(); });
  $('#coachClose').addEventListener('click', closeDoor);
  stage.addEventListener('click', function (e) { if (!R.open && !e.target.closest('button')) openDoor(); });
  soundBtn.addEventListener('click', function () {
    var v = $('video', media); if (!v) { openDoor(); return; }
    v.muted = !v.muted; if (!v.muted) v.play().catch(function () {});
    soundBtn.setAttribute('aria-pressed', String(!v.muted));
  });
  $('#replayBtn').addEventListener('click', function () {
    clearTimers(); var v = $('video', media); if (v) v.pause();
    media.innerHTML = ''; ride.className = ride.className.replace(/\bis-(driving|arrived|open|playing|closing)\b/g, '').trim();
    R.drove = false; R.open = false; R.playing = false; setDoorLabel();
    requestAnimationFrame(function () { drive(function () { later(openDoor, 500); }); });
  });
  window.addEventListener('resize', function () { if (R.open) placeScreen(); });

  /* ---------------- forms → WhatsApp (+ optional email endpoint) ---------------- */
  function waLink(text) {
    var n = String((C.site && C.site.whatsappNumber) || '918377991165').replace(/\D/g, '');
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
  }
  function fmtDate(v) {
    if (!v) return ''; var d = new Date(v + 'T00:00:00');
    return isNaN(d) ? v : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function postEmail(data) {
    var ep = C.site && C.site.formEmailEndpoint;
    if (!ep || !/^https:\/\//.test(ep)) return;
    try {
      fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).catch(function () {});
    } catch (e) {}
  }

  $('#quickForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var msg = 'Hi VK Tours & Travels! I need a quote.\n' +
      '• From: ' + f.from.value + '\n• To: ' + f.to.value + '\n• Date: ' + fmtDate(f.date.value) + '\n• Travellers: ' + f.pax.value;
    postEmail({ _subject: 'Quick quote request', from: f.from.value, to: f.to.value, date: f.date.value, travellers: f.pax.value });
    window.open(waLink(msg), '_blank', 'noopener');
    toast('Opening WhatsApp with your trip details…'); markLead();
  });

  $('#enquiry').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, ok = true;
    ['name', 'phone', 'to'].forEach(function (k) {
      var el = f.elements[k], bad = !el.value.trim() || (k === 'phone' && !/^[\d+ ]{10,15}$/.test(el.value.trim()));
      el.closest('.field').classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { $('#formNote').textContent = 'Please add your name, a valid mobile number and destination.'; return; }
    var d = {
      name: f.name.value.trim(), phone: f.phone.value.trim(), from: f.from.value.trim(), to: f.to.value.trim(),
      date: f.date.value, travellers: f.pax.value, vehicle: f.vehicle.value, message: f.message.value.trim()
    };
    var msg = 'Hi VK Tours & Travels! Trip enquiry:\n' +
      '• Name: ' + d.name + '\n• Mobile: ' + d.phone +
      (d.from ? '\n• From: ' + d.from : '') + '\n• To: ' + d.to +
      (d.date ? '\n• Date: ' + fmtDate(d.date) : '') + '\n• Travellers: ' + d.travellers +
      (d.vehicle ? '\n• Vehicle: ' + d.vehicle : '') + (d.message ? '\n• Note: ' + d.message : '');
    postEmail(Object.assign({ _subject: 'New trip enquiry — ' + d.to }, d));
    window.open(waLink(msg), '_blank', 'noopener');
    $('#formNote').textContent = 'Thanks ' + d.name.split(' ')[0] + '! WhatsApp has opened with your details — just press send.';
    toast('Enquiry ready on WhatsApp ✓'); markLead();
  });
  $$('#enquiry input').forEach(function (el) { el.addEventListener('input', function () { el.closest('.field').classList.remove('is-invalid'); }); });

  // sensible default dates (tomorrow) for date pickers
  (function () {
    var t = new Date(Date.now() + 864e5), iso = t.toISOString().slice(0, 10);
    $$('input[type="date"]').forEach(function (i) { i.min = new Date().toISOString().slice(0, 10); });
    var q = $('#quickForm').date; if (!q.value) q.value = iso;
  })();

  /* ---------------- WhatsApp chat popup ---------------- */
  var waChat = $('#waChat'), waBody = $('#waBody'), waForm = $('#waForm'), waFloat = $('#waFloat');
  var chat = { choice: '', busy: false };
  function hhmm() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function bubble(text, who) {
    var b = document.createElement('div'); b.className = 'bub bub--' + who;
    b.innerHTML = esc(text) + '<small>' + hhmm() + (who === 'me' ? ' ✓✓' : '') + '</small>';
    waBody.appendChild(b); waBody.scrollTop = waBody.scrollHeight; return b;
  }
  function botSay(text, delay) {
    return new Promise(function (res) {
      var t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
      waBody.appendChild(t); waBody.scrollTop = waBody.scrollHeight;
      setTimeout(function () { t.remove(); bubble(text, 'bot'); res(); }, reduceMotion ? 0 : (delay || 700));
    });
  }
  function openChat() {
    var W = C.whatsappChat || {};
    closeExit();
    waChat.hidden = false; waFloat.classList.add('is-hidden');
    if (waBody.childElementCount) return;
    waForm.hidden = true; chat.choice = '';
    botSay(W.greeting || 'Namaste! Planning a trip?', 500)
      .then(function () { return botSay(W.question || 'What kind of trip is it?', 700); })
      .then(function () {
        var o = document.createElement('div'); o.className = 'opts';
        o.innerHTML = (W.options || ['Holiday', 'Pilgrimage', 'Wedding', 'Cab']).map(function (x) { return '<button type="button">' + esc(x) + '</button>'; }).join('');
        waBody.appendChild(o); waBody.scrollTop = waBody.scrollHeight;
        $$('button', o).forEach(function (btn) {
          btn.addEventListener('click', function () {
            chat.choice = btn.textContent; o.remove(); bubble(chat.choice, 'me');
            botSay(W.followUp || 'When are you travelling, and how many people?', 800).then(function () {
              waForm.hidden = false;
              var q = $('#quickForm'); if (q && q.date.value) waForm.date.value = q.date.value;
              waForm.date.min = new Date().toISOString().slice(0, 10);
              waBody.scrollTop = waBody.scrollHeight;
            });
          });
        });
      });
  }
  function closeChat() { waChat.hidden = true; waFloat.classList.remove('is-hidden'); }
  $$('[data-wa-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); waChat.hidden ? openChat() : closeChat(); }); });
  $$('[data-wa-close]').forEach(function (b) { b.addEventListener('click', closeChat); });
  waForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = waForm, name = f.name.value.trim();
    var msg = 'Hi VK Tours & Travels!' + (name ? ' I am ' + name + '.' : '') + '\n• Trip: ' + (chat.choice || 'Enquiry') +
      (f.date.value ? '\n• Date: ' + fmtDate(f.date.value) : '') + '\n• Travellers: ' + (f.pax.value || '-') + '\nPlease share options and a quote.';
    bubble('Opening WhatsApp…', 'me');
    postEmail({ _subject: 'WhatsApp chat lead — ' + (chat.choice || ''), name: name, trip: chat.choice, date: f.date.value, travellers: f.pax.value });
    window.open(waLink(msg), '_blank', 'noopener');
    markLead();
    setTimeout(closeChat, 1200);
  });

  /* ---------------- exit-intent popup ---------------- */
  var exitModal = $('#exitModal'), exitShown = false, pageStart = Date.now();
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function markLead() { ss('vk-lead', '1'); }
  function canShowExit() {
    var X = C.exitPopup || {};
    return X.enabled !== false && !exitShown && !ss('vk-exit') && !ss('vk-lead') && waChat.hidden && Date.now() - pageStart > 8000;
  }
  function showExit() {
    if (!canShowExit()) return;
    exitShown = true; ss('vk-exit', '1');
    exitModal.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(function () { var i = $('#exitForm').name; if (i && window.matchMedia('(pointer: fine)').matches) i.focus(); }, 300);
  }
  function closeExit() { if (!exitModal.hidden) { exitModal.hidden = true; document.body.style.overflow = ''; } }
  $$('[data-exit-close]').forEach(function (b) { b.addEventListener('click', closeExit); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeExit(); closeChat(); } });
  // desktop: pointer leaves through the top of the window
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 4) showExit(); });
  // touch: a quick flick back up after reading a while, or 45 s on page with half the page seen
  (function () {
    var lastY = window.scrollY, lastT = Date.now(), maxSeen = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY, t = Date.now(), v = (lastY - y) / Math.max(1, t - lastT);
      maxSeen = Math.max(maxSeen, y / Math.max(1, document.body.scrollHeight - innerHeight));
      if (window.matchMedia('(pointer: coarse)').matches && v > 2.2 && maxSeen > .35 && y > 400) showExit();
      lastY = y; lastT = t;
    }, { passive: true });
    setTimeout(function () { if (window.matchMedia('(pointer: coarse)').matches && maxSeen > .5) showExit(); }, 45000);
  })();
  $('#exitForm').to.addEventListener('input', function (e) { $('#exitTo').textContent = (e.target.value || 'Manali').toUpperCase().slice(0, 14); });
  $('#exitForm').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!/^[\d+ ]{10,15}$/.test(f.phone.value.trim())) { f.phone.closest('.field').classList.add('is-invalid'); return; }
    var msg = 'Hi VK Tours & Travels! Please send me a free trip plan.\n• Name: ' + f.name.value.trim() + '\n• Mobile: ' + f.phone.value.trim() + '\n• Destination: ' + f.to.value.trim();
    postEmail({ _subject: 'Exit popup lead — ' + f.to.value, name: f.name.value, phone: f.phone.value, to: f.to.value });
    window.open(waLink(msg), '_blank', 'noopener'); markLead(); closeExit();
    toast('Thanks! WhatsApp has opened with your details — just press send.');
  });

  /* ---------------- scroll effects ---------------- */
  var parallax = [], mouseEls = [], ticking = false, mx = 0, my = 0;
  function collectParallax() {
    parallax = $$('[data-speed]').map(function (el) { return { el: el, s: parseFloat(el.getAttribute('data-speed')) || 0 }; });
    mouseEls = $$('[data-mouse]').map(function (el) { return { el: el, m: parseFloat(el.getAttribute('data-mouse')) || 0 }; });
  }
  var bus = $('#heroBus'), heroH = 1;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 10);
    if (!reduceMotion) {
      parallax.forEach(function (p) {
        var r = p.el.closest('section') || document.body;
        var off = y - (r.offsetTop || 0);
        var mxv = 0, myv = 0;
        var mm = mouseEls.filter(function (q) { return q.el === p.el; })[0];
        if (mm) { mxv = mx * mm.m; myv = my * mm.m * .5; }
        p.el.style.translate = (mxv).toFixed(1) + 'px ' + (off * p.s + myv).toFixed(1) + 'px';
      });
      // bus drives forward as you scroll away from the hero
      var prog = Math.max(0, Math.min(1, y / heroH));
      bus.style.translate = (prog * 46).toFixed(2) + 'vw 0';
      bus.classList.toggle('is-moving', prog > 0.02 && prog < 1);
    }
    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', function () { heroH = $('.hero').offsetHeight || 1; req(); });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    $('.hero').addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - .5) * 2; my = (e.clientY / window.innerHeight - .5) * 2; req();
    });
  }

  // active nav link
  var sections = ['fleet', 'inside', 'packages', 'why', 'faq', 'contact'];

  function observe() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target.id === 'statList') $$('.num', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (e) { io.observe(e); });

    var autoDone = false;
    var door = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = $('video', media);
        if (en.isIntersecting && en.intersectionRatio >= 0.5) {
          if (!autoDone) {
            autoDone = true;
            if (!C.video || C.video.autoOpen !== false) drive(function () { later(openDoor, 450); }); else drive();
          } else if (v && R.playing) v.play().catch(function () {});
        } else if (!en.isIntersecting && v) v.pause();
      });
    }, { threshold: [0, 0.5] });
    door.observe(stage);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) $$('a', links).forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------------- FAQ + structured data for Google ---------------- */
  function renderFaq() {
    var F = C.faq || {}, items = F.items || [];
    var box = $('#faqList'); if (!box) return;
    box.innerHTML = items.map(function (q, i) {
      return '<details class="qa"' + (i === 0 ? ' open' : '') + '><summary>' + esc(q.question) + '</summary><p>' + esc(q.answer) + '</p></details>';
    }).join('');
    $('#faq').hidden = !items.length;
  }
  function addSchema() {
    var graph = [];
    var F = (C.faq && C.faq.items) || [];
    if (F.length) graph.push({
      '@type': 'FAQPage', '@id': 'https://vktourstravel.com/#faq',
      mainEntity: F.map(function (q) { return { '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } }; })
    });
    var P = C.packages || {}, list = [], pos = 1;
    (P.seasons || []).forEach(function (s) {
      (s.packages || []).forEach(function (p) {
        var price = String(p.price || '').replace(/[^\d.]/g, '');
        var img = safeUrl(p.image);
        var trip = { '@type': 'TouristTrip', name: p.title, description: (p.duration ? p.duration + ' · ' : '') + (p.region || '') + (p.highlights && p.highlights.length ? ' — ' + p.highlights.join(', ') : ''),
          touristType: s.name, provider: { '@id': 'https://vktourstravel.com/#business' } };
        if (img) trip.image = /^https?:/.test(img) ? img : 'https://vktourstravel.com/' + img.replace(/^\.?\//, '');
        if (price) trip.offers = { '@type': 'Offer', price: price, priceCurrency: 'INR', url: 'https://vktourstravel.com/#packages', availability: 'https://schema.org/InStock' };
        list.push({ '@type': 'ListItem', position: pos++, item: trip });
      });
    });
    if (list.length) graph.push({ '@type': 'ItemList', '@id': 'https://vktourstravel.com/#packages', name: 'Seasonal tour packages', itemListElement: list });
    if (!graph.length) return;
    var el = document.getElementById('vkSchema') || document.createElement('script');
    el.type = 'application/ld+json'; el.id = 'vkSchema';
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(el);
  }

  /* ---------------- boot ---------------- */
  function boot(data) {
    C = data || {};
    bind(); renderHero(); renderFleet(); renderSeasons(); renderWhy(); renderFaq(); addSchema(); setDoorLabel();
    $('#year').textContent = new Date().getFullYear();
    collectParallax(); heroH = $('.hero').offsetHeight || 1; onScroll(); observe();
  }
  fetch('content.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(boot)
    .catch(function () { boot({}); toast('Could not load latest content. Please refresh.'); });
})();
