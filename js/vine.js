/* Vine: the hover for every plain text link (home page + case studies).
   Each link gets its own leafy branch drawn to exactly its text width, ending in a tip where the text ends.
   css/vine.css grows it on hover: the bark extends left to right, the tendrils draw along it, and each leaf
   sprouts once the branch reaches it. Colours come from css/vine.css, never from here.
   A link is drawn once it has a width (some start hidden) and redrawn if its width changes. */
(function () {
  var H = 40;            // drawing height in SVG units; css/vine.css sets how tall that is on screen
  var GROW_MS = 450;    // keep in step with --vine-grow-time in css/vine.css

  function n(v) { return (Math.round(v * 10) / 10).toString(); }

  function draw(W) {
    var parts = { back: [], bark: [], front: [], leaves: [] };
    var base = function (x) { return 21 + 1.6 * Math.sin(x / 46) - 3.2 * Math.exp(-x / 9); };
    var taper = function (x) {
      var start = Math.min(1, 0.5 + 0.5 * Math.max(0, x - 2) / 12);   // rounded stub at the left
      return (7 * Math.pow(Math.max(0, 1 - x / W), 0.6) + 0.5) * start;  // thins to a tip at the right
    };

    function ribbon(cy, w, cls, x0, x1) {
      var top = [], bot = [];
      for (var x = x0; x <= x1; x += 3) { top.push(n(x) + ' ' + n(cy(x) - w(x) / 2)); bot.unshift(n(x) + ' ' + n(cy(x) + w(x) / 2)); }
      top.push(n(x1) + ' ' + n(cy(x1))); // pointed end
      parts.bark.push('<path class="' + cls + '" d="M' + top.concat(bot).join(' L') + 'Z"/>');
    }
    function wave(list, cls, x0, x1, amp, period, phase, curl) {
      var pts = [];
      for (var x = x0; x <= x1; x += 2) pts.push([x, base(x) + amp * Math.sin(2 * Math.PI * x / period + phase)]);
      if (curl) {   // a small spiral at the tendril's end
        var e = pts[pts.length - 1], dir = curl;
        for (var t = 0; t <= 1.6 * Math.PI; t += 0.35) {
          var r = 3.2 * (1 - t / (2 * Math.PI));
          pts.push([e[0] + 3.2 - r * Math.cos(t), e[1] + dir * r * Math.sin(t)]);
        }
      }
      list.push('<path class="' + cls + '" pathLength="1" d="M' + pts.map(function (p) { return n(p[0]) + ' ' + n(p[1]); }).join(' L') + '"/>');
    }
    function leaf(x, y, a, s, cls, w, L) {
      L = L || 10; var h = L * w;
      var delay = Math.round(40 + Math.min(1, x / W) * GROW_MS * 0.85);
      parts.leaves.push(
        '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + a + ') scale(' + s + ')">' +
        '<g class="vine__sprout" style="--vine-delay:' + delay + 'ms">' +
        '<path class="' + cls + '" d="M0 0C' + n(L * .3) + ' -' + n(h) + ' ' + n(L * .7) + ' -' + n(h) + ' ' + L + ' 0C' + n(L * .7) + ' ' + n(h * .85) + ' ' + n(L * .3) + ' ' + n(h * .85) + ' 0 0Z"/>' +
        '<path class="vine__vein" d="M1 0L' + n(L * .85) + ' 0"/></g></g>');
    }
    function palm(x, angles, s, cls) { var y = base(x) - 6; angles.forEach(function (a) { leaf(x, y, a, s, cls, 0.15, 13); }); }
    function broad(x, s) {
      var y = base(x) - 1;
      leaf(x - 3, y, -115, 1.5 * s, 'vine__leaf vine__leaf--mid', .36);
      leaf(x, y, -84, 1.75 * s, 'vine__leaf', .36);
      leaf(x + 3, y, -56, 1.3 * s, 'vine__leaf vine__leaf--light', .36);
    }
    function fern(x, a, s) {
      var y = base(x), r = a * Math.PI / 180, len = 13 * s / .6, dx = Math.cos(r), dy = Math.sin(r);
      parts.front.push('<path class="vine__tendril vine__tendril--fine" pathLength="1" d="M' + n(x) + ' ' + n(y) + 'L' + n(x + dx * len) + ' ' + n(y + dy * len) + '"/>');
      for (var i = 1; i <= 4; i++) {
        var t = i / 5, k = s * (1 - t * .45);
        leaf(x + dx * len * t, y + dy * len * t, a - 50, k, 'vine__leaf vine__leaf--light', .26);
        leaf(x + dx * len * t, y + dy * len * t, a + 50, k, 'vine__leaf vine__leaf--light', .26);
      }
      leaf(x + dx * len, y + dy * len, a, s * .55, 'vine__leaf vine__leaf--light', .26);
    }
    function bud(x, y, a) { leaf(x, y, a, .5, 'vine__leaf vine__leaf--light', .45); }

    // tendril behind the bark, the bark's three twisting strands, and a shine along the light one
    wave(parts.back, 'vine__tendril', 6, W - 4, 6.5, 76, 2.2, 0);
    ribbon(base, taper, 'vine__bark', 0, W);
    var twist = function (x) { return base(x) + 2.4 * Math.sin(x * 2 * Math.PI / 68 + .6); };
    ribbon(twist, function (x) { return taper(x) * .42; }, 'vine__bark vine__bark--light', 10, W - 3);
    ribbon(function (x) { return base(x) - 1.8 * Math.sin(x * 2 * Math.PI / 68 + .6); },
      function (x) { return taper(x) * .24; }, 'vine__bark vine__bark--dark', 14, W - 6);
    parts.bark.push('<circle class="vine__bark" cx="2" cy="' + n(base(2)) + '" r="' + n(taper(2) / 2) + '"/>');
    // front tendril, ending in a curl just past the tip
    wave(parts.front, 'vine__tendril', 10, W - 6, 8, 80, -0.4, 1);

    // leaves: a repeating run of clusters along the branch, sized to what fits
    var run = ['palm', 'broad', 'fern-up', 'palm-small', 'fern-down', 'broad-small'];
    for (var i = 0, x = 20; x < W - 14; i++, x += 36) {
      var kind = run[i % run.length];
      if (kind === 'palm') palm(x, [-175, -140, -108, -78, -48, -18, 15, 160], 1, 'vine__leaf');
      if (kind === 'palm-small') palm(x, [-155, -118, -82, -46, -10], .8, 'vine__leaf vine__leaf--mid');
      if (kind === 'broad') broad(x, 1);
      if (kind === 'broad-small') broad(x, .8);
      if (kind === 'fern-up') fern(x, -35, .6);
      if (kind === 'fern-down') fern(x, 40, .55);
      // small leaves on the tendrils between clusters
      var bx = x + 16; if (bx < W - 8) bud(bx, base(bx) + 8 * Math.sin(2 * Math.PI * bx / 80 - .4), i % 2 ? 60 : -50);
    }
    leaf(W - 3, base(W) - .5, -25, .9, 'vine__leaf vine__leaf--mid', .36);   // the leaf at the tip

    return '<svg class="vine__art" viewBox="0 0 ' + n(W) + ' ' + H + '" aria-hidden="true">' +
      parts.back.join('') + '<g class="vine__bark-group">' + parts.bark.join('') + '</g>' +
      parts.front.join('') + parts.leaves.join('') + '</svg>';
  }

  var resize = new ResizeObserver(function (entries) {
    entries.forEach(function (entry) {
      var link = entry.target, vine = link.querySelector('.vine');
      var px = Math.round(link.getBoundingClientRect().width);
      if (!px || vine.dataset.width === String(px)) return;
      vine.dataset.width = px;
      var units = px * H / vine.getBoundingClientRect().height;   // the link's width in drawing units
      vine.innerHTML = draw(units);
    });
  });

  document.querySelectorAll('.text-link, .topbar a, .site-footer__link').forEach(function (link) {
    var vine = document.createElement('span');
    vine.className = 'vine';
    vine.setAttribute('aria-hidden', 'true');
    link.appendChild(vine);
    resize.observe(link);
  });
})();
