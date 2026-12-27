(() => {
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var isPhone = function () {
    return window.innerWidth <= 820;
  };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;

  // ================= smooth scroll =================
  function initScroll() {
    if (!reduce && window.Lenis) {
      window.kitchenScroll = lenis = new window.Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.95,
        smoothWheel: true,
      });
      var raf = function (t) {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
    var hd = $("#hd"),
      last = 0;
    var onScroll = function () {
      var y = window.scrollY;
      hd.classList.toggle("hide", y > 260 && y > last + 2 && !document.body.classList.contains("locked"));
      if (y < last - 2 || y < 260) hd.classList.remove("hide");
      last = y;
      parallax();

      var hz = document.getElementById("top");
      if (hz) hz.style.setProperty("--sy", Math.min(1.5, y / Math.max(1, hz.offsetHeight)).toFixed(3));
      var sp = $("#sprog");
      if (sp)
        sp.style.transform =
          "scaleX(" +
          Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4) +
          ")";
    };
    onScroll();
    if (lenis) lenis.on("scroll", onScroll);
    else window.addEventListener("scroll", onScroll, { passive: true });
  }
  function scrollToId(id) {
    var t = document.getElementById(id);
    if (!t) return;
    var off = id.indexOf("cat-") === 0 ? -150 : id === "top" ? 0 : -70;
    if (lenis) lenis.scrollTo(t, { offset: off, duration: 1.3 });
    else window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY + off, behavior: "smooth" });
  }
  // ================= soft fades, parallax, tilt, glow =================
  var io = null;
  function reveal(root) {
    var els = $$(".fx:not(.in)", root);
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (e) {
        e.classList.add("in");
      });
      return;
    }
    if (!io)
      io = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io.unobserve(e.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
    els.forEach(function (e) {
      io.observe(e);
    });
  }
  var parEls = [];
  function parallax() {
    if (reduce) return;
    var vh = window.innerHeight;
    parEls.forEach(function (e) {
      var r = e.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var k = parseFloat(e.getAttribute("data-par")),
        c = r.top + r.height / 2 - vh / 2;
      e.style.transform = (e.dataset.base || "") + " translate3d(0," + (c * k).toFixed(1) + "px,0)";
    });
  }
  function tilt(el) {
    if (reduce || matchMedia("(hover: none)").matches) return;
    el.addEventListener("pointermove", function (e) {
      if (el.classList.contains("fx") && !el.classList.contains("in")) return;
      el.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1), opacity 1s, filter 1s";
      var r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform =
        "perspective(1100px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transform = "";
    });
  }
  document.addEventListener("pointermove", function (e) {
    var b = e.target.closest && e.target.closest(".btn");
    if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty("--mx", e.clientX - r.left + "px");
    b.style.setProperty("--my", e.clientY - r.top + "px");
  });

  document.addEventListener(
    "pointermove",
    function (e) {
      var c =
        e.target.closest &&
        e.target.closest(
          ".item, .tile, .way, .spice, .jr-step, .mp-photo .pf, .ghee-art, .spot-card, .sr-row, .mp-nx",
        );
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--gx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      c.style.setProperty("--gy", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    },
    { passive: true },
  );
  (function () {
    var hero = document.getElementById("top");
    if (!hero || reduce) return;
    hero.addEventListener(
      "pointermove",
      function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      },
      { passive: true },
    );
    hero.addEventListener("pointerleave", function () {
      hero.style.setProperty("--px", 0);
      hero.style.setProperty("--py", 0);
    });
  })();
  // bees drift around the ghee jars and scatter from the pointer
  (function () {
    var box = document.getElementById("bees");
    if (!box || reduce || !window.IntersectionObserver) return;
    var art = box.parentElement,
      bees = $$(".bee", box),
      vis = false,
      px = -9,
      py = -9,
      t0 = performance.now();
    var P = [
      [0.3, 0.4, 0.17, 0.13, 0.9, 1.3, 0],
      [0.58, 0.26, 0.2, 0.1, 1.1, 0.8, 2],
      [0.74, 0.58, 0.14, 0.16, 0.7, 1.1, 4],
      [0.46, 0.72, 0.2, 0.09, 1.25, 0.9, 1],
    ];
    var st = bees.map(function () {
      return { x: 0.5, y: 0.5, ox: 0, oy: 0, a: 0 };
    });
    art.addEventListener("pointermove", function (e) {
      var r = art.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width;
      py = (e.clientY - r.top) / r.height;
    });
    art.addEventListener("pointerleave", function () {
      px = py = -9;
    });
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
      if (vis) requestAnimationFrame(fly);
    }).observe(art);
    function fly(now) {
      if (!vis) return;
      var t = (now - t0) / 1000,
        W = art.clientWidth,
        H = art.clientHeight;
      bees.forEach(function (b, i) {
        var p = P[i],
          s = st[i];
        var x = p[0] + p[2] * Math.sin(t * p[4] * 0.6 + p[6]) + 0.035 * Math.sin(t * 3.1 * p[4] + p[6]);
        var y = p[1] + p[3] * Math.sin(t * p[5] * 0.6 + p[6] * 1.3) + 0.03 * Math.cos(t * 2.7 + p[6]);
        var dx = x + s.ox - px,
          dy = y + s.oy - py,
          d = Math.sqrt(dx * dx + dy * dy);
        if (d < 0.16) {
          s.ox += (dx / (d + 0.001)) * 0.02;
          s.oy += (dy / (d + 0.001)) * 0.02;
        }
        s.ox *= 0.965;
        s.oy *= 0.965;
        var nx = x + s.ox,
          ny = y + s.oy,
          vx = nx - s.x,
          vy = ny - s.y;
        if (Math.abs(vx) + Math.abs(vy) > 0.0004) s.a = Math.atan2(vy * H, vx * W);
        s.x = nx;
        s.y = ny;
        var left = Math.cos(s.a) < 0,
          ang = left ? s.a - Math.PI : s.a;
        b.style.transform =
          "translate3d(" +
          (s.x * W).toFixed(1) +
          "px," +
          (s.y * H).toFixed(1) +
          "px,0) rotate(" +
          (ang * 57.3 * 0.35).toFixed(1) +
          "deg) scaleX(" +
          (left ? -1 : 1) +
          ")";
      });
      requestAnimationFrame(fly);
    }
  })();
  // the map stays a calm preview until tapped, so it never traps page scrolling
  (function () {
    var box = document.getElementById("mapbox"),
      sh = document.getElementById("mapShield");
    if (!box || !sh) return;
    sh.addEventListener("click", function () {
      box.classList.add("live");
    });
    box.addEventListener("mouseleave", function () {
      box.classList.remove("live");
    });
    document.addEventListener(
      "touchstart",
      function (e) {
        if (!box.contains(e.target)) box.classList.remove("live");
      },
      { passive: true },
    );
  })();
  function splitWordmark() {
    var w = $("#wordmark");
    if (!w || w.dataset.split) return;
    w.dataset.split = 1;
    w.innerHTML = w.textContent
      .split("")
      .map(function (ch, i) {
        return ch === " "
          ? '<span class="sp"> </span>'
          : '<span style="--i:' + i + '">' + esc(ch) + "</span>";
      })
      .join("");
  }
  var FACTS = [
    "Our dosa and idli batter is fermented overnight. That is what makes them light, a little tangy, naturally gluten-free and full of good bacteria.",
    'South Indian filter coffee is "pulled": poured from a height between the tumbler and the dabara to cool it and whip up the froth.',
    '"Dum" means breath. The biryani pot is sealed so the rice and meat cook slowly in their own steam.',
    "Curry leaves have nothing to do with curry powder. They come from a small tree in the citrus family, which is why they smell a little like lime.",
    "Black pepper grows wild on the Malabar coast of Kerala. It was once so valuable that it was traded like gold.",
    "Gongura, a tangy sorrel leaf, is so loved in Andhra Pradesh that a jar of gongura pickle travels in almost every Telugu suitcase.",
    "Nobody agrees why Chicken 65 is called 65. The most told story: a Chennai hotel first served it in 1965.",
    "Ghee is butter cooked slowly until the milk solids turn golden. That is where the nutty smell comes from, and why it can take high heat.",
  ];
  var factOn = 0,
    factT = 0;
  function showFact(i) {
    factOn = (i + FACTS.length) % FACTS.length;
    var q = $("#tq");
    q.classList.add("swap");
    setTimeout(
      function () {
        q.textContent = FACTS[factOn];
        q.classList.remove("swap");
        $$("#tDots i").forEach(function (d, k) {
          d.classList.toggle("on", k === factOn);
        });
      },
      reduce ? 0 : 320,
    );
    clearInterval(factT);
    factT = setInterval(function () {
      showFact(factOn + 1);
    }, 7000);
  }
  function heroPeek() {
    if (reduce || isPhone()) return;
    var hs = $$("#h3Table .pc[data-dish]"),
      k = 0;
    setTimeout(function step() {
      hs.forEach(function (h) {
        h.classList.remove("peek");
      });
      if (k >= hs.length) return;
      hs[k++].classList.add("peek");
      setTimeout(step, 1700);
    }, 3200);
  }
  splitWordmark();

  parEls = $$("[data-par]");
  $$("[data-tilt]").forEach(tilt);
  initScroll();
  heroPeek();
  $("#tNext").addEventListener("click", () => showFact(factOn + 1));
  $("#tPrev").addEventListener("click", () => showFact(factOn - 1));
  if (!reduce && window.IntersectionObserver) document.documentElement.classList.add("reveals-active");
  const timer = setTimeout(() => reveal(document), (window.AshaIntro?.OPEN ?? 4.9) * 1000 - 300);
  Promise.resolve(window.AshaIntroDone).then(() => {
    clearTimeout(timer);
    reveal(document);
  });
  factT = setInterval(() => showFact(factOn + 1), 7000);
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-go],[data-fact]");
    if (!link) return;
    const { go, fact } = link.dataset;
    if (go && document.getElementById(go)) {
      e.preventDefault();
      scrollToId(go);
    }

    if (fact != null) showFact(+fact);
  });
})();
