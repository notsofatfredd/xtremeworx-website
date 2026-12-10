/*! AXIEL Festive · xtremeworx.co.za · 2026-12-10 · bespoke design
 *  The bay on Christmas Eve: XW's own wash video darkened, hex bay lights chasing red and green, wash foam falling like snow, chrome SEASON'S GREETINGS / HAPPY HOLIDAYS, a HUD and a booking button. Hex strobe and sparks at midnight.
 *  1–23 Dec greetings → 24–26 Dec Happy holidays → 27–31 Dec countdown → midnight → 1–7 Jan Happy New Year → off.
 *  Preview: ?festive=festive|christmas|countdown|midnight|newyear (or off). */
(function () {
  'use strict';
  if (window.__axielFestive) return;
  window.__axielFestive = true;

  var S = document.currentScript;
  function A(k, d) { var v = S && S.getAttribute('data-' + k); return v == null || v === '' ? d : v; }
  var BASE = (S && S.src ? S.src.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') : '/') + 'festive/';

  var HOUR = 36e5, TZ = parseFloat(A('tz', '2'));
  var C = { name: A('name', ''), hours: A('hours', ''), fx: A('effects', 'on') !== 'off', start: +A('start', '1'), end: +A('end', '7') };
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- clock (SAST) + preview ---------- */
  function sast(t) { return new Date(t + TZ * HOUR); }
  function at(y, mo, d, h, mi, s) { return Date.UTC(y, mo, d, h || 0, mi || 0, s || 0) - TZ * HOUR; }
  var offset = 0, preview = null;
  try { preview = new URLSearchParams(location.search).get('festive'); } catch (e) {}
  if (preview === 'off') return;
  if (preview) {
    var n0 = sast(Date.now());
    var by = n0.getUTCMonth() === 0 ? n0.getUTCFullYear() - 1 : n0.getUTCFullYear();
    var fake = {
      festive: at(by, 11, 10, 12), christmas: at(by, 11, 25, 10), countdown: at(by, 11, 29, 15, 30),
      midnight: at(by + 1, 0, 1) - 8000, newyear: at(by + 1, 0, 1, 0, 0, 2), reopen: at(by + 1, 0, 6, 10)
    }[preview];
    if (fake) offset = fake - Date.now(); else preview = null;
  }
  function now() { return Date.now() + offset; }
  function today() { var d = sast(now()); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }

  function phaseAt(t) {
    var d = sast(t), m = d.getUTCMonth() + 1, day = d.getUTCDate(), y = d.getUTCFullYear();
    if (m === 12 && day >= C.start && day <= 23) return { id: 'festive', year: y };
    if (m === 12 && day >= 24 && day <= 26) return { id: 'christmas', year: y };
    if (m === 12 && day >= 27) return { id: 'countdown', year: y + 1 };
    if (m === 1 && day <= C.end) return { id: 'newyear', year: y };
    return null;
  }
  var first = phaseAt(now());
  if (!first) return; // out of season: zero footprint

  function get(st, k) { try { return window[st].getItem(k); } catch (e) { return null; } }
  function put(st, k, v) { try { window[st].setItem(k, v); } catch (e) {} }
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function left(p) {
    var s = Math.floor(Math.max(0, at(p.year, 0, 1) - now()) / 1000);
    return { t: s, d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }
  /* holiday hours: "a; b | c" -> [{k,v}] with optional "Label: value" */
  function hoursList() {
    return C.hours ? C.hours.split(/\s*[;|]\s*/).filter(Boolean).map(function (x) {
      var i = x.indexOf(':'); return i > 0 && i < 30 && !/^\d/.test(x) ? { k: x.slice(0, i).trim(), v: x.slice(i + 1).trim() } : { k: '', v: x.trim() };
    }) : [];
  }

  /* ---------- stored-locally assets: fonts + images ship in /festive/ next to festive.js ---------- */
  var fontsP = [];
  function asset(f) { return BASE + f; }
  function font(fam, file, desc) {
    try { var f = new FontFace(fam, 'url(' + asset(file) + ') format("woff2")', desc || {}); document.fonts.add(f); fontsP.push(f.load().catch(function () {})); } catch (e) {}
  }
  function fontsReady() { return Promise.all(fontsP); }

  /* ---------- canvas layers that live inside the stage and pause when it is off-screen ---------- */
  var host, root, D, K, cur = null, vis = true;
  function layer(box, z) {
    var cv = mk('canvas'); cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:' + (z || 1);
    box.appendChild(cv);
    var ctx = cv.getContext('2d'), o = { cv: cv, ctx: ctx, W: 0, H: 0, dpr: 1, on: true };
    function size() {
      var r = box.getBoundingClientRect(); o.dpr = Math.min(2, window.devicePixelRatio || 1);
      o.W = Math.max(1, r.width); o.H = Math.max(1, r.height);
      cv.width = Math.round(o.W * o.dpr); cv.height = Math.round(o.H * o.dpr); ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
      if (o.onsize) o.onsize();
    }
    size();
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(box); else addEventListener('resize', size);
    o.size = size;
    o.kill = function () { o.on = false; if (ro) ro.disconnect(); else removeEventListener('resize', size); cv.remove(); };
    o.loop = function (fn) {
      var t0 = performance.now(), last = t0;
      function f(t) {
        if (!o.on) return;
        var dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (vis && fn(dt, t - t0) === false) return o.kill();
        requestAnimationFrame(f);
      }
      requestAnimationFrame(f);
    };
    return o;
  }

  function headerH(sel) { var h = sel && document.querySelector(sel); return h ? h.getBoundingClientRect().height : 0; }
  function next() {
    var y = host.getBoundingClientRect().bottom + window.pageYOffset - (D.under ? D.under() : 0);
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  }

  /* the festive scene REPLACES the site's own hero for the season (no double hero, Saeed 12-10) */
  var swapped = null;
  function replaceHero(h, sel) {
    var hero = document.querySelector(sel);
    if (!hero || !hero.parentNode) return false;
    hero.parentNode.insertBefore(h, hero);
    swapped = { el: hero, disp: hero.style.display, id: hero.id };
    hero.style.display = 'none';
    if (hero.id) { hero.removeAttribute('id'); h.id = swapped.id; }
    return true;
  }
  function restoreHero() {
    if (!swapped) return;
    swapped.el.style.display = swapped.disp;
    if (swapped.id) { host.removeAttribute('id'); swapped.el.id = swapped.id; }
    swapped = null;
  }

  function apply(p, fromCountdown) {
    cur = p;
    if (!p) { restoreHero(); host.remove(); return false; }
    host.setAttribute('data-phase', p.id);
    D.show(p);
    if (C.fx && !reduce && p.id === 'newyear' && (fromCountdown || preview || !get('sessionStorage', 'axf-fw' + p.year))) {
      put('sessionStorage', 'axf-fw' + p.year, '1'); D.burst(p);
    }
    return true;
  }

  function start() {
    host = mk('section');
    host.setAttribute('data-axiel-festive', '');
    host.style.cssText = 'display:block;padding:0;margin:0;border:0;min-height:0;max-width:none;width:auto;background:none';
    host.setAttribute('aria-label', A('label', 'Season’s greetings'));
    root = host.attachShadow({ mode: 'open' });
    K = { C: C, A: A, root: root, host: host, mk: mk, esc: esc, pad: pad, left: left, now: now, today: today,
      reduce: reduce, preview: preview, asset: asset, font: font, fontsReady: fontsReady, layer: layer,
      headerH: headerH, next: next, hoursList: hoursList, get: get, put: put, replaceHero: replaceHero };
    D = DESIGN(K);
    var st = mk('style');
    st.textContent = ':host{all:initial;display:block;position:relative;contain:paint;-webkit-text-size-adjust:100%}*{box-sizing:border-box}' + D.css;
    root.appendChild(st);
    D.place(host);
    D.mount(root);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(host);
    apply(first);
    if (location.hash.length > 1) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) setTimeout(function () { t.scrollIntoView(); }, 80);
    }
    var iv = setInterval(function () {
      var p = phaseAt(now()), k = p ? p.id + p.year : '', ck = cur ? cur.id + cur.year : '';
      if (k !== ck) { if (!apply(p, cur && cur.id === 'countdown')) clearInterval(iv); }
      else if (D.tick) D.tick(cur);
    }, 1000);
  }

  /* ===== Xtreme WorX: the bay on Christmas Eve: hex bay lights, foam snow, chrome type, HUD ===== */
  function DESIGN(K) {
    K.font('AXF Rajdhani', 'rajdhani-700-latin.woff2', { weight: '700' });
    var BOOK = K.A('book', 'https://book.xtremeworx.co.za/book');
    var INTER = 'Inter,"Segoe UI",Arial,sans-serif', RAJ = '"AXF Rajdhani",Rajdhani,"Arial Narrow",Arial,sans-serif';
    var stage, els = {}, hex, foam, built = '', mode = 'xmas';

    var css = [
      '.st{position:relative;min-height:max(600px,calc(100svh - var(--hh,0px)));overflow:hidden;background:#050505;color:#f8fafc;font-family:' + INTER + '}',
      '.vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.34) saturate(.55) contrast(1.15)}',
      '.tint{position:absolute;inset:0;background:radial-gradient(ellipse 60% 55% at 50% 52%,rgba(5,5,5,.15),rgba(5,5,5,.82) 100%),linear-gradient(180deg,rgba(5,5,5,.6),transparent 30%,transparent 70%,#050505)}',
      '.wash{position:absolute;inset:0;mix-blend-mode:screen;opacity:.55;background:radial-gradient(ellipse 45% 35% at 22% 0%,var(--a,#d41f2c),transparent 70%),radial-gradient(ellipse 45% 35% at 78% 0%,var(--b,#17a34a),transparent 70%);transition:opacity .6s}',
      '.wrap{position:relative;z-index:3;min-height:inherit;display:flex;flex-direction:column;justify-content:center;padding:clamp(130px,17vh,170px) clamp(24px,6vw,96px) 64px;max-width:1440px;margin:0 auto}',
      '.tag{display:inline-flex;align-items:center;gap:10px;font:700 14px/1 ' + RAJ + ';letter-spacing:.32em;text-transform:uppercase;color:#7fa8ff}',
      '.tag:before{content:"";width:10px;height:10px;background:#1565ff;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);box-shadow:0 0 12px #1565ff}',
      '.big{margin:14px 0 0;font:700 clamp(72px,9.6vw,170px)/.84 ' + RAJ + ';letter-spacing:-.01em;text-transform:uppercase;',
      ' color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.9) 48%,transparent 56%),linear-gradient(180deg,#ffffff 0%,#d9dee5 38%,#59616c 52%,#cfe0ff 64%,#ffffff 100%);',
      ' background-size:280% 100%,100% 100%;background-repeat:no-repeat;background-position:170% 0,0 0;filter:drop-shadow(0 0 22px rgba(21,101,255,.45)) drop-shadow(0 6px 0 #111f3e);animation:sheen 5s ease-in-out 1s infinite}',
      '.big span{display:block}.big span+span{color:transparent}',
      '@keyframes sheen{0%,55%{background-position:170% 0,0 0}100%{background-position:-70% 0,0 0}}',
      '.lede{max-width:560px;margin:18px 0 0;font:400 clamp(16px,1.3vw,19px)/1.55 ' + INTER + ';color:#b8c3d6}',
      '.hud{display:flex;flex-wrap:wrap;align-items:stretch;gap:0;margin-top:24px;max-width:max-content;border:1px solid rgba(127,168,255,.35);background:rgba(7,18,36,.72);backdrop-filter:blur(8px);',
      ' clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,18px 100%,0 calc(100% - 18px))}',
      '.hud>div{padding:14px 22px;border-right:1px solid rgba(127,168,255,.2)}.hud>div:last-child{border-right:0}',
      '.hud i{display:block;font:700 11px/1 ' + RAJ + ';letter-spacing:.26em;text-transform:uppercase;color:#7fa8ff;font-style:normal}',
      '.hud b{display:block;margin-top:6px;font:700 30px/1 ' + RAJ + ';color:#fff;font-variant-numeric:tabular-nums}',
      '.hud b small{font-size:15px;color:#b8c3d6;margin-left:2px}',
      '.hud .hr b{font:600 15px/1.35 ' + INTER + ';max-width:340px}',
      '.cta{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:24px}',
      '.go{display:inline-flex;align-items:center;gap:10px;padding:16px 26px;background:#1565ff;color:#fff;text-decoration:none;font:700 17px/1 ' + RAJ + ';letter-spacing:.14em;text-transform:uppercase;',
      ' clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);box-shadow:0 0 30px rgba(21,101,255,.5);transition:filter .2s}',
      '.go:hover{filter:brightness(1.15)}.go:focus-visible{outline:2px solid #fff;outline-offset:4px}',
      '.cue{display:inline-flex;align-items:center;gap:8px;border:0;background:none;cursor:pointer;color:#b8c3d6;font:700 14px/1 ' + RAJ + ';letter-spacing:.2em;text-transform:uppercase;padding:14px 6px}',
      '.cue:hover{color:#fff}.cue:focus-visible{outline:2px solid #7fa8ff;outline-offset:4px}.cue svg{width:16px;height:16px;animation:bob 1.8s ease-in-out infinite}@keyframes bob{50%{transform:translateY(4px)}}',
      '.strobe{position:absolute;inset:0;z-index:6;pointer-events:none;background:radial-gradient(circle at 50% 30%,rgba(207,224,255,.9),rgba(21,101,255,.25) 50%,transparent 75%);opacity:0}',
      '.strobe.on{animation:str 1.6s steps(1) both}@keyframes str{0%,20%,40%{opacity:.85}10%,30%,50%{opacity:0}60%{opacity:.4}100%{opacity:0}}',
      '@media (max-width:760px){.wrap{padding:150px 20px 110px}.big{font-size:clamp(58px,17.5vw,92px)}.hud{max-width:100%}.hud>div{padding:12px 14px}.hud b{font-size:24px}.hud .hr{flex-basis:100%;border-right:0;border-top:1px solid rgba(127,168,255,.2)}',
      ' .tag{font-size:12px;letter-spacing:.24em}.go{font-size:15px;padding:15px 20px}}',
      '@media (prefers-reduced-motion:reduce){.big{animation:none}.cue svg{animation:none}}'
    ].join('');

    function place(h) {
      var m = document.querySelector('main#top') || document.querySelector('main');
      var hd = document.querySelector('#siteHeader');
      if (K.replaceHero(h, 'main .hero')) {} else if (m) m.insertBefore(h, m.firstChild); else if (hd) hd.insertAdjacentElement('afterend', h); else document.body.insertBefore(h, document.body.firstChild);
      function hh() { h.style.setProperty('--hh', K.headerH('#siteHeader') + 'px'); }
      hh(); addEventListener('resize', hh);
    }

    function mount(r) {
      stage = K.mk('div', 'st');
      stage.innerHTML = '<video class="vid" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video><div class="tint"></div><div class="wash"></div>' +
        '<div class="wrap"><div class="tag"></div><h2 class="big"></h2><p class="lede"></p><div class="hud"></div>' +
        '<div class="cta"><a class="go" href="' + K.esc(BOOK) + '"></a><button class="cue" type="button">Into the bay<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="#7fa8ff" stroke-width="2.4" stroke-linecap="round"/></svg></button></div></div>' +
        '<div class="strobe"></div>';
      r.appendChild(stage);
      var v = stage.querySelector('.vid');
      v.poster = K.asset('poster-xw-carwash-hero-loop.jpg');
      if (!K.reduce) { v.src = K.asset('xw-carwash-hero-loop.mp4'); v.muted = true; var pl = v.play(); if (pl && pl.catch) pl.catch(function () {}); }
      ['tag', 'big', 'lede', 'hud', 'go', 'wash', 'strobe'].forEach(function (k) { els[k] = stage.querySelector('.' + k); });
      stage.querySelector('.cue').onclick = K.next;
      foam = K.layer(stage, 2); runFoam();
      hex = K.layer(stage, 4); runHex();
    }

    /* ---- the bay's hex tube lights overhead, chasing red/green (blue/white at New Year) ---- */
    function runHex() {
      var cells = [];
      function build() {
        cells = []; var W = hex.W, mob = W < 760, R = mob ? 26 : 40, h = R * Math.sqrt(3), cols = Math.ceil(W / (R * 1.5)) + 2, rows = mob ? 2 : 2;
        for (var q = -1; q < cols; q++) for (var rr = 0; rr < rows; rr++) {
          var x = q * R * 1.5, y = (mob ? 30 : 34) + rr * h + (q & 1 ? h / 2 : 0);
          if (rr === rows - 1 && (q & 1)) continue;
          cells.push({ x: x, y: y, R: R, k: q + rr * 3 });
        }
      }
      build(); hex.onsize = build;
      hex.loop(function (dt, t) {
        var c = hex.ctx; c.clearRect(0, 0, hex.W, hex.H);
        var pal = mode === 'ny' ? ['#cfe0ff', '#1565ff'] : ['#ff3b47', '#2bd16a'];
        var head = (t / 90) % (cells.length + 12);
        cells.forEach(function (h, i) {
          var near = Math.max(0, 1 - Math.abs(((h.k + 40) % (cells.length / 2 + 6)) - head % (cells.length / 2 + 6)) / 5);
          var col = pal[(h.k & 1)], a = K.reduce ? .85 : .45 + .55 * near;
          c.save(); c.shadowColor = col; c.shadowBlur = 18 * a; c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = 4; c.lineJoin = 'round';
          c.beginPath();
          for (var j = 0; j < 6; j++) { var an = j * Math.PI / 3; var px = h.x + Math.cos(an) * h.R * .86, py = h.y + Math.sin(an) * h.R * .86; j ? c.lineTo(px, py) : c.moveTo(px, py); }
          c.closePath(); c.stroke();
          c.globalAlpha = a * .9; c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.shadowBlur = 0; c.stroke(); c.restore();
        });
        if (K.reduce) return false;
      });
    }

    /* ---- wash foam drifting down like snow ---- */
    function runFoam() {
      var P = [];
      function f(y) { var z = Math.random(); return { x: Math.random() * foam.W, y: y, z: z, r: 2 + z * 7, v: 14 + z * 40, ph: Math.random() * 7, b: Math.random() < .35 }; }
      function seed() { P = []; var n = Math.round(foam.W * foam.H / 11000); for (var i = 0; i < n; i++) P.push(f(Math.random() * foam.H)); }
      seed(); foam.onsize = seed;
      foam.loop(function (dt, t) {
        var c = foam.ctx; c.clearRect(0, 0, foam.W, foam.H);
        P.forEach(function (p, i) {
          if (!K.reduce) { p.y += p.v * dt; p.x += Math.sin(t / 1300 + p.ph) * 18 * dt; if (p.y > foam.H + 12) P[i] = f(-12); }
          var a = .25 + p.z * .55;
          if (p.b) { c.strokeStyle = 'rgba(207,224,255,' + a + ')'; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.stroke();
            c.fillStyle = 'rgba(255,255,255,' + a * .8 + ')'; c.beginPath(); c.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .22, 0, 7); c.fill(); }
          else { var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
        });
        if (K.reduce) return false;
      });
    }

    function daysTo(m, d) { var n = K.today(), a = Date.UTC(n.y, n.m - 1, n.d), b = Date.UTC(n.y, m - 1, d); return Math.round((b - a) / 864e5); }
    function hudHtml(p) {
      var h = K.hoursList(), out = '';
      if (p.id === 'festive') { var dx = daysTo(12, 25); out += '<div><i>Holidays in</i><b>' + dx + '<small>' + (dx === 1 ? 'DAY' : 'DAYS') + '</small></b></div>'; }
      if (p.id === 'countdown') { out += ['Days', 'Hrs', 'Min', 'Sec'].map(function (l, i) { return '<div><i>' + l + '</i><b class="n' + i + '">00</b></div>'; }).join(''); }
      if (p.id === 'christmas') out += '<div><i>Bay status</i><b>HOLIDAYS</b></div>';
      if (p.id === 'newyear') out += '<div><i>Year</i><b>' + p.year + '</b></div>';
      if (h.length) out += '<div class="hr"><i>Holiday hours</i><b>' + h.map(function (x) { return (x.k ? K.esc(x.k) + ': ' : '') + K.esc(x.v); }).join('<br>') + '</b></div>';
      return out;
    }
    function show(p) {
      var key = p.id + p.year; if (key === built) return; built = key;
      mode = p.id === 'newyear' ? 'ny' : 'xmas';
      els.wash.style.setProperty('--a', mode === 'ny' ? '#1565ff' : '#d41f2c'); els.wash.style.setProperty('--b', mode === 'ny' ? '#cfe0ff' : '#17a34a');
      var C = {
        festive: ['Xtreme WorX · Festive season', 'Season’s', 'Greetings', 'Arrive for the holidays in a car that shines. Get your wash in before the 24th.', 'Book a wash before the 24th'],
        christmas: ['Xtreme WorX · Happy holidays', 'Happy', 'Holidays', 'From the whole Xtreme WorX team: thank you for trusting us with your car this year.', 'Book your New Year shine'],
        countdown: ['Xtreme WorX · Countdown to ' + p.year, 'Almost', String(p.year), 'Start the new year clean. The countdown is on.', 'Book a fresh-start wash'],
        newyear: ['Xtreme WorX · Happy New Year', 'Fresh start,', String(p.year), 'Happy New Year from the bay. Here’s to a cleaner ' + p.year + '.', 'Book a wash']
      }[p.id];
      els.tag.textContent = C[0];
      els.big.innerHTML = '<span>' + K.esc(C[1]) + '</span><span>' + K.esc(C[2]) + '</span>';
      els.lede.textContent = C[3];
      els.go.textContent = C[4];
      els.hud.innerHTML = hudHtml(p); els.hud.hidden = !els.hud.innerHTML;
      tick(p);
    }
    function tick(p) {
      if (p.id !== 'countdown') return;
      var l = K.left(p), v = [l.d, l.h, l.m, l.s];
      for (var i = 0; i < 4; i++) { var b = els.hud.querySelector('.n' + i); if (b) b.textContent = K.pad(v[i]); }
    }

    /* ---- midnight: hex strobe + sparks off the bay lights ---- */
    function burst() {
      mode = 'ny'; els.strobe.classList.remove('on'); void els.strobe.offsetWidth; els.strobe.classList.add('on');
      var L = K.layer(stage, 5), P = [], el = 0;
      for (var w = 0; w < 6; w++) setTimeout(function () { spray(L.W * (.1 + Math.random() * .8), L.W < 760 ? 60 : 80); }, w * 420);
      function spray(x, y) {
        for (var i = 0; i < (L.W < 760 ? 60 : 110); i++) { var a = Math.PI * (.05 + Math.random() * .9), v = 200 + Math.random() * 520; P.push({ x: x, y: y, vx: Math.cos(a) * v * (Math.random() < .5 ? -1 : 1), vy: Math.sin(a) * v * .6, l: 1, c: Math.random() < .5 ? '#cfe0ff' : (Math.random() < .5 ? '#1565ff' : '#ffd27a') }); }
      }
      L.loop(function (dt) {
        el += dt; var c = L.ctx; c.clearRect(0, 0, L.W, L.H); c.lineCap = 'round';
        P.forEach(function (p) {
          p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * .7; if (p.l <= 0) return;
          c.strokeStyle = p.c; c.globalAlpha = p.l; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .03, p.y - p.vy * .03); c.stroke();
        });
        c.globalAlpha = 1; P = P.filter(function (p) { return p.l > 0 && p.y < L.H + 20; });
        if (el > 3.2 && !P.length) return false;
      });
    }

    return { css: css, place: place, mount: mount, show: show, tick: tick, burst: burst, under: function () { return K.headerH('#siteHeader'); } };
  }


  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
