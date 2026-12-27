// Start with the saved specials. Enrich them with the public menu when available.
window.annaMenu = (() => {
  const labels = { GF: "Gluten-free", V: "Vegan", VG: "Vegetarian", N: "Contains nuts", wk: "Weekends only" };
  const dishes = new Map();
  const notes = new Map();
  const categories = new Map();
  const basics = [
    ["Mutton, Rice, Onions, Ghee", "biryani"],
    ["Chicken, Rice, Saffron, Ghee", "biryani"],
    ["Garlic, Chili, Potato", "dosas"],
    ["Chicken, Sorrel, Chili", "curries"],
    ["Chili, Garlic", "dosas"],
    ["Chicken, Butter, Tomato, Cashews, Yogurt, Fresh ginger", "curries"],
    ["Coffee, Milk", "drinks"],
    ["Rose, Cardamom, Syrup", "desserts"],
  ];
  const descriptions = {
    Chicken: "A tender poultry meat that absorbs marinades and spices.",
    Butter: "Adds a rich, silky finish to the sauce.",
    Tomato: "Gives the sauce its colour and gentle acidity.",
    Cashews: "These tree nuts can be blended into a creamy paste.",
    Yogurt: "Adds tang and helps tenderize meat in a marinade.",
    "Fresh ginger": "An aromatic root with a warming bite.",
    Mutton: "Goat meat in this biryani.",
    Rice: "Long-grain basmati absorbs fragrant spices.",
    Onions: "Caramelized onions bring sweetness.",
    Ghee: "Butter clarified to remove water and milk solids.",
    Saffron: "Fragrant threads that add golden colour.",
    Garlic: "A pungent bulb used in savoury pastes.",
    Chili: "Peppers that add heat.",
    Potato: "A soft, starchy filling for dosa.",
    Sorrel: "Gongura leaves give this Andhra curry its tang.",
    Coffee: "A concentrated brew made by slow filtration.",
    Milk: "Adds a creamy texture to the coffee.",
    Rose: "The floral flavour in the syrup.",
    Cardamom: "Fragrant spice with a citrus aroma.",
    Syrup: "A sweet liquid that soaks into the soft dough.",
  };
  document.querySelectorAll("#rail article").forEach((card, i) => {
    const text = (selector) => card.querySelector(selector)?.textContent.trim() || "";
    const [ingredients, cat] = basics[i] || ["", ""];
    const id = card.dataset.id;
    dishes.set(id, {
      id,
      cat,
      name: text("h4"),
      price: text(".pline b"),
      desc: text(".it-b > p:not(.from)"),
      from: text(".from"),
      explain: text(".new"),
      img: card.querySelector("img").getAttribute("src"),
      tags: Object.keys(labels).filter((tag) => card.querySelector(".tag." + tag)),
      ingredients: ingredients.split(", ").filter(Boolean),
    });
  });

  const query = `{
    "items": *[_type=="menuItem" && hidden!=true]{"id":id.current,"cat":category->id.current,name,price,desc,from,explain,heat,signature,weekend,veg,vegan,gf,nuts,"img":photo.asset->url,"ingredients":ingredients[]->key.current},
    "ingredients": *[_type=="ingredient"]{"key":key.current,name,note,"img":img.asset->url},
    "categories": *[_type=="category"]{"id":id.current,"pairs":pairs[]->id.current}
  }`;
  function loadMenu({ items, ingredients, categories: groups }) {
    for (const item of ingredients || []) if (item?.key) notes.set(item.key, item);
    for (const group of groups || []) if (group?.id) categories.set(group.id, group.pairs || []);
    for (const item of items || []) {
      if (!item?.id || !item.name || !item.img || item.price == null) continue;
      const saved = dishes.get(item.id);
      const keys = (item.ingredients || []).filter((key) => notes.has(key));
      dishes.set(item.id, {
        ...item,
        name: item.name.replace(/Asha's/g, "Sanket's"),
        img: saved?.img || item.img,
        price: "$" + Number(item.price).toFixed(2),
        ingredients: keys.length ? keys : saved?.ingredients || [],
        tags: [
          item.vegan ? "V" : item.veg ? "VG" : "",
          item.gf && "GF",
          item.nuts && "N",
          item.weekend && "wk",
        ].filter(Boolean),
      });
    }
  }
  if (window.fetch)
    fetch(
      "https://zkafsmgg.apicdn.sanity.io/v2025-02-19/data/query/production?query=" +
        encodeURIComponent(query),
    )
      .then((response) => response.json())
      .then((data) => loadMenu(data.result))
      .catch(() => console.info("Anna is using the saved specials."));

  const sheet = document.querySelector("#dishDetails");
  const el = (tag, cls, text = "") => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };
  const photo = (src) => {
    const img = document.createElement("img");
    img.alt = "";
    img.onerror = () => img.remove();
    img.src = src;
    return img;
  };
  function render(dish) {
    const find = (selector) => sheet.querySelector(selector);
    const relatedButton = (other, withPrice) => {
      const button = el("button", "", other.name);
      if (withPrice) {
        button.prepend(photo(other.img));
        button.append(" · " + other.price + " →");
      }
      button.onclick = () => {
        render(other);
        find("[data-dismiss]").focus({ preventScroll: true });
      };
      return button;
    };
    find(".media").replaceChildren(photo(dish.img));
    find(".media img").alt = dish.name;
    find(".kicker").textContent = dish.from || "";
    find("h3").textContent = dish.name;
    find(".price-row").replaceChildren(
      el("span", "price", dish.price),
      ...dish.tags.map((key) => el("span", "tag " + key, labels[key])),
    );
    find(".desc").textContent = dish.desc || "";
    find(".new").hidden = !dish.explain;
    find(".new").replaceChildren(el("b", "", "New to it? "), dish.explain || "");
    find(".spices").hidden = !dish.heat;
    find(".howto a").href = document.querySelector("#tel").href;
    const row = find(".ingr-row"),
      note = find(".ingr-note");
    find(".ingr").hidden = !dish.ingredients.length;
    row.style.setProperty("--n", dish.ingredients.length);
    note.textContent = "New to these? Tap any ingredient and we’ll tell you what it is.";
    row.replaceChildren();
    dish.ingredients.forEach((key, i) => {
      const ingredient = notes.get(key) || { name: key, note: descriptions[key] };
      const btn = el("button", "ig " + (i % 2 ? "dn" : "up"));
      btn.style.setProperty("--i", i);
      btn.append(el("span", "lb", ingredient.name), el("i", "ln"));
      const img = photo(
        ingredient.img ||
          "https://www.ashaskitchensj.com/img/ing/" + key.toLowerCase().replaceAll(" ", "-") + ".webp",
      );
      img.onerror = () => img.replaceWith(el("span", "ig-letter", ingredient.name[0]));
      btn.append(img);
      btn.onclick = () => {
        for (const choice of row.children) choice.classList.toggle("on", choice === btn);
        note.replaceChildren(el("b", "", ingredient.name + ". "), ingredient.note || "");
        const others = [...dishes.values()].filter(
          (other) => other.id !== dish.id && other.ingredients.includes(key),
        );
        if (others.length) {
          const links = el("div", "ig-also");
          links.append(
            el("span", "", "Also in"),
            ...others.slice(0, 3).map((other) => relatedButton(other, false)),
          );
          note.append(links);
        }
        note.classList.remove("pop");
        void note.offsetWidth;
        note.classList.add("pop");
      };
      row.append(btn);
    });
    let pairs = (categories.get(dish.cat) || [])
      .map((id) => dishes.get(id))
      .filter((other) => other && other.id !== dish.id);
    if (!pairs.length)
      pairs = [...dishes.values()]
        .filter((other) => other.id !== dish.id && ["drinks", "desserts", "dosas"].includes(other.cat))
        .slice(-2);
    find(".pairings").hidden = !pairs.length;
    find(".upsell").replaceChildren(...pairs.map((other) => relatedButton(other, true)));
    sheet.scrollTop = find(".body").scrollTop = find(".mcol").scrollTop = 0;
  }
  return { dishes, render };
})();
