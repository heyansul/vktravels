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

  function renderPackages(id) {
    var P = C.packages || {};
    var s = (P.seasons || []).filter(function (x) { return x.id === id; })[0] || { packages: [] };
    var cur = P.currency || '₹';
    $('#pkgList').innerHTML = (s.packages || []).map(function (p) {
      var img = safeUrl(p.image);
      return '<article class="pkg card">' +
        '<div class="pkg__media">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(p.title) + '" loading="lazy">' : '') +
        '<span class="pkg__dur">' + esc(p.duration) + '</span>' +
        '<span class="pkg__region">' + svg('pin') + esc(p.region) + '</span></div>' +
        '<div class="pkg__body"><h3>' + esc(p.title) + '</h3>' +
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

  /* ---------------- video door ---------------- */
  function isYouTube(u) { return /youtu\.?be/.test(u); }
  function ytEmbed(u) {
    var m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{6,})/);
    return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&mute=1&playsinline=1&rel=0' : '';
  }
  var coach = $('#coach'), media = $('#coachMedia'), opened = false;

  function openDoor() {
    if (opened) return; opened = true;
    coach.classList.add('is-open');
    setTimeout(function () {
      var V = C.video || {}; var u = safeUrl(V.videoUrl);
      if (u && isYouTube(u)) {
        media.innerHTML = '<iframe src="' + esc(ytEmbed(u)) + '" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      } else if (u) {
        media.innerHTML = '<video playsinline muted controls preload="metadata"' + (V.poster ? ' poster="' + esc(safeUrl(V.poster)) + '"' : '') + '><source src="' + esc(u) + '" type="video/mp4"></video>';
        var v = $('video', media);
        v.play().catch(function () {});
      }
      coach.classList.add('is-playing');
    }, reduceMotion ? 0 : 1000);
  }
  function closeDoor() {
    coach.classList.remove('is-playing');
    var v = $('video', media); if (v) v.pause();
    setTimeout(function () { media.innerHTML = ''; coach.classList.remove('is-open'); opened = false; }, 900);
  }
  $('#doorBtn').addEventListener('click', openDoor);
  $('#coachClose').addEventListener('click', closeDoor);
  coach.addEventListener('click', function (e) { if (!opened && !e.target.closest('.coach__close')) openDoor(); });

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
    toast('Opening WhatsApp with your trip details…');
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
    toast('Enquiry ready on WhatsApp ✓');
  });
  $$('#enquiry input').forEach(function (el) { el.addEventListener('input', function () { el.closest('.field').classList.remove('is-invalid'); }); });

  // sensible default dates (tomorrow) for date pickers
  (function () {
    var t = new Date(Date.now() + 864e5), iso = t.toISOString().slice(0, 10);
    $$('input[type="date"]').forEach(function (i) { i.min = new Date().toISOString().slice(0, 10); });
    var q = $('#quickForm').date; if (!q.value) q.value = iso;
  })();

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
  var sections = ['fleet', 'inside', 'packages', 'why', 'contact'];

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

    var door = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && en.intersectionRatio > 0.6) { openDoor(); door.disconnect(); } });
    }, { threshold: [0.6] });
    door.observe(coach);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) $$('a', links).forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------------- boot ---------------- */
  function boot(data) {
    C = data || {};
    bind(); renderHero(); renderFleet(); renderSeasons(); renderWhy();
    $('#year').textContent = new Date().getFullYear();
    collectParallax(); heroH = $('.hero').offsetHeight || 1; onScroll(); observe();
  }
  fetch('content.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(boot)
    .catch(function () { boot({}); toast('Could not load latest content. Please refresh.'); });
})();
