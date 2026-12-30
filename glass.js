function themeUpdate(toggle = false) {
  const night = toggle
    ? document.documentElement.classList.toggle("night")
    : document.documentElement.classList.contains("night");
  if (toggle) localStorage.kaanchTheme = night ? "night" : "day";
  const control = document.getElementById("light");
  control.setAttribute("aria-checked", String(night));
  control.title = night ? "Switch to day mode" : "Switch to night mode";
}
themeUpdate();
// Reserve all unchanged pieces before considering substitutions, including other sets in this bag.
function alternatives(items, inventory) {
  const remaining = inventory.map((a) => a.slice()),
    out = items.map(({ s, z }) => ({ z, p: [...s] })),
    missing = [];
  for (const [i, { s, z }] of items.entries()) {
    for (let j = 0; j < s.length; j++) {
      const c = +s[j];
      if (c >= 6) continue;
      if (remaining[z][c] > 0) remaining[z][c]--;
      else missing.push({ i, j, c, z });
    }
  }
  if (!missing.length) return null;
  for (const { i, j, c, z } of missing) {
    const ranked = colors
      .map((col, k) => ({ k, d: shadeScore(rgb(colors[c]), rgb(col), 0) }))
      .filter(({ k }) => remaining[z][k] > 0)
      .sort((a, b) => a.d - b.d || price(String(a.k)) - price(String(b.k)));
    if (!ranked.length) return { short: true, z };
    const { k } = ranked[0];
    out[i].p[j] = String(k);
    remaining[z][k]--;
  }
  return {
    items: out.map(({ p, z }) => ({ s: p.join(""), z })),
    count: missing.length,
  };
}
function quote(items) {
  return items.reduce((a, o) => a + price(o.s), 0);
}
function difference(items) {
  const alt = alternatives(items, db.stock);
  if (!alt) return "";
  if (alt.short)
    return (
      '<div class="glass repair">Too few glass pieces in size ' +
      sizes[alt.z] +
      ". Reduce the quantity or try another size.</div>"
    );
  const changes = items
    .map(({ s, z }, i) => {
      const t = alt.items[i].s;
      if (s === t) return "";
      const swaps = new Map();
      for (let j = 0; j < s.length; j++)
        if (s[j] !== t[j]) {
          const name = tones[s[j]] + " to " + tones[t[j]];
          swaps.set(name, [...(swaps.get(name) || []), j + 1]);
        }
      return (
        "<h3>Set " +
        (i + 1) +
        " · Size " +
        sizes[z] +
        '</h3><div class="pair"><div>Original · ₹' +
        price(s) +
        preview(s) +
        "</div><div>Available · ₹" +
        price(t) +
        preview(t) +
        "</div></div>" +
        [...swaps]
          .map(
            ([k, v]) =>
              "<p>" +
              k +
              " · " +
              v.length +
              " pieces at positions " +
              v.join(", ") +
              "</p>",
          )
          .join("")
      );
    })
    .join("");
  const delta = quote(alt.items) - quote(items);
  return (
    '<div class="glass repair"><div class="kicker">Make it with available glass</div><p>Keep the size, separators and piece count. Review ' +
    alt.count +
    " colour changes before ordering.</p>" +
    changes +
    "<p>Total ₹" +
    quote(items) +
    " to ₹" +
    quote(alt.items) +
    " (" +
    (delta > 0 ? "+" : "") +
    delta +
    " INR)</p></div>"
  );
}
function stockAction(s) {
  if (!available(s))
    return link(
      "Review available colours",
      "swap/" + size + "/" + s,
      "btn solid",
    );
  return "";
}
function revise(s, z) {
  let items = [{ s, z }],
    alt = alternatives(items, db.stock);
  return (
    "<section>" +
    title("Stock check", "Available alternatives") +
    (difference(items) || "<p>Your original stack is available.</p>") +
    row(
      (!alt?.short
        ? btn(
            alt ? "Approve and add to bag" : "Add original to bag",
            `addRevision('${s}',${z})`,
            "solid",
          )
        : "") + link("Keep editing", "studio/" + s),
    ) +
    "</section>"
  );
}
function addRevision(s, z) {
  const items = [{ s, z }],
    alt = alternatives(items, db.stock);
  if (alt?.short) return;
  db.bag.push(...(alt?.items || items));
  save();
  location.hash = "bag";
}
function reviseBag() {
  let next = alternatives(db.bag, db.stock);
  if (!next || next.short) return;
  db.bag = next.items;
  save();
  render();
  tell("Updated. Review the total before checkout.");
}
function shortage() {
  const alt = alternatives(db.bag, db.stock);
  if (!alt) return "";
  return (
    difference(db.bag) +
    (alt.short ? "" : btn("Approve changes to bag", "reviseBag()", "solid")) +
    " " +
    reloadShop()
  );
}
function challenge() {
  let inventory = sizes.map(() => colors.map(() => 120));
  inventory[1][0] = 8;
  let bag = [{ s: preset(0), z: 1 }];
  let alt = alternatives(bag, inventory);
  const realStock = db.stock;
  let illustration;
  try {
    db.stock = inventory;
    illustration = difference(bag);
  } finally {
    db.stock = realStock;
  }
  return (
    "<section>" +
    title("Interactive example", "Only eight ruby bangles left") +
    "<p>This design needs twelve. See how KAANCH replaces four pieces in a simulated shortage. Your workshop stock stays unchanged.</p>" +
    illustration +
    row(
      link("Try the revised stack", "try/" + alt.items[0].s, "btn solid") +
        link("Edit this design", "studio/" + alt.items[0].s, "btn"),
    ) +
    "</section>"
  );
}
