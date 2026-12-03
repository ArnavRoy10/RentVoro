/* RentVoro hero: plays the frame sequence as the visitor scrolls through the hero. */
(function () {
  var track = document.getElementById('hxTrack'), canvas = document.getElementById('hxCanvas');
  if (!track || !canvas) return;
  var ctx = canvas.getContext('2d'), N = 180, frames = new Array(N), cur = 0, drawn = -1;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) track.classList.add('hx-static');

  function src(i) { return 'frames/f' + String(i + 1).padStart(3, '0') + '.webp'; }
  function load(i) { var im = new Image(); im.decoding = 'async'; im.src = src(i); frames[i] = im; return im; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function nearest(i) {                       // closest frame already downloaded
    for (var k = 0; k < N; k++) {
      var a = frames[i - k], b = frames[i + k];
      if (ready(a)) return a; if (ready(b)) return b;
    }
    return null;
  }
  function size() {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); drawn = -1;
  }
  function draw(i) {
    var im = nearest(i); if (!im) return;
    var cw = canvas.width, ch = canvas.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function progress() {
    var r = track.getBoundingClientRect(), total = r.height - window.innerHeight * 1.45;   // finish before the next section overlaps
    return Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  }
  function tick() {
    var r = track.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) {          // only work while the hero is on screen
      var target = still ? 0 : progress() * (N - 1);
      cur += (target - cur) * 0.14; if (Math.abs(target - cur) < 0.02) cur = target;
      var i = Math.round(cur);
      if (i !== drawn) { draw(i); drawn = i; }
    }
    requestAnimationFrame(tick);
  }

  var first = load(0);
  first.onload = function () { size(); draw(0); drawn = 0; };
  if (!still) { var k = 1; (function more() { for (var n = 0; n < 6 && k < N; n++, k++) load(k); if (k < N) setTimeout(more, 100); })(); }
  window.addEventListener('resize', size);
  requestAnimationFrame(tick);
})();
