(() => {
  const panel = document.querySelector("#guestPanel");
  const booking = document.querySelector("#reservation");
  const details = document.querySelector("#dishDetails");
  const anna = document.querySelector("#anna");
  const figure = document.querySelector("#annaFig");
  const bubble = document.querySelector("#annaBubble");
  let returnFocus;
  let quietTimer;

  // Use the same contacts as the Visit section. Opening an email never confirms a booking.
  const phone = document.querySelector("#tel");
  const mail = document.querySelector("#mail");
  const email = document.querySelector("#bookingEmail");
  const request = [
    "Hi Sanket's Kitchens,",
    "",
    "I'd like to book a table.",
    "",
    "Date:",
    "Time:",
    "Number of guests:",
    "Occasion (optional):",
    "",
    "Name:",
    "Phone:",
  ].join("\r\n");
  email.href = mail.href + "?subject=Table%20booking&body=" + encodeURIComponent(request);
  email.querySelector("small").textContent = mail.textContent;
  booking.querySelectorAll("[data-call]").forEach((link) => {
    link.href = phone.href;
    const number = link.querySelector("small");
    if (number) number.textContent = phone.textContent;
    else link.querySelector("span").textContent = "Call " + phone.textContent;
  });

  function openPanel(view, trigger) {
    hideAnna();
    returnFocus = trigger;
    booking.hidden = view !== booking;
    details.hidden = view !== details;
    panel.setAttribute("aria-labelledby", view.querySelector("h3").id);
    panel.showModal();
    window.kitchenScroll?.stop();
    view.scrollTop = 0;
    view.querySelector("[data-dismiss]").focus({ preventScroll: true });
    void view.offsetWidth;
    view.classList.add("on");
  }

  panel.addEventListener("click", (event) => {
    if (event.target === panel || event.target.closest("[data-dismiss]")) panel.close();
  });
  panel.addEventListener("close", () => {
    booking.classList.remove("on");
    details.classList.remove("on");
    window.kitchenScroll?.start();
    returnFocus?.focus({ preventScroll: true });
  });

  const { dishes, render } = window.annaMenu;
  function showDish(dish, trigger) {
    render(dish);
    openPanel(details, trigger);
  }
  const seen = new Set();
  const choices = [
    ["Everybody loves the", (dish) => dish.signature || dish.weekend || dish.id === "classic-butter-chicken"],
    [
      "Trust me on this one:",
      (dish) => {
        const hour = new Date().getHours();
        const categories =
          hour < 11
            ? ["tiffins", "drinks", "dosas"]
            : hour < 16
              ? ["biryani", "curries", "tiffins"]
              : hour < 19
                ? ["starters", "drinks", "desserts", "tiffins"]
                : ["biryani", "curries", "starters"];
        return categories.includes(dish.cat);
      },
    ],
    [
      "Veggie pick:",
      (dish) =>
        dish.tags.some((tag) => ["V", "VG"].includes(tag)) &&
        !["drinks", "desserts", "breads"].includes(dish.cat),
    ],
    [
      "Want real heat? Try",
      (dish) => /kara|gongura|vijayawada|chettin|pepper|65|chilli|chili|andhra/i.test(dish.name),
    ],
    [
      "Something sweet?",
      (dish) => dish.cat === "desserts" || /lassi|rose milk|chocolate|sweet/i.test(dish.name),
    ],
  ];
  let turn = 0;
  let current;

  function hideAnna() {
    clearTimeout(quietTimer);
    anna.classList.remove("talk");
    figure.classList.add("flip");
    figure.setAttribute("aria-expanded", "false");
    bubble.inert = true;
  }

  function suggest() {
    const [line, matches] = choices[turn++ % choices.length];
    const menu = [...dishes.values()].filter((dish) => dish.cat !== "ghee");
    const options = menu.filter(matches);
    let pool = options.filter((dish) => !seen.has(dish.id));
    if (!pool.length) {
      seen.clear();
      pool = options.length ? options : menu;
    }
    current = turn === 1 ? dishes.get("classic-butter-chicken") : null;
    current ||= pool[Math.floor(Math.random() * pool.length)];
    if (!current) return;
    seen.add(current.id);
    const button = document.createElement("button");
    button.className = "anna-dish";
    button.textContent = current.name;
    button.onclick = () => showDish(current, figure);
    bubble.querySelector("p").replaceChildren(line + " ", button);
    bubble.inert = false;
    figure.classList.remove("flip");
    figure.setAttribute("aria-expanded", "true");
    anna.classList.add("talk");
    bubble.classList.remove("pop");
    void bubble.offsetWidth;
    bubble.classList.add("pop");
    clearTimeout(quietTimer);
    quietTimer = setTimeout(() => {
      if (!bubble.contains(document.activeElement) && !bubble.matches(":hover")) hideAnna();
    }, 7000);
  }

  figure.addEventListener("click", (event) => {
    const openedWithKeyboard = event.detail === 0;
    suggest();
    if (openedWithKeyboard) bubble.querySelector("button")?.focus({ preventScroll: true });
  });
  document.addEventListener("click", (event) => {
    const card = event.target.closest("#rail [data-id], [data-dish]");
    if (card && !event.target.closest(".fav")) {
      const dish = dishes.get(card.dataset.id || card.dataset.dish);
      if (dish) {
        showDish(dish, card);
        return;
      }
    }
    const trigger = event.target.closest('[data-open="reserve"]');
    if (trigger) {
      event.preventDefault();
      openPanel(booking, trigger);
    } else if (!anna.contains(event.target)) hideAnna();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && anna.classList.contains("talk")) {
      hideAnna();
      figure.focus({ preventScroll: true });
    }
  });
})();
