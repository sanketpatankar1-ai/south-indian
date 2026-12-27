(() => {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var isPhone = function () { return window.innerWidth <= 820; };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lenis = null;

  // ================= smooth scroll =================
  function initScroll() {
    if (!reduce && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    var hd = $('#hd'), last = 0;
    var onScroll = function () {
      var y = window.scrollY;
      hd.classList.toggle('hide', y > 260 && y > last + 2 && !document.body.classList.contains('locked'));
      if (y < last - 2 || y < 260) hd.classList.remove('hide');
      last = y;
      parallax();
      updateJourney();
      if (annaArmed && y > innerHeight * .55) annaMaybe();
      var hz = document.getElementById('top'); if (hz) hz.style.setProperty('--sy', Math.min(1.5, y / Math.max(1, hz.offsetHeight)).toFixed(3));
      var sp = $('#sprog'); if (sp) sp.style.transform = 'scaleX(' + Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4) + ')';
    };
    onScroll();
    if (lenis) lenis.on('scroll', onScroll); else window.addEventListener('scroll', onScroll, { passive: true });
  }
  function scrollToId(id) {
    var t = document.getElementById(id); if (!t) return;
    var off = id.indexOf('cat-') === 0 ? -150 : (id === 'top' ? 0 : -70);
    if (lenis) lenis.scrollTo(t, { offset: off, duration: 1.3 });
    else window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY + off, behavior: 'smooth' });
  }
  function lock(on) {
    on = on || (typeof mpOpen !== 'undefined' && mpOpen);
    document.body.classList.toggle('locked', on);
    if (lenis) { if (on) lenis.stop(); else lenis.start(); }
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }

  // ================= soft fades, parallax, tilt, glow =================
  var io = null;
  function reveal(root) {
    var els = $$('.fx:not(.in)', root);
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }
  var parEls = [];
  function parallax() {
    if (reduce) return;
    var vh = window.innerHeight;
    parEls.forEach(function (e) {
      var r = e.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      var k = parseFloat(e.getAttribute('data-par')), c = (r.top + r.height / 2 - vh / 2);
      e.style.transform = (e.dataset.base || '') + ' translate3d(0,' + (c * k).toFixed(1) + 'px,0)';
    });
  }
  function tilt(el) {
    if (reduce || matchMedia('(hover: none)').matches) return;
    el.addEventListener('pointermove', function (e) {
      if (el.classList.contains('fx') && !el.classList.contains('in')) return;
      el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1), opacity 1s, filter 1s';
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(1100px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  }
  document.addEventListener('pointermove', function (e) {
    var b = e.target.closest && e.target.closest('.btn'); if (!b) return;
    var r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.item, .tile, .way, .spice, .jr-step, .mp-photo .pf, .ghee-art, .spot-card, .sr-row, .mp-nx'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); c.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  (function () {
    var hero = document.getElementById('top'); if (!hero || reduce) return;
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }, { passive: true });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
  })();
  // bees drift around the ghee jars and scatter from the pointer
  (function () {
    var box = document.getElementById('bees'); if (!box || reduce) return;
    var art = box.parentElement, bees = $$('.bee', box), vis = false, px = -9, py = -9, t0 = performance.now();
    var P = [[.30, .40, .17, .13, .9, 1.3, 0], [.58, .26, .2, .1, 1.1, .8, 2], [.74, .58, .14, .16, .7, 1.1, 4], [.46, .72, .2, .09, 1.25, .9, 1]];
    var st = bees.map(function () { return { x: .5, y: .5, ox: 0, oy: 0, a: 0 }; });
    art.addEventListener('pointermove', function (e) { var r = art.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; });
    art.addEventListener('pointerleave', function () { px = py = -9; });
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(fly); }).observe(art);
    function fly(now) {
      if (!vis) return;
      var t = (now - t0) / 1000, W = art.clientWidth, H = art.clientHeight;
      bees.forEach(function (b, i) {
        var p = P[i], s = st[i];
        var x = p[0] + p[2] * Math.sin(t * p[4] * .6 + p[6]) + .035 * Math.sin(t * 3.1 * p[4] + p[6]);
        var y = p[1] + p[3] * Math.sin(t * p[5] * .6 + p[6] * 1.3) + .03 * Math.cos(t * 2.7 + p[6]);
        var dx = x + s.ox - px, dy = y + s.oy - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < .16) { s.ox += dx / (d + .001) * .02; s.oy += dy / (d + .001) * .02; }
        s.ox *= .965; s.oy *= .965;
        var nx = x + s.ox, ny = y + s.oy, vx = nx - s.x, vy = ny - s.y;
        if (Math.abs(vx) + Math.abs(vy) > .0004) s.a = Math.atan2(vy * H, vx * W);
        s.x = nx; s.y = ny;
        var left = Math.cos(s.a) < 0, ang = left ? s.a - Math.PI : s.a;
        b.style.transform = 'translate3d(' + (s.x * W).toFixed(1) + 'px,' + (s.y * H).toFixed(1) + 'px,0) rotate(' + (ang * 57.3 * .35).toFixed(1) + 'deg) scaleX(' + (left ? -1 : 1) + ')';
      });
      requestAnimationFrame(fly);
    }
  })();
  // the map stays a calm preview until tapped, so it never traps page scrolling
  (function () {
    var box = document.getElementById('mapbox'), sh = document.getElementById('mapShield'); if (!box || !sh) return;
    sh.addEventListener('click', function () { box.classList.add('live'); });
    box.addEventListener('mouseleave', function () { box.classList.remove('live'); });
    document.addEventListener('touchstart', function (e) { if (!box.contains(e.target)) box.classList.remove('live'); }, { passive: true });
  })();
  function splitWordmark() {
    var w = $('#wordmark'); if (!w || w.dataset.split) return; w.dataset.split = 1;
    w.innerHTML = w.textContent.split('').map(function (ch, i) { return ch === ' ' ? '<span class="sp"> </span>' : '<span style="--i:' + i + '">' + esc(ch) + '</span>'; }).join('');
  }
  var JR = [
    ['r-spices', 'Point A · every morning', 'Whole spices, ground fresh', 'Cumin, cardamom, Guntur chilli and black pepper are roasted and crushed in our kitchen, never poured from a packet.'],
    ['r-batter', 'Overnight', 'Batter, stone-ground', 'Rice and lentils soak overnight, turn slowly on a stone grinder, then ferment the traditional way.'],
    ['r-ghee', 'Low and slow', 'Only pure ghee', 'Golden, grass-fed Sowaka ghee goes into our curries, and the same jars are on our shelf to take home.'],
    ['r-tawa', 'When you order', 'Cooked to order', 'Your dosa meets the hot tawa when your order comes in; biryani is sealed and finished on dum.'],
    ['r-packed', 'Minutes later', 'Packed to travel', 'Vented boxes keep dosas crisp and curries hot, tied up with a sprig of curry leaves.'],
    ['table-feast', 'Point B · your table', 'Hot, at your table', 'At your table, at the counter or at your door: every plate, from its own home.']
  ];
  var jrLen = 0, jrAt = [], jrTravel = 0, jrScroll = 1, jrLast = -1;
  function layoutJourney() {
    var sec = $('#why'), track = $('#jrTrack'), stage = $('#jrStage'); if (!track || !stage) return;
    var pts = $$('.jr-step', track).map(function (st) { return [st.offsetLeft + st.offsetWidth / 2, st.offsetTop - 30]; });
    var d = 'M' + (pts[0][0] - 160) + ' ' + pts[0][1] + ' L' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2; d += ' C' + mx + ' ' + a[1] + ' ' + mx + ' ' + b[1] + ' ' + b[0] + ' ' + b[1]; }
    d += ' L' + (pts[pts.length - 1][0] + 160) + ' ' + pts[pts.length - 1][1];
    var svg = $('#jrSvg'); svg.setAttribute('width', track.scrollWidth); svg.setAttribute('height', track.offsetHeight);
    $$('path', svg).forEach(function (pa) { pa.setAttribute('d', d); });
    var draw = $('path.draw', svg); jrLen = draw.getTotalLength(); draw.style.strokeDasharray = jrLen + ' ' + jrLen;
    jrAt = pts.map(function (pt) { var lo = 0, hi = jrLen; for (var k = 0; k < 26; k++) { var m = (lo + hi) / 2; if (draw.getPointAtLength(m).x < pt[0]) lo = m; else hi = m; } return lo; });
    jrTravel = Math.max(0, track.scrollWidth - stage.clientWidth);
    jrScroll = Math.max(jrTravel * 1.1, innerHeight * 2.4);
    sec.style.height = (innerHeight + jrScroll) + 'px';
    jrLast = -1; updateJourney();
  }
  function updateJourney() {
    var sec = $('#why'); if (!sec || !jrLen) return;
    var r = sec.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    var p = Math.min(1, Math.max(0, -r.top / jrScroll)), L = jrAt[0] + (jrAt[jrAt.length - 1] - jrAt[0]) * p;
    var draw = $('#jrSvg path.draw'), pt = draw.getPointAtLength(L);
    draw.style.strokeDashoffset = (jrLen - L).toFixed(1);
    var tx = Math.min(0, Math.max(-jrTravel, $('#jrStage').clientWidth * .38 - pt.x));
    $('#jrTrack').style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
    $('#jrMark').style.transform = 'translate3d(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px,0)';
    var on = 0; for (var k = 0; k < jrAt.length; k++) if (L >= jrAt[k] - 60) on = k;
    if (on === jrLast) return; jrLast = on;
    $$('#jrTrack .jr-step').forEach(function (st, k) { st.classList.toggle('on', k === on); st.classList.toggle('done', k < on); });
    $$('#jrDots button').forEach(function (b, k) { b.classList.toggle('on', k === on); b.classList.toggle('done', k < on); });
    $('#jrNo').textContent = on === 0 ? 'A' : on === JR.length - 1 ? 'B' : '0' + (on + 1);
    var w = $('#jrWhen'); w.textContent = JR[on][1].replace(/^Point [AB] · /, ''); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
  }
  function goJourney(i) {
    var sec = $('#why'), frac = (jrAt[i] - jrAt[0]) / Math.max(1, jrAt[jrAt.length - 1] - jrAt[0]);
    var y = sec.getBoundingClientRect().top + window.scrollY + frac * jrScroll + 2;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  var FACTS = [
    'Our dosa and idli batter is fermented overnight. That is what makes them light, a little tangy, naturally gluten-free and full of good bacteria.',
    'South Indian filter coffee is "pulled": poured from a height between the tumbler and the dabara to cool it and whip up the froth.',
    '"Dum" means breath. The biryani pot is sealed so the rice and meat cook slowly in their own steam.',
    'Curry leaves have nothing to do with curry powder. They come from a small tree in the citrus family, which is why they smell a little like lime.',
    'Black pepper grows wild on the Malabar coast of Kerala. It was once so valuable that it was traded like gold.',
    'Gongura, a tangy sorrel leaf, is so loved in Andhra Pradesh that a jar of gongura pickle travels in almost every Telugu suitcase.',
    'Nobody agrees why Chicken 65 is called 65. The most told story: a Chennai hotel first served it in 1965.',
    'Ghee is butter cooked slowly until the milk solids turn golden. That is where the nutty smell comes from, and why it can take high heat.',
  ];
  var factOn = 0, factT = 0;
  function renderTrivia() {
    $('#tDots').innerHTML = FACTS.map(function (f, i) { return '<i data-fact="' + i + '"' + (i === factOn ? ' class="on"' : '') + '></i>'; }).join('');
    $('#tq').textContent = FACTS[factOn];
  }
  function showFact(i) {
    factOn = (i + FACTS.length) % FACTS.length; var q = $('#tq');
    q.classList.add('swap');
    setTimeout(function () { q.textContent = FACTS[factOn]; q.classList.remove('swap'); $$('#tDots i').forEach(function (d, k) { d.classList.toggle('on', k === factOn); }); }, reduce ? 0 : 320);
    clearInterval(factT); factT = setInterval(function () { showFact(factOn + 1); }, 7000);
  }
  function heroPeek() {
    if (reduce || isPhone()) return;
    var hs = $$('#h3Table .pc[data-dish]'), k = 0;
    setTimeout(function step() {
      hs.forEach(function (h) { h.classList.remove('peek'); });
      if (k >= hs.length) return;
      hs[k++].classList.add('peek'); setTimeout(step, 1700);
    }, 3200);
  }
  splitWordmark();
  var annaArmed = false;
  parEls = $$('[data-par]');
  $$('[data-tilt]').forEach(tilt);
  layoutJourney();
  window.addEventListener('resize',layoutJourney);
  document.fonts.ready.then(layoutJourney);
  initScroll();
  heroPeek();
  const timer = setTimeout(() => reveal(document),4600);
  window.AshaIntroDone.then(() => { clearTimeout(timer); reveal(document); });
  factT = setInterval(() => showFact(factOn+1),7000);
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-go],[data-jr],[data-fact]');
    if (!link) return;
    const {go,jr,fact} = link.dataset;
    if (go && document.getElementById(go)) { e.preventDefault(); scrollToId(go); }
    if (jr != null) goJourney(+jr);
    if (fact != null) showFact(+fact);
  });
})();
