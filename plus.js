let workshop = null,
  connecting = false,
  failed = false;
const guestId =
  localStorage.kaanchVisitor ||
  (localStorage.kaanchVisitor = crypto.randomUUID());
const visit = new URLSearchParams(location.search).get("shop");
async function sync(op = "", args = {}) {
  if (connecting) {
    tell("Sync in progress. Please wait.");
    return false;
  }
  connecting = true;
  try {
    const headers = { "X-Kaanch-Guest": guestId };
    if (op) headers["Content-Type"] = "application/json";
    const resp = await fetch(
      "/api/workshop" + (visit ? "?shop=" + encodeURIComponent(visit) : ""),
      {
        headers,
        method: op ? "POST" : "GET",
        body: op
          ? JSON.stringify({ op, revision: workshop?.revision, ...args })
          : undefined,
      },
    );
    const data = await resp.json();
    if (!resp.ok) {
      tell(data.error || "Refresh to try again.");
      return false;
    }
    workshop = data;
    db.stock = data.stock;
    db.orders = data.orders;
    failed = false;
    if (data.redirect) location.assign(data.redirect);
    return true;
  } catch {
    failed = true;
    tell("Cannot reach workshop. Check your connection and retry.");
    return false;
  } finally {
    connecting = false;
  }
}
async function refreshShop() {
  await sync();
  if (!fitting && !location.hash.startsWith("#record/")) render();
}
async function checkout() {
  if (!workshop) {
    tell("Refresh workshop before ordering");
    return;
  }
  if (await sync("order", { items: db.bag })) {
    db.bag = [];
    save();
    location.hash = "orders";
    tell(
      workshop.live && workshop.signed
        ? "Order reserved. Complete payment below."
        : "Demo order synced. No payment taken.",
    );
  }else await refreshShop()
}
async function advance(id) {
  if (await sync("advance", { id })) render();
}
async function updateStock() {
  const q = $("qty").valueAsNumber;
  if (!Number.isInteger(q) || q < 0 || q > 99999)
    return tell("Enter 0 to 99,999 pieces");
  size = +$("sz").value;
  if (await sync("stock", { z: size, c: +$("tone").value, q })) {
    render();
    tell("Inventory synced · स्टॉक बदला गया");
  }
}
async function updateMaker() {
  if (await sync("maker", { maker: $("maker").value.trim() })) {
    render();
    tell("Workshop name saved");
  }
}
async function pay(id, op) {
  if (await sync(op, { id })) render();
}
const reloadShop = () => btn("Refresh workshop", "refreshShop()", "small");
function account() {
  const guestOnly=location.hostname.endsWith('.onrender.com')||location.hostname==='localhost';
  let w = workshop;
  return `<section>${title("Customer & artisan access", "My <i>KAANCH</i>")}
 <p>${guestOnly?"Your demo orders belong to this browser. Keep this browser’s site data to revisit your workshop.":w?.signed ? "Signed in with ChatGPT. Your orders follow this account." : "Guest orders belong to this browser. Sign in before ordering to access your account from another device. Guest orders stay separate."}</p>
 ${guestOnly?row(reloadShop()):row('<a class="btn solid" target="_top" href="/' + (w?.signed ? "signout" : "signin") + "-with-chatgpt?return_to=" + encodeURIComponent(location.pathname + location.search + "#account") + '">' + (w?.signed ? "Sign out" : "Sign in with ChatGPT") + "</a>" + reloadShop())}
 ${
   w
     ? `<div class="panel"><h3>${w.maker}</h3>${w.verified ? "Verified workshop" : "Unverified workshop · pilot"} · ${w.owner ? "Workshop owner" : "Customer"}${row(link("My orders", "orders", "btn") + (w.owner ? link("Artisan desk", "artisan", "btn") : '<a class="btn" href="/#artisan">My own workshop</a>'))}
 ${w.owner ? `<p>Share this storefront link with a customer to receive their orders. They can only see their own purchases.</p><input readonly style="width:100%" id="shoplink" value="${location.origin}/?shop=${w.shop}" onclick="this.select()">${row(btn("Copy storefront link", "copyShop()"))}` : ""}</div>`
     : "<p>Waiting for workshop connection…</p>"
 }
 ${link("Build a wedding box", "wedding", "btn")}</section>`;
}
async function copyShop() {
  try {
    await navigator.clipboard.writeText($("shoplink").value);
    tell("Storefront link copied");
  } catch {
    $("shoplink").select();
  }
}
function analytics() {
  const w = workshop;
  if (!w) return row(reloadShop());
  let total = db.orders.reduce((n, o) => n + o.amount, 0),
    paid = db.orders.reduce(
      (n, o) => n + (o.payment === "Paid" ? o.amount : 0),
      0,
    );
  const count = colors.map((_, i) =>
    db.orders.reduce((a, o) => a + needs(o.s)[i], 0),
  );
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10),
  );
  return `<div class="panel">${row(reloadShop() + link("Share shop", "account"))}
 <p>${w.verified ? "Verified" : "Unverified pilot"} · ${w.maker}</p>
 ${w.verified ? "" : row('<input id="maker" maxlength="50" aria-label="Workshop name" value="' + w.maker + '">' + btn("Save workshop name", "updateMaker()"))}
 <h3>${db.orders.length} sets · ₹${total} ordered</h3><p>Includes demo orders · ₹${paid} paid · ${db.orders.filter((o) => o.stage < 2).length} open</p>
 <div class="stats"><div><b>Colour demand · pieces</b>${count.map((n, i) => `<div class="bar">${tones[i]}<i style="background:${colors[i]};width:${Math.round((100 * n) / Math.max(1, ...count))}%"></i>${n}</div>`).join("")}</div>
 <div><b>Sets ordered · last 7 days</b>${week
   .map((d) => {
     let n = db.orders.filter((o) => o.date === d).length;
     return (
       '<div class="bar">' +
       d.slice(5) +
       '<i style="width:' +
       Math.round((100 * n) / Math.max(1, db.orders.length)) +
       '%"></i>' +
       n +
       "</div>"
     );
   })
   .join("")}</div></div>
 <p>Restock for ${sizes[size]} · ${tones.filter((_, i) => w.stock[size][i] < 12).join(", ") || "All colours have at least one dozen."}</p></div>`;
}
function desk() {
  if (!workshop?.owner)
    return (
      "<section>" +
      title("Access", "Artisan desk") +
      "<p>Manage your own workshop from My KAANCH.</p>" +
      row(reloadShop() + link("Account", "account", "btn")) +
      "</section>"
    );
  return artisan()
    .replace("Noor Workshop · Demo", "Workshop · " + workshop.maker)
    .replace("<p>Set stock", analytics() + "<p>Set stock");
}
function orderActions(o) {
  return (
    "<p>" +
    o.payment +
    " · ₹" +
    o.amount +
    "</p>" +
    (o.payment === "Unpaid" && o.mine
      ? row(
          btn("Pay with Razorpay", `pay('${o.id}','payment')`, "solid") +
            btn("Check payment", `pay('${o.id}','check')`),
        )
      : "")
  );
}
let weddingSet = 0,
  party = [0, 2, 0, 0];
function wedding() {
  let groups = party.reduce((n, q) => n + q, 0),
    s = preset(weddingSet);
  return `<section class="split">${tile(weddingSet)}<div>${title("For the bridal party", "Wedding <i>box</i>")}<p>Choose one colour story, then enter the number of one-wrist sets for each size.</p>
 ${row(colors.map((v, i) => `<button aria-label="${tones[i]}" class="dot ${weddingSet === i ? "active" : ""}" style="--c:${v}" onclick="weddingSet=${i};render()"></button>`).join(""))}
 ${party.map((q, i) => row("<b>Size " + sizes[i] + "</b>" + btn("−", `party[${i}]=Math.max(0,party[${i}]-1);render()`) + q + btn("+", `party[${i}]=Math.min(10,party[${i}]+1);render()`))).join("")}
 ${btn("Add " + groups + " sets · ₹" + groups * price(s), "addBox()", "solid")}</div></section>`;
}
function addBox() {
  let batch = party.flatMap((n, z) =>
    Array.from({ length: n }, () => ({ s: preset(weddingSet), z })),
  );
  if (!batch.length || batch.length + db.bag.length > 24)
    return tell("Choose 1 to 24 sets including your bag.");
  if (party.some((q, z) => q * 12 > db.stock[z][weddingSet]))
    return tell("Not enough stock in that size.");
  db.bag.push(...batch);
  save();
  location.hash = "bag";
}
// Instance-based recommender: labelled examples of occasion, finish, hue and stack construction.
// Each example gives glass count, accent colour, and number of stone separators.
const looks = [
  [0, 0, 0, 12, 4, 1],
  [0, 1, 0, 16, 4, 3],
  [0, 1, 5, 16, 2, 3],
  [0, 0, 1, 12, 0, 1],
  [0, 1, 3, 14, 4, 3],
  [1, 0, 1, 8, 4, 1],
  [1, 1, 1, 12, 2, 1],
  [1, 1, 4, 12, 1, 1],
  [1, 0, 2, 8, 1, 0],
  [2, 0, 3, 8, 5, 1],
  [2, 1, 5, 12, 3, 2],
  [2, 1, 2, 12, 5, 2],
  [2, 0, 0, 10, 2, 1],
  [3, 0, 2, 6, 4, 0],
  [3, 0, 3, 6, 1, 0],
  [3, 1, 0, 8, 4, 1],
  [3, 1, 1, 8, 3, 1],
];
let eventKind = 0,
  finish = 1;
function recommend() {
  const v = palette[choice];
  const options = [];
  for (let i = 0; i < 6; i++) {
    let near = looks
      .map(([e, f, h, n, a, k]) => ({
        d:
          3 * Math.abs(f - finish) +
          (e === eventKind ? 0 : 8) +
          shadeScore(rgb(colors[h]), rgb(colors[i]), 0) / 90,
        n,
        a,
        k,
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    const weighted = (key) =>
      Math.round(
        near.reduce((sum, x) => sum + x[key] / (0.25 + x.d), 0) /
          near.reduce((sum, x) => sum + 1 / (0.25 + x.d), 0),
      );
    let n = Math.max(2, Math.round(weighted("n") / 2)),
      accent = near[0].a,
      k = weighted("k");
    while (n >= 2) {
      let side = String(i).repeat(n - 1) + accent,
        s = "6" + side + "7".repeat(k) + [...side].reverse().join("") + "6";
      if (price(s) <= budget && available(s)) {
        options.push({
          s,
          i,
          accent,
          k,
          score: shadeScore(v, rgb(colors[i]), mode) + near[0].d * 5,
        });
        break;
      }
      if (k > 0) k--;
      else n--;
    }
  }
  return options.sort((a, b) => a.score - b.score)[0];
}
const occasions = ["Wedding", "Mehendi", "Sangeet", "Everyday"];
function stylist() {
  if (!palette.length)
    return (
      "<section>" +
      title("AI stylist", "Style a <i>look</i>") +
      "<p>Start with a photo or try a sample palette.</p>" +
      link("Choose outfit", "match", "btn solid") +
      "</section>"
    );
  const look = recommend();
  return `<section>${title("AI stylist · local recommendations", "Style a <i>look</i>")}<div class="split">
 <div class="preview">${look ? preview(look.s) : "Try a higher budget or another size."}</div><div>
 ${link("Change outfit", "match")}${row(palette.map((v, i) => `<button aria-label="Shade ${i + 1}" class="dot ${choice === i ? "active" : ""}" style="--c:rgb(${v})" onclick="choice=${i};render()"></button>`).join(""))}
 ${row(occasions.map((v, i) => btn(v, "eventKind=" + i + ";render()", eventKind === i ? "active" : "")).join(""))}
 ${row(["Subtle", "Statement"].map((v, i) => btn(v, "finish=" + i + ";render()", finish === i ? "active" : "")).join("") + btn(mode ? "Contrast" : "Matching", "mode=1-mode;render()"))}
 <label>Budget ₹${budget} <input type="range" min="350" max="1500" step="25" value="${budget}" onchange="budget=+this.value;render()"></label>${sizing()}
 ${look ? `<h3>${tones[look.i]} · ₹${price(look.s)}</h3><p>For ${occasions[eventKind].toLowerCase()} styling, ${tones[look.i].toLowerCase()} ${mode ? "contrasts with" : "echoes"} your chosen shade. ${look.i === look.accent ? "A single glass tone keeps the look cohesive." : tones[look.accent] + " accents break up the colour."} ${look.k ? look.k + " stone separators add sparkle." : "Gold-tone edges keep it simple."}</p>${row(link("Virtual try-on", "try/" + look.s, "btn solid") + link("Edit design", "studio/" + look.s, "btn") + buy(look.s))}` : ""}
 <small>Uses nearest neighbours from 17 curated styling examples, adjusted for stock and budget.</small></div></div></section>`;
}

async function readPassport(id) {
  page.innerHTML = "<section>Checking the workshop record…</section>";
  try {
    const r = await fetch(
      "/api/workshop?shop=" +
        encodeURIComponent(visit || "") +
        "&passport=" +
        id,
      { headers: { "X-Kaanch-Guest": guestId } },
    );
    const o = await r.json();
    if (!r.ok || o.id !== id) throw Error();
    if (location.hash !== "#record/" + id) return;
    page.innerHTML =
      '<section class="split"><div class="preview">' +
      preview(o.s) +
      "</div><div>" +
      title("Craft passport", "Workshop record") +
      "<h3>" +
      o.maker +
      "</h3><p>" +
      (o.verified ? "Verified workshop" : "Unverified workshop · pilot") +
      "</p><p>Batch K-" +
      id +
      "<br>" +
      o.date +
      " · " +
      steps[o.stage] +
      "<br>" +
      o.s.length +
      " pieces · Size " +
      sizes[o.z] +
      "</p>" +
      link("Try this stack", "try/" + o.s, "btn solid") +
      "</div></section>";
  } catch {
    if (location.hash === "#record/" + id)
      page.innerHTML = "<section>Workshop record unavailable.</section>";
  }
}
