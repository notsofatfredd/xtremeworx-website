/*! AXIEL Festive · xtremeworx.co.za · 2026-12-10 · bespoke design
 *  Their own bay, dressed for the season: XW's real hero photo (hex ceiling over the M4), their glass panel and pill buttons, chrome SEASON'S GREETINGS / HAPPY HOLIDAYS, soft snowfall and warm twinkles on the bay lights. Replaces the hero until 8 Jan. Blue-white sparks at midnight.
 *  1–23 Dec greetings  to  24–26 Dec Happy holidays  to  27–31 Dec countdown  to  midnight  to  1–7 Jan Happy New Year  to  off.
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

  /* ===== Xtreme WorX v4: their own bay, dressed for the season =====
     XW's real hero photo (hex ceiling over the M4), their glass panel, their pill buttons.
     Christmas = soft snowfall + warm twinkles on the bay lights. Replaces the hero for the season.
     (v3 neon red/green hex strip + video: rejected 12-10 as the weakest of the four.) */
  function DESIGN(K) {
    K.font('AXF Rajdhani', 'rajdhani-700-latin.woff2', { weight: '700' });
    var BOOK = K.A('book', 'https://book.xtremeworx.co.za/book');
    var QUEUE = K.A('queue', 'https://book.xtremeworx.co.za/queue');
    var INTER = 'Inter,"Segoe UI",Arial,sans-serif', RAJ = '"AXF Rajdhani",Rajdhani,"Arial Narrow",Arial,sans-serif';
    var stage, els = {}, snow, glow, built = '', mode = 'xmas';

    var css = [
      '.st{position:relative;min-height:max(620px,calc(92svh - 0px));display:flex;align-items:flex-end;overflow:hidden;background:#050505;color:#f8fafc;font-family:' + INTER + '}',
      '.ph{position:absolute;inset:-2%;background:#050505 center 35%/cover no-repeat;animation:drift 26s ease-in-out infinite alternate;will-change:transform}',
      '@keyframes drift{from{transform:scale(1)}to{transform:scale(1.06) translateY(-1%)}}',
      '.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,5,5,.5) 0%,rgba(5,5,5,.1) 28%,rgba(5,5,5,.3) 62%,rgba(5,5,5,.94) 100%),',
      ' linear-gradient(90deg,rgba(5,5,5,.55) 0%,rgba(5,5,5,0) 55%)}',
      '.wrap{position:relative;z-index:3;width:100%;max-width:1240px;margin:0 auto;padding:48px 24px 72px}',
      '.pn{max-width:500px;background:rgba(5,5,5,.5);border:1px solid rgba(217,222,229,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:18px;padding:30px 32px 32px;',
      ' box-shadow:0 30px 80px rgba(0,0,0,.45)}',
      '.lg{display:block;width:210px;max-width:60%;height:auto;filter:drop-shadow(0 8px 24px rgba(0,0,0,.5))}',
      '.eb{display:flex;align-items:center;gap:10px;margin-top:22px;font:700 13px/1 ' + RAJ + ';letter-spacing:.3em;text-transform:uppercase;color:#9fbcff}',
      '.eb svg{width:14px;height:14px;flex:none}',
      '.big{margin:10px 0 0;font:700 clamp(54px,5.6vw,84px)/.88 ' + RAJ + ';letter-spacing:.005em;text-transform:uppercase;',
      ' color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.95) 48%,transparent 56%),linear-gradient(180deg,#ffffff 0%,#e4e8ee 40%,#8a93a0 54%,#dfe9ff 68%,#ffffff 100%);',
      ' background-size:280% 100%,100% 100%;background-repeat:no-repeat;background-position:170% 0,0 0;filter:drop-shadow(0 2px 0 rgba(17,31,62,.9)) drop-shadow(0 0 18px rgba(21,101,255,.28));animation:sheen 6s ease-in-out 1.2s infinite}',
      '.big span{display:block}',
      '@keyframes sheen{0%,60%{background-position:170% 0,0 0}100%{background-position:-70% 0,0 0}}',
      '.lede{margin:14px 0 0;font:400 16px/1.55 ' + INTER + ';color:#c4cdda;max-width:420px}',
      '.info{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}',
      '.chip{display:inline-flex;align-items:baseline;gap:8px;padding:9px 14px;border-radius:12px;background:rgba(21,101,255,.12);border:1px solid rgba(127,168,255,.28)}',
      '.chip i{font:700 11px/1 ' + RAJ + ';letter-spacing:.22em;text-transform:uppercase;color:#9fbcff;font-style:normal}',
      '.chip b{font:700 20px/1 ' + RAJ + ';color:#fff;font-variant-numeric:tabular-nums}',
      '.chip.hr b{font:600 13px/1.4 ' + INTER + '}',
      '.cd{display:flex;gap:8px;margin-top:18px}.cd[hidden]{display:none}',
      '.cd div{min-width:64px;padding:10px 8px 8px;text-align:center;border-radius:12px;background:rgba(5,5,5,.55);border:1px solid rgba(127,168,255,.3)}',
      '.cd b{display:block;font:700 30px/1 ' + RAJ + ';color:#fff;font-variant-numeric:tabular-nums}',
      '.cd i{display:block;margin-top:5px;font:700 10px/1 ' + RAJ + ';letter-spacing:.2em;text-transform:uppercase;color:#9fbcff;font-style:normal}',
      '.cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}',
      '.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:999px;font:700 14px/1 ' + RAJ + ';letter-spacing:.08em;text-transform:uppercase;text-decoration:none;',
      ' border:1px solid transparent;color:#f8fafc;transition:transform .15s ease,box-shadow .15s ease,border-color .15s,color .15s}',
      '.btn.p{background:#1565ff;box-shadow:0 8px 24px rgba(21,101,255,.35)}.btn.p:hover{transform:translateY(-1px);box-shadow:0 12px 30px rgba(21,101,255,.45)}',
      '.btn.g{border-color:rgba(217,222,229,.35)}.btn.g:hover{border-color:#1565ff;color:#7fa8ff}',
      '.btn:focus-visible{outline:2px solid #fff;outline-offset:3px}',
      '@media (max-width:760px){.st{min-height:max(640px,calc(100svh - var(--hh,0px)))}.wrap{padding:28px 14px 30px}.pn{padding:22px 20px 24px;border-radius:16px}',
      ' .lg{width:170px}.big{font-size:clamp(46px,14vw,64px)}.lede{font-size:15px}.cd div{min-width:0;flex:1}.cd b{font-size:24px}.cta{gap:10px}.btn{font-size:13px;padding:11px 16px}}',
      '@media (prefers-reduced-motion:reduce){.ph,.big{animation:none}}'
    ].join('');

    var FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" fill="none" stroke="#9fbcff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    function place(h) {
      var m = document.querySelector('main#top') || document.querySelector('main');
      var hd = document.querySelector('#siteHeader');
      if (K.replaceHero(h, 'main .hero')) {} else if (m) m.insertBefore(h, m.firstChild); else if (hd) hd.insertAdjacentElement('afterend', h); else document.body.insertBefore(h, document.body.firstChild);
      function hh() { h.style.setProperty('--hh', K.headerH('#siteHeader') + 'px'); }
      hh(); addEventListener('resize', hh);
    }

    function mount(r) {
      stage = K.mk('div', 'st');
      stage.innerHTML = '<div class="ph"></div><div class="scrim"></div>' +
        '<div class="wrap"><div class="pn">' +
        '<img class="lg" alt="Xtreme WorX" width="680" height="300">' +
        '<div class="eb">' + FLAKE + '<span></span></div><h2 class="big"></h2><p class="lede"></p>' +
        '<div class="info"></div><div class="cd" hidden></div>' +
        '<div class="cta"><a class="btn p" href="' + K.esc(BOOK) + '"></a><a class="btn g" href="' + K.esc(QUEUE) + '">Join the wash queue</a><a class="btn g" href="#gallery">See the work</a></div>' +
        '</div></div>';
      r.appendChild(stage);
      stage.querySelector('.ph').style.backgroundImage = 'url("' + K.asset('xw-bay-m4.jpg') + '")';
      var lg = stage.querySelector('.lg'); lg.src = K.asset('xw-logo-secondary-680.png');
      els.eb = stage.querySelector('.eb span');
      ['big', 'lede', 'info', 'cd'].forEach(function (k) { els[k] = stage.querySelector('.' + k); });
      els.go = stage.querySelector('.btn.p');
      stage.querySelector('a[href="#gallery"]').onclick = function (e) {
        var g = document.getElementById('gallery'); if (g) { e.preventDefault(); g.scrollIntoView({ behavior: K.reduce ? 'auto' : 'smooth' }); }
      };
      glow = K.layer(stage, 2); runGlow();
      snow = K.layer(stage, 4); runSnow();
    }

    /* ---- warm twinkles across the bay ceiling (top band of the photo) ---- */
    function runGlow() {
      var T = [];
      function seed() {
        T = []; var n = glow.W < 760 ? 14 : 26;
        for (var i = 0; i < n; i++) T.push({ x: glow.W * (.12 + Math.random() * .8), y: glow.H * (.03 + Math.random() * .3), r: 1.2 + Math.random() * 1.8, ph: Math.random() * 7, sp: .6 + Math.random() * 1.2, w: Math.random() < .55 });
      }
      seed(); glow.onsize = seed;
      glow.loop(function (dt, t) {
        var c = glow.ctx; c.clearRect(0, 0, glow.W, glow.H);
        T.forEach(function (s) {
          var a = K.reduce ? .6 : .25 + .75 * Math.pow(.5 + .5 * Math.sin(t / 1000 * s.sp + s.ph), 3);
          var col = mode === 'ny' ? (s.w ? '255,255,255' : '159,188,255') : (s.w ? '255,226,170' : '255,255,255');
          var g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 9);
          g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.25, 'rgba(' + col + ',' + a * .35 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
          c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r * 9, 0, 7); c.fill();
          c.strokeStyle = 'rgba(' + col + ',' + a * .8 + ')'; c.lineWidth = 1; c.beginPath();
          c.moveTo(s.x - s.r * 5, s.y); c.lineTo(s.x + s.r * 5, s.y); c.moveTo(s.x, s.y - s.r * 5); c.lineTo(s.x, s.y + s.r * 5); c.stroke();
        });
        if (K.reduce) return false;
      });
    }

    /* ---- real snowfall: soft flakes in three depths, sparse, slow ---- */
    function runSnow() {
      var P = [];
      function f(y) { var z = Math.random(); z = z * z; return { x: Math.random() * snow.W, y: y, z: z, r: .8 + z * 3.4, v: 18 + z * 46, sw: 10 + z * 26, ph: Math.random() * 7 }; }
      function seed() { P = []; var n = Math.round(snow.W * snow.H / (snow.W < 760 ? 5200 : 7000)); for (var i = 0; i < n; i++) P.push(f(Math.random() * snow.H)); }
      seed(); snow.onsize = seed;
      snow.loop(function (dt, t) {
        var c = snow.ctx; c.clearRect(0, 0, snow.W, snow.H);
        P.forEach(function (p, i) {
          if (!K.reduce) { p.y += p.v * dt; p.x += Math.sin(t / 1600 + p.ph) * p.sw * dt; if (p.y > snow.H + 8) P[i] = f(-8); }
          var a = .35 + p.z * .55, R = p.r * (p.z > .6 ? 2.2 : 1.6);
          var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
          g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(.45, 'rgba(240,246,255,' + a * .7 + ')'); g.addColorStop(1, 'rgba(240,246,255,0)');
          c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, R, 0, 7); c.fill();
        });
        if (K.reduce) return false;
      });
    }

    function daysTo(m, d) { var n = K.today(), a = Date.UTC(n.y, n.m - 1, n.d), b = Date.UTC(n.y, m - 1, d); return Math.round((b - a) / 864e5); }
    function infoHtml(p) {
      var h = K.hoursList(), out = '';
      if (p.id === 'festive') { var dx = daysTo(12, 24); if (dx > 0) out += '<div class="chip"><i>Book before the 24th</i><b>' + dx + ' day' + (dx === 1 ? '' : 's') + ' left</b></div>'; }
      if (h.length) out += '<div class="chip hr"><i>Holiday hours</i><b>' + h.map(function (x) { return (x.k ? K.esc(x.k) + ': ' : '') + K.esc(x.v); }).join(' · ') + '</b></div>';
      return out;
    }
    function show(p) {
      var key = p.id + p.year; if (key === built) return; built = key;
      mode = p.id === 'newyear' ? 'ny' : 'xmas';
      var C = {
        festive: ['Festive season', 'Season’s', 'Greetings', 'Arrive for the holidays in a car that shines. Get your wash or detail in before the 24th.', 'Book detailing & PPF'],
        christmas: ['Happy holidays', 'Happy', 'Holidays', 'From the whole Xtreme WorX team: thank you for trusting us with your car this year.', 'Book your New Year shine'],
        countdown: ['Counting down to ' + p.year, 'Almost', String(p.year), 'Start the new year clean. The countdown is on.', 'Book a fresh-start detail'],
        newyear: ['Happy New Year', 'Fresh start,', String(p.year), 'Happy New Year from the bay. Here’s to a cleaner ' + p.year + '.', 'Book detailing & PPF']
      }[p.id];
      els.eb.textContent = C[0];
      els.big.innerHTML = '<span>' + K.esc(C[1]) + '</span><span>' + K.esc(C[2]) + '</span>';
      els.lede.textContent = C[3];
      els.go.innerHTML = K.esc(C[4]) + ' <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" style="vertical-align:-0.15em"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      els.info.innerHTML = infoHtml(p); els.info.hidden = !els.info.innerHTML;
      var cd = p.id === 'countdown';
      els.cd.hidden = !cd;
      if (cd) els.cd.innerHTML = ['Days', 'Hrs', 'Min', 'Sec'].map(function (l, i) { return '<div><b class="n' + i + '">00</b><i>' + l + '</i></div>'; }).join('');
      tick(p);
    }
    function tick(p) {
      if (p.id !== 'countdown') return;
      var l = K.left(p), v = [l.d, l.h, l.m, l.s];
      for (var i = 0; i < 4; i++) { var b = els.cd.querySelector('.n' + i); if (b) b.textContent = K.pad(v[i]); }
    }

    /* ---- midnight: a burst of blue-white sparks off the bay lights (no strobe) ---- */
    function burst() {
      mode = 'ny';
      var L = K.layer(stage, 5), P = [], el = 0;
      for (var w = 0; w < 5; w++) setTimeout(function () { spray(L.W * (.25 + Math.random() * .6), L.H * (.06 + Math.random() * .16)); }, w * 480);
      function spray(x, y) {
        for (var i = 0; i < (L.W < 760 ? 50 : 90); i++) { var a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 380; P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, l: 1, c: Math.random() < .5 ? '#ffffff' : (Math.random() < .6 ? '#7fa8ff' : '#1565ff') }); }
      }
      L.loop(function (dt) {
        el += dt; var c = L.ctx; c.clearRect(0, 0, L.W, L.H); c.lineCap = 'round';
        P.forEach(function (p) {
          p.vy += 260 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * .6; if (p.l <= 0) return;
          c.strokeStyle = p.c; c.globalAlpha = p.l; c.lineWidth = 1.8; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); c.stroke();
        });
        c.globalAlpha = 1; P = P.filter(function (p) { return p.l > 0 && p.y < L.H + 20; });
        if (el > 3.2 && !P.length) return false;
      });
    }

    return { css: css, place: place, mount: mount, show: show, tick: tick, burst: burst, under: function () { return K.headerH('#siteHeader'); } };
  }


  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
