// The sticky stage stays in view while the page moves the marker along the recipe.
(() => {
  const section = document.querySelector("#why");
  const stage = section.querySelector(".jr-stage");
  const track = stage.querySelector(".jr-track");
  const cards = [...track.querySelectorAll(".jr-step")];
  const dots = [...section.querySelectorAll(".jr-dots button")];
  const line = track.querySelector("svg");
  const progress = line.querySelector(".draw");
  const marker = track.querySelector(".jr-mark");
  const caption = marker.querySelector("span");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, max) => Math.min(max, Math.max(0, value));
  let stops = [],
    distance = 0,
    travel = 0,
    active = -1,
    length = 0;

  // The curve always travels right. Find the distance along it at each card centre.
  function distanceAt(x) {
    let low = 0,
      high = length;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (progress.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    return low;
  }

  function layout() {
    distance = 0;
    section.classList.remove("pinned");
    section.style.removeProperty("--scroll-distance");
    if (reduced.matches || innerHeight < 560 || !progress.getTotalLength || cards.length < 2) return;
    section.classList.add("pinned");
    const points = cards.map((card) => ({
      x: card.offsetLeft + card.offsetWidth / 2,
      y: card.offsetTop - 30,
    }));
    const first = points[0],
      last = points.at(-1);
    let path = "M" + (first.x - 160) + " " + first.y + " H" + first.x;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        mid = (a.x + b.x) / 2;
      path += " C" + [mid, a.y, mid, b.y, b.x, b.y].join(" ");
    }
    path += " H" + (last.x + 160);
    line.setAttribute("width", track.offsetWidth);
    line.setAttribute("height", track.offsetHeight);
    line.querySelectorAll("path").forEach((p) => p.setAttribute("d", path));
    length = progress.getTotalLength();
    progress.style.strokeDasharray = length + " " + length;
    stops = points.map((p) => distanceAt(p.x));
    travel = Math.max(0, track.offsetWidth - stage.clientWidth);
    distance = Math.max(travel * 1.1, innerHeight * 2.4);
    section.style.setProperty("--scroll-distance", distance + "px");
    active = -1;
    update();
  }
  function update() {
    if (!distance) return;
    const bounds = section.getBoundingClientRect();
    if (bounds.bottom < -200 || bounds.top > innerHeight + 200) return;
    const fraction = clamp(-bounds.top / distance, 1);
    const along = stops[0] + fraction * (stops.at(-1) - stops[0]);
    const point = progress.getPointAtLength(along);
    const offset = clamp(point.x - stage.clientWidth * 0.38, travel);
    track.style.transform = "translate3d(" + -offset + "px,0,0)";
    marker.style.transform = "translate3d(" + point.x + "px," + point.y + "px,0)";
    progress.style.strokeDashoffset = length - along;
    const index = stops.findLastIndex((stop) => along >= stop - 60);
    if (index === active) return;
    active = index;
    [cards, dots].forEach((group) =>
      group.forEach((el, i) => {
        el.classList.toggle("done", i < index);
        el.classList.toggle("on", i === index);
      }),
    );
    section.querySelector("#jrNo").textContent = cards[index].querySelector(".jr-n").textContent;
    caption.textContent = cards[index].querySelector("small").textContent.replace(/^Point [AB] · /, "");
    caption.classList.remove("pop");
    void caption.offsetWidth;
    caption.classList.add("pop");
  }
  section.addEventListener("click", (event) => {
    const target = event.target.closest("[data-jr]");
    if (!target || !distance) return;
    const i = Number(target.dataset.jr);
    const fraction = (stops[i] - stops[0]) / (stops.at(-1) - stops[0]);
    const y = section.getBoundingClientRect().top + scrollY + fraction * distance + 2;
    if (window.kitchenScroll) window.kitchenScroll.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  });
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", layout);
  reduced.addEventListener("change", layout);
  document.fonts?.ready.then(layout);
  layout();
})();
