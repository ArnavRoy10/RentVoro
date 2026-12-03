/* RentVoro home: scroll scene below the hero.
   • Features stage (#fxTrack): plays frames3/ while pinned. The supplied frames show the fan opening and
     three printed glass cards (1-3) landing; they hold, slide away, and cards 4-6 (same glass, baked text) slide in.
     Then the video carries on, cards shatter and dissolve into a meteor shower.
   • Fixed background (.bx-bg) + meteor shower for the sections after the stage.
   Falls back to a normal grid + scrubbed background on small screens / reduced motion. */
(function () {
  var heroTrack = document.getElementById('hxTrack'), wrap = document.querySelector('.page-3d-wrap');
  var track = document.getElementById('fxTrack'), stage = document.getElementById('fxStage');
  var fxCanvas = document.getElementById('fxCanvas'), cardsEl = document.getElementById('fxCards');
  var head = stage && stage.querySelector('.fx-head'), footer = document.querySelector('footer');
  if (!heroTrack || !wrap || !track || !stage || !fxCanvas || !cardsEl) return;

  /* ---- scene constants (measured from the hold frame, video px 1280x720) ---- */
  var VW = 1280, VH = 720, TOTAL = 192, BR = 12, HOLD = 135, LAST = TOTAL - 1;   // HOLD = f136: the three printed cards have landed   // frames3: f013-f192 = the video (f001-f012 are not used)
  var SPR = { x: 153, y: 149, w: 998, h: 512 };
  var SLOTS = [{ cx: 314, cy: 357, w: 236, h: 326, a: -2 }, { cx: 640.5, cy: 363, w: 218, h: 304, a: 0 }, { cx: 976, cy: 355, w: 236, h: 324, a: 2.5 }];
  var T = { land: 0.36, holdA: 0.50, swap: 0.62, holdB: 0.78 };   // scroll timeline inside the stage (0..1)

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [];   // HTML overlay cards removed: the supplied frames carry the cards
  var vw = 0, vh = 0, live = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function viewW() { return document.documentElement.clientWidth || window.innerWidth; }

  /* ---- images ---- */
  var plate = mk0('frames3/plate.webp'), spriteA = mk0('frames3/spriteA.webp'), spriteB = mk0('frames3/spriteB.webp'), textB = mk0('frames3/textB.webp');
  var frames = new Array(TOTAL);
  function mk0(src) { var im = new Image(); im.decoding = 'async'; im.src = src; return im; }
  function mk(src) { var im = new Image(); im.decoding = 'async'; im.src = src; return im; }
  function ok(im) { return im && im.complete && im.naturalWidth; }
  function loadFrame(i) { return (frames[i] = mk('frames3/f' + String(i + 1).padStart(3, '0') + '.webp')); }
  function nearest(i) {
    for (var k = 0; k < TOTAL; k++) { var a = frames[i - k], b = frames[i + k]; if (ok(a)) return a; if (ok(b)) return b; }
    return null;
  }

  /* ---- canvases ---- */
  var holder = document.createElement('div'); holder.className = 'bx-bg'; holder.setAttribute('aria-hidden', 'true');
  var bgCanvas = document.createElement('canvas'), scrim = document.createElement('div'), bgMeteor = document.createElement('canvas');
  scrim.className = 'bx-scrim'; bgMeteor.className = 'bx-meteor';
  holder.appendChild(bgCanvas); holder.appendChild(scrim); holder.appendChild(bgMeteor); document.body.insertBefore(holder, document.body.firstChild);
  var fxMeteor = document.createElement('canvas'); fxMeteor.className = 'bx-meteor'; stage.insertBefore(fxMeteor, head || cardsEl);
  var bctx = bgCanvas.getContext('2d'), fctx = fxCanvas.getContext('2d'), mbctx = bgMeteor.getContext('2d'), mfctx = fxMeteor.getContext('2d');
  var bgKey = '';

  function sizeCanvases() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    [bgCanvas, fxCanvas, bgMeteor, fxMeteor].forEach(function (c) { c.width = Math.round(vw * d); c.height = Math.round(vh * d); });
    [bctx, fctx, mbctx, mfctx].forEach(function (c) { c.setTransform(d, 0, 0, d, 0, 0); });
    bgKey = '';
  }
  function cover() { var s = Math.max(vw / VW, vh / VH); return { s: s, ox: (vw - VW * s) / 2, oy: (vh - VH * s) / 2 }; }
  function drawBg() {                                          // clean starfield plate (falls back to the last video frame until it loads)
    var im = ok(plate) ? plate : nearest(LAST), key = ok(plate) ? 'plate' : 'last'; if (!im) return;
    if (key === bgKey) return;
    var g = cover(); bctx.globalAlpha = 1; bctx.drawImage(im, g.ox, g.oy, VW * g.s, VH * g.s);
    bgKey = key;
  }
  function drawBgFrame(i) {                                    // small-screen / reduced-motion: scrubbed video frame
    var key = 'f' + i; if (key === bgKey) return;
    var im = nearest(i); if (!im) return; var g = cover();
    bctx.globalAlpha = 1; bctx.drawImage(im, g.ox, g.oy, VW * g.s, VH * g.s);
    bgKey = key;
  }

  /* ---- six cards on the three glass-card slots ---- */
  function layoutCards() {
    var g = cover();
    cards.forEach(function (el, i) {
      var sl = SLOTS[i % 3], w = sl.w * g.s, h = sl.h * g.s;
      el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px';
      el.style.left = (g.ox + sl.cx * g.s - w / 2).toFixed(1) + 'px'; el.style.top = (g.oy + sl.cy * g.s - h / 2).toFixed(1) + 'px';
      el.style.setProperty('--fs', (w / 17).toFixed(2) + 'px');
    });
  }
  function placeCard(el, i, dy, alpha) {
    el.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0) rotate(' + SLOTS[i % 3].a + 'deg)';
    el.style.opacity = alpha.toFixed(3); el.style.visibility = alpha < 0.01 ? 'hidden' : 'visible';
  }
  function hideCards() { cards.forEach(function (el, i) { placeCard(el, i, 0, 0); }); }

  /* ---- meteor shower ---- */
  var meteors = [], spawnAcc = 0, lastNow = 0, lastScroll = 0;
  function spawnMeteor(big) {
    var z = 0.4 + Math.random() * 0.6, th = (143 + (Math.random() - 0.5) * 24) * Math.PI / 180;
    var fromTop = Math.random() < 0.65, x = fromTop ? Math.random() * vw * 1.1 + vw * 0.1 : vw + 60, y = fromTop ? -80 : Math.random() * vh * 0.6 - 40;
    meteors.push({ x: x, y: y, dx: Math.cos(th), dy: Math.sin(th), v: (650 + Math.random() * 950) * z * (big ? 0.7 : 1),
      len: (130 + Math.random() * 260) * z * (big ? 1.5 : 1), w: (0.8 + Math.random() * 1.5) * z * (big ? 2 : 1) + 0.3, z: z, big: big,
      warm: Math.random() < 0.18, a: 0.55 + Math.random() * 0.45 });
  }
  function stepMeteors(now, intensity, scrollY) {
    var dt = Math.min(0.05, (now - (lastNow || now)) / 1000); lastNow = now;
    var ds = scrollY - lastScroll; lastScroll = scrollY;
    if (intensity > 0.01) {
      var burst = 1 + 1.4 * Math.max(0, Math.sin(now / 3800));
      spawnAcc += dt * intensity * 2.1 * burst;
      while (spawnAcc >= 1) { spawnAcc -= 1; if (meteors.length < 46) spawnMeteor(Math.random() < 0.07); }
    }
    for (var i = meteors.length - 1; i >= 0; i--) {
      var m = meteors[i]; m.x += m.dx * m.v * dt; m.y += m.dy * m.v * dt - ds * m.z * 0.35;
      if (m.x < -m.len - 80 || m.y > vh + m.len + 80 || m.y < -400) meteors.splice(i, 1);
    }
  }
  function drawMeteors(c) {
    c.clearRect(0, 0, vw, vh); c.lineCap = 'round';
    for (var i = 0; i < meteors.length; i++) {
      var m = meteors[i], tx = m.x - m.dx * m.len, ty = m.y - m.dy * m.len;
      var g = c.createLinearGradient(tx, ty, m.x, m.y), c1 = m.warm ? '255,200,140' : '120,200,255';
      g.addColorStop(0, 'rgba(' + c1 + ',0)'); g.addColorStop(0.65, 'rgba(' + c1 + ',' + (0.35 * m.a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,255,255,' + m.a.toFixed(3) + ')');
      c.strokeStyle = g; c.lineWidth = m.w; c.beginPath(); c.moveTo(tx, ty); c.lineTo(m.x, m.y); c.stroke();
      var r = (m.big ? 9 : 4.5) * m.z + 2, h = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, r * 2.4);
      h.addColorStop(0, 'rgba(255,255,255,' + m.a.toFixed(3) + ')'); h.addColorStop(0.4, 'rgba(' + c1 + ',' + (0.45 * m.a).toFixed(3) + ')'); h.addColorStop(1, 'rgba(' + c1 + ',0)');
      c.fillStyle = h; c.beginPath(); c.arc(m.x, m.y, r * 2.4, 0, 6.2832); c.fill();
    }
  }

  /* ---- mode switch / measurements ---- */
  function decide() {
    vw = viewW(); vh = window.innerHeight;
    var want = !reduced && vw >= 900 && vw / vh >= 1.3;
    if (want !== live) {
      live = want; track.classList.toggle('fx-live', live); bgCanvas.style.transform = '';
      if (!live) { stage.style.removeProperty('--fx-fade'); stage.style.removeProperty('--fx-fade-b'); }
    }
    sizeCanvases(); if (live) { layoutCards(); hideCards(); }
  }
  var startY = 0, endY = 1;
  function measure() {
    var y = window.pageYOffset, hr = heroTrack.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    startY = y + hr.bottom - vh; endY = Math.max(startY + 1, y + wr.bottom - vh);
  }

  /* ---- stage drawing ---- */
  var P = 0;
  function drawStage(now) {
    var g = cover(), im;
    fctx.globalAlpha = 1; fctx.fillStyle = '#050a1a'; fctx.fillRect(0, 0, vw, vh);
    var fy = Math.sin(now / 1100) * 4.5 * g.s;
    var sx = g.ox + SPR.x * g.s, sy = g.oy + SPR.y * g.s, swd = SPR.w * g.s, shd = SPR.h * g.s;

    if (P < T.land) {                                           // 1) fan opens, the three printed cards fly in and land
      im = nearest(Math.round(BR + (P / T.land) * (HOLD - BR)));
      if (im) fctx.drawImage(im, g.ox, g.oy, VW * g.s, VH * g.s);
    } else if (P < T.holdB) {                                   // 2) cards 1-3 hold, slide away; cards 4-6 slide in and hold
      var drift = 1 + 0.012 * smooth((P - T.land) / (T.holdB - T.land));
      if (ok(plate)) fctx.drawImage(plate, g.ox - (drift - 1) * VW * g.s / 2, g.oy - (drift - 1) * VH * g.s / 2, VW * g.s * drift, VH * g.s * drift);
      var sw = smooth((P - T.holdA) / (T.swap - T.holdA)), D = vh * 0.95;
      var dyA = -sw * D, aA = 1 - smooth(sw * 1.3), dyB = (1 - sw) * D, aB = smooth((sw - 0.15) / 0.85);
      if (ok(spriteA) && aA > 0.01) { fctx.globalAlpha = aA; fctx.drawImage(spriteA, sx, sy + dyA + fy, swd, shd); }
      if (ok(spriteB) && aB > 0.01) { fctx.globalAlpha = aB; fctx.drawImage(spriteB, sx, sy + dyB + fy, swd, shd); }
      fctx.globalAlpha = 1;
    } else {                                                    // 3) video carries on: cards shatter and dissolve; cards 4-6 text lets go
      var u5 = clamp((P - T.holdB) / (1 - T.holdB), 0, 1);
      im = nearest(Math.round(HOLD + 1 + clamp(u5 / 0.8, 0, 1) * (LAST - HOLD - 1)));
      if (im) fctx.drawImage(im, g.ox, g.oy, VW * g.s, VH * g.s);
      var pa = smooth((u5 - 0.62) / 0.38);                      // shards dissolve into the clean starfield so the stage hands over to the page background with no seam
      if (ok(plate) && pa > 0.01) { fctx.globalAlpha = pa; fctx.drawImage(plate, g.ox, g.oy, VW * g.s, VH * g.s); fctx.globalAlpha = 1; }
      var out = 1 - smooth(u5 / 0.22);
      if (ok(textB) && out > 0.01) { fctx.globalAlpha = out; fctx.drawImage(textB, sx, sy + fy * out, swd, shd); fctx.globalAlpha = 1; }
    }
    if (head) head.style.opacity = (1 - smooth((P - 0.04) / 0.08)).toFixed(3);
  }

  /* ---- main loop ---- */
  function tick(now) {
    var y = window.pageYOffset, tr = track.getBoundingClientRect(), mI = 0, onStage = false;
    var footTop = footer ? footer.getBoundingClientRect().top : 1e5, footOp = clamp((footTop - vh * 0.2) / (vh * 0.5), 0, 1);

    if (live) {
      if (tr.bottom > -60 && tr.top < vh + 60) {
        var total = Math.max(1, tr.height - vh), raw = clamp(-tr.top / total, 0, 1);
        P += (raw - P) * 0.16; if (Math.abs(raw - P) < 0.0004) P = raw;
        stage.style.setProperty('--fx-fade', clamp(tr.top, 0, vh * 0.38).toFixed(0) + 'px');
        stage.style.setProperty('--fx-fade-b', (clamp((vh * 1.02 - tr.bottom) / (vh * 0.12), 0, 1) * vh * 0.3).toFixed(0) + 'px');   // soft bottom edge as the stage scrolls away: no hard cut
        drawStage(now);
      }
      var past = tr.bottom <= vh * 1.02;
      holder.style.opacity = past ? '1' : '0';
      if (past) {
        var stageEndY = y + tr.bottom - vh, dist = y - stageEndY, e = smooth(dist / (vh * 0.7));
        drawBg();                                                                 // clean starfield, same as the stage's final frame
        bgCanvas.style.transform = 'translate3d(0,' + (-dist * 0.04).toFixed(1) + 'px,0) scale(' + (1 + 0.1 * e).toFixed(4) + ')';
        mI = 1;
      } else if (tr.top < 0 && P > 0.84) { mI = smooth((P - 0.84) / 0.14); onStage = true; }   // shower begins as the cards dissolve
    } else {
      var vis = smooth((y - startY) / (0.55 * vh));
      holder.style.opacity = vis.toFixed(3);
      if (vis > 0.01) {
        var p = clamp((y - startY) / (endY - startY), 0, 1), t = reduced ? HOLD : BR + p * (LAST - BR);
        drawBgFrame(Math.round(t)); mI = reduced ? 0 : vis * 0.8;
      }
    }

    if (reduced) mI = 0;
    stepMeteors(now, mI, y);
    if (meteors.length || mI > 0) {
      if (onStage) { drawMeteors(mfctx); mbctx.clearRect(0, 0, vw, vh); } else { drawMeteors(mbctx); mfctx.clearRect(0, 0, vw, vh); }
    }
    bgMeteor.style.opacity = footOp.toFixed(3);
    requestAnimationFrame(tick);
  }

  /* ---- boot ---- */
  loadFrame(BR);
  function preload() { var k = BR + 1; (function more() { for (var n = 0; n < 8 && k < TOTAL; n++, k++) loadFrame(k); if (k < TOTAL) setTimeout(more, 90); })(); }
  setTimeout(preload, 500);
  decide(); measure(); lastScroll = window.pageYOffset;
  window.addEventListener('resize', function () { decide(); measure(); });
  window.addEventListener('load', function () { measure(); setTimeout(measure, 600); });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(wrap);
  requestAnimationFrame(tick);
})();
