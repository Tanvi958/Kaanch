const $ = (id) => document.getElementById(id),
  page = $("page");
const colors = [
    "#b40c23",
    "#087153",
    "#e47595",
    "#153c9a",
    "#dfa127",
    "#802275",
  ],
  names = ["Gulnaar", "Panna", "Gulabi", "Neelam", "Sunehri", "Jamuni"],
  tones = ["Ruby", "Emerald", "Rose", "Sapphire", "Honey", "Amethyst"],
  sizes = ["2-2", "2-4", "2-6", "2-8"];
const db = JSON.parse(localStorage.kaanch1 || "null") || {
  stock: sizes.map(() => colors.map(() => 120)),
  bag: [],
  saved: [],
  orders: [],
};
if (db.orders?.length && !localStorage.kaanchPrevious)
  localStorage.kaanchPrevious = localStorage.kaanch1;
db.stock = sizes.map(() => colors.map(() => 120));
db.orders = [];
let size = 1,
  slide = 0,
  choice = 0,
  mode = 0,
  budget = 1500,
  palette = [],
  photo = "",
  timer,
  selected = 0;
const save = () => {
  localStorage.kaanch1 = JSON.stringify({ saved: db.saved, bag: db.bag });
  $("count").textContent = "(" + db.bag.length + ")";
};
function tell(t) {
  $("notice").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").textContent = ""), 3200);
}
const btn = (text, action, cls = "") =>
  `<button class="${cls}" onclick="${action}">${text}</button>`;
const link = (text, to, cls = "link") =>
  `<a class="${cls}" href="#${to}">${text}</a>`;
const row = (t) => '<div class="row">' + t + "</div>";
const title = (k, t) => `<div class="kicker">${k}</div><h2>${t}</h2>`;
const preset = (i) =>
  "6" + String(i).repeat(6) + "7" + String(i).repeat(6) + "6";
const price = (s) =>
  [...s].reduce((a, x) => a + [36, 38, 34, 40, 39, 37, 79, 99][x], 0);
const nameOf = (s) =>
  kadas.find((k) => k[1] === s)?.[0] ||
  names[colors.findIndex((_, i) => preset(i) == s)] ||
  "Signature stack";
const needs = (s) => colors.map((_, i) => s.split(i).length - 1);
function available(s, z = size) {
  return needs(s).every((q, i) => q <= db.stock[z][i]);
}
const sizing = () =>
  row(
    sizes
      .map((s, i) =>
        btn(s, "size=" + i + ";render()", i === size ? "active" : ""),
      )
      .join("") + link("Size guide", "size", "link small"),
  );
const tile = (i) =>
  `<a aria-label="${names[i]}" class="tile" href="#set${i}" style="--x:${[0, 50, 100][i % 3]}%;--y:${i < 3 ? 0 : 100}%"></a>`;
function heart(s) {
  return btn(
    db.saved.includes(s) ? "♥" : "♡",
    `favorite('${s}')`,
    "heart",
  ).replace("<button", '<button aria-label="Save or unsave design"');
}
function favorite(s) {
  db.saved = db.saved.includes(s)
    ? db.saved.filter((x) => x !== s)
    : [s, ...db.saved];
  save();
  render();
}
function cards(ids) {
  return (
    '<div class="grid">' +
    ids
      .map(
        (i) =>
          `<article>${tile(i)}${heart(preset(i))}<h3>${link(names[i], "set" + i, "")}</h3>${tones[i]} · ₹${price(preset(i))}</article>`,
      )
      .join("") +
    "</div>"
  );
}
const flower =
  '<svg class="flower" viewBox="-110 -110 220 220" fill="none" stroke="#91551e" stroke-width=".45">' +
  Array.from(
    { length: 32 },
    (_, i) =>
      `<g transform="rotate(${i * 11.25})"><path d="M0 0Q-18 59 0 100Q18 59 0 0M0 0Q-12 49 0 84Q12 49 0 0"/><circle cy="91" r="2"/></g>`,
  ).join("") +
  "</svg>";
const kadas = [
  ["Double border", "6600000066", "border", "ruby"],
  ["Stone duo", "71111117", "stone", "panna"],
  ["Rose court", "6722222276", "border", "rose"],
];
function kadaShelf() {
  return (
    '<div class="kicker">Kade · कड़े</div><h3>Choose a kada design</h3><div class="grid">' +
    kadas
      .map(
        ([name, s, edge, tint]) =>
          `<article><a href="#studio/${s}"><div class="kadaArt"><img alt="" src="assets/${edge}.webp">${s.length === 10 ? `<img alt="" src="assets/${s[1] == 6 ? "border" : "stone"}.webp">` : ""}<img alt="" src="assets/glass${tint === "ruby" ? "" : "-" + tint}.webp">${s.length === 10 ? `<img alt="" src="assets/${s[1] == 6 ? "border" : "stone"}.webp">` : ""}<img alt="" src="assets/${edge}.webp"></div><h3>${name} ↗</h3>${s.length} pieces · ₹${price(s)}</a></article>`,
      )
      .join("") +
    '</div><p class="small">Style references. Open a design for the exact piece layout.</p>'
  );
}
function references() {
  return (
    '<div class="row">' +
    link("Kada designs →", "kade", "btn") +
    '<label class="btn">Upload bangle photo<input id="bangleFile" hidden type="file" accept="image/*" onchange="readBangle(this.files[0])"></label></div>'
  );
}
let bangleMode = false;
async function readBangle(f) {
  if (!f) return;
  const old = photo;
  await upload(f, true);
  if (photo !== old) location.hash = "match";
}
function workshopPhotos(edit = false) {
  const images = workshop?.images || [];
  if (!edit && !images.length) return "";
  return (
    "<h3>Workshop photos</h3>" +
    (edit
      ? `<p>Share a bangle or kada photo with customers of this storefront. Choose the design it shows. Up to six photos.</p>
 <div class="row"><select aria-label="Design in photo" id="photoStack">${[...names.map((n, i) => [n, preset(i)]), ...kadas].map(([name, s]) => '<option value="' + s + '">' + name + "</option>").join("")}</select>
 <label class="btn">Upload bangle photo<input id="makerFile" hidden type="file" accept="image/*" onchange="stagePhoto(this.files[0])"></label></div><div id="publishPreview" class="row"></div>`
      : "") +
    '<div class="grid">' +
    images
      .map(
        ({ url, s, id }) =>
          `<article><a href="#studio/${s}"><img style="border-radius:18px;height:235px;object-fit:contain;background:#180e09" src="${url}" alt="${nameOf(s)}"><h3>${nameOf(s)} ↗</h3>₹${price(s)}</a>${edit ? btn("Remove photo", "removePhoto('" + id + "')") : ""}</article>`,
      )
      .join("") +
    "</div>"
  );
}
async function stagePhoto(file) {
  const panel = $("publishPreview");
  if (!file) return;
  panel.replaceChildren();
  try {
    if (file.size > 20000000) throw Error();
    const img = await createImageBitmap(file),
      canvas = document.createElement("canvas");
    const factor = Math.min(1, 640 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * factor));
    canvas.height = Math.max(1, Math.round(img.height * factor));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#20140b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close();
    let url;
    for (let q of [0.84, 0.68, 0.45, 0.3]) {
      url = canvas.toDataURL("image/jpeg", q);
      if (url.length <= 115000) break;
    }
    if (url.length > 115000) throw Error();
    const pic = new Image();
    pic.src = url;
    pic.alt = "Upload preview";
    pic.style = "width:164px;height:160px;object-fit:contain";
    const publish = document.createElement("button");
    publish.className = "solid";
    publish.textContent = "Publish to collection";
    publish.onclick = async () => {
      publish.disabled = true;
      if (await sync("publishPhoto", { url, s: $("photoStack").value })) {
        render();
        tell("Photo published");
      } else publish.disabled = false;
    };
    panel.replaceChildren(pic, publish);
  } catch {
    tell("Choose a smaller JPG, PNG or WebP image under 20 MB.");
  }
}
async function removePhoto(id) {
  if (await sync("removePhoto", { id })) render();
}

function home() {
  return (
    cinema() +
    `<section><div class="row between"><div>${title("The colour edit", "Signature <i>stacks</i>")}</div>${link("View collection →", "collection")}</div>${cards([0, 1, 2])}<div class="panel row between"><div><h3>When a colour runs short</h3>Compare replacement colours and review the new price before ordering.</div>${link("Explore the stock example", "shortage", "btn solid")}</div></section>`
  );
}
function buy(s) {
  if (!available(s)) return stockAction(s);
  return btn(
    available(s) ? "Add to bag · ₹" + price(s) : "Unavailable in this size",
    `db.bag.push({s:'${s}',z:size});save();location.hash='bag'`,
    "solid",
  ).replace("<button", "<button " + (available(s) ? "" : "disabled"));
}
function product(i) {
  let s = preset(i);
  return `<section class="split"><article>${tile(i)}${heart(s)}</article><div>${title(tones[i] + " · Firozabad", names[i])}<p>12 glass bangles framed by two gold-tone borders and a stone-set centrepiece. One wrist, 15 pieces.</p>Choose your size${sizing()}${row(buy(s) + link("Virtual try-on", "try/" + s, "btn") + link("Customise →", "studio/" + s, "btn"))}${link("Meet the workshop", "craft")}</div></section>`;
}
// Separate hues before averaging so muted fabrics don't blend into the background.
function chroma([r, g, b]) {
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    d = hi - lo;
  let h =
    d === 0
      ? 0
      : hi === r
        ? (g - b) / d
        : hi === g
          ? (b - r) / d + 2
          : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, d / (hi || 1), hi];
}
function extract(img) {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  canvas.width = canvas.height = 128;
  ctx.drawImage(img, 0, 0, 128, 128);
  const data = ctx.getImageData(0, 0, 128, 128).data,
    bins = new Map();
  for (let j = 0; j < data.length; j += 4) {
    if (data[j + 3] < 128) continue;
    const x = ((j / 4) % 128) / 128,
      y = Math.floor(j / 512) / 128;
    const v = Array.from(data.slice(j, j + 3)),
      [h, s, b] = chroma(v);
    const center = Math.exp(-((x - 0.5) ** 2 / 0.025 + (y - 0.64) ** 2 / 0.13));
    const neutral = s < 0.15 || b < 30;
    const key = neutral
      ? "n" + Math.floor(b / 65)
      : Math.floor(((h + 23) % 360) / 40);
    const weight =
      (0.012 + center ** 2) * (neutral ? 0.07 : s ** 1.3) * Math.min(1, b / 70);
    const bin = bins.get(key) || [0, 0, 0, 0];
    for (let k = 0; k < 3; k++) bin[k] += v[k] * (weight + 0.0001);
    bin[3] += weight + 0.0001;
    bins.set(key, bin);
  }
  return [...bins.values()]
    .sort((a, b) => b[3] - a[3])
    .slice(0, 5)
    .map((bin) => bin.slice(0, 3).map((n) => Math.round(n / bin[3])));
}
let picked = null;
function pickFabric(e) {
  const img = e.currentTarget,
    rect = img.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width,
    y = (e.clientY - rect.top) / rect.height;
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  c.width = c.height = 5;
  ctx.drawImage(
    img,
    Math.max(0, Math.min(img.naturalWidth - 5, x * img.naturalWidth - 2)),
    Math.max(0, Math.min(img.naturalHeight - 5, y * img.naturalHeight - 2)),
    5,
    5,
    0,
    0,
    5,
    5,
  );
  const px = ctx.getImageData(0, 0, 5, 5).data;
  const values = [0, 1, 2].map(
    (k) =>
      Array.from({ length: 25 }, (_, i) => px[4 * i + k]).sort(
        (a, b) => a - b,
      )[12],
  );
  if (picked) palette.pop();
  picked = { x, y };
  choice = palette.push(values) - 1;
  render();
}
function shadeScore(v, ref, contrast) {
  let [h, s, b] = chroma(v),
    [rh, rs, rb] = chroma(ref);
  if (s < 0.13) return Math.abs((contrast ? 255 - b : b) - rb) + rs * 25;
  let delta = Math.abs(((h + (contrast ? 180 : 0)) % 360) - rh);
  return (
    Math.min(delta, 360 - delta) +
    Math.abs(s - rs) * 13 +
    Math.abs(b - rb) * 0.15
  );
}
const rgb = (h) =>
  h
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
async function upload(f, isBangle = false) {
  if (!f) return;
  let img = new Image();
  img.src = URL.createObjectURL(f);
  try {
    await img.decode();
    let p = extract(img);
    if (!p.length) throw Error();
    picked = null;
    mode = 0;
    palette = p;
    choice = 0;
    URL.revokeObjectURL(photo);
    photo = img.src;
    bangleMode = isBangle;
    render();
  } catch {
    tell("Choose a readable JPG or PNG photo.");
  }
}
function match() {
  const rank = (i) =>
    shadeScore(palette[choice] || [0, 0, 0], rgb(colors[i]), mode);
  let ids = colors
    .map((_, i) => i)
    .filter((i) => available(preset(i)) && price(preset(i)) <= budget)
    .sort((a, b) => rank(a) - rank(b));
  return `<section>${title("Personal colour studio", "Rang<i>Match</i>")}<div class="split"><div class="preview">${photo ? `<div class="picker"><img alt="Colour reference" onclick="pickFabric(event)" src="${photo}">${picked && choice === palette.length - 1 ? `<b style="left:${100 * picked.x}%;top:${100 * picked.y}%"></b>` : ""}</div><p>${bangleMode ? "Tap a bangle to sample its colour." : "Tap the fabric to pick its exact shade."}</p>` : "<h3>Choose an outfit photo</h3>"}<label class="btn solid">Upload outfit photo<input hidden type="file" accept="image/*" onchange="upload(this.files[0])"></label> <label class="btn">Upload bangle photo<input id="matchBangle" hidden type="file" accept="image/*" onchange="readBangle(this.files[0])"></label><p class="small">Your photo stays in this browser.</p></div><div>
 ${palette.length ? (bangleMode ? "Pick a shade from your bangles" : "Pick a shade from your outfit") + row(palette.map((v, i) => `<button aria-label="Shade ${i + 1}" class="dot ${choice === i ? "active" : ""}" style="--c:rgb(${v})" onclick="choice=${i};render()"></button>`).join("")) : "Try a sample palette" + row(btn("Mehendi", "sample(1,4,0)") + btn("Sangeet", "sample(2,5,3)"))}
 ${row(["Matching", "Contrast"].map((s, i) => btn(s, "mode=" + i + ";render()", mode === i ? "active" : "")).join(""))}
 ${palette.length ? `<div aria-live="polite" class="best">${ids.length ? tile(ids[0]) + "<div><small>" + (mode ? "Contrast" : "Matching") + " · " + tones[ids[0]] + "</small><h3>" + names[ids[0]] + " · ₹" + price(preset(ids[0])) + "</h3>" + link("Customise this stack →", "studio/" + preset(ids[0])) + "</div>" : "No stack in this budget. Try another size or budget."}</div>` : ""}
 ${palette.length ? row(link("Style for my occasion", "stylist", "btn solid") + (ids.length ? link("Try on", "try/" + preset(ids[0]), "btn") : "")) : ""} Size${sizing()}<label>Budget <select onchange="budget=+this.value;render()">${[675, 700, 720, 1500].map((b) => "<option " + (b === budget ? "selected" : "") + ' value="' + b + '">Under ₹' + (b + 1) + "</option>").join("")}</select></label></div></div>
 ${palette.length ? "<h3>Your closest available stacks</h3>" + (ids.length ? cards(ids.slice(0, 3)) : "No match available. Try another size or budget.") : ""}</section>`;
}
function sample(...ids) {
  choice = 0;
  photo = "";
  palette = ids.map((i) => rgb(colors[i]));
  render();
}

const labels = [...tones, "Gold border", "Stone"],
  inks = [...colors, "#d69223", "#e6c596"];
function preview(s, edit = false) {
  let w = 150 + s.length * 12;
  return `<svg viewBox="0 0 ${w} 240" aria-label="Bangle preview"><defs>${inks.map((v, i) => `<linearGradient id="g${i}" x2="0" y2="1">${[v, "#fff3cd", v, "#421725", v, "#ffe2ab", v].map((c, j) => `<stop offset="${[0, 0.09, 0.21, 0.56, 0.71, 0.84, 1][j]}" stop-color="${c}"/>`).join("")}</linearGradient>`).join("")}</defs>
 <g transform="rotate(-10 ${w / 2} 120)">${[...s].map((v, i) => `<g transform="translate(${78 + i * 12},120)" ${edit ? 'style="cursor:pointer" onclick="selected=' + i + ';render()"' : ""}><ellipse rx="46" ry="92" fill="none" stroke="#5c3924" stroke-width="13"/><ellipse rx="46" ry="92" fill="none" stroke="url(#g${v})" stroke-width="12"/><ellipse rx="46" ry="92" fill="none" stroke="${v >= 6 ? "#fff4cc" : "#ffffff55"}" stroke-width="${v >= 6 ? 5 : 1}" stroke-dasharray="${v >= 6 ? "4 6" : "none"}"/>${edit && selected === i ? '<circle cy="111" r="5" fill="#581629"/>' : ""}</g>`).join("")}</g></svg>`;
}
let stack = preset(0).split("");
function change(op, v) {
  if (op === "add" && stack.length < 28) {
    stack.push(String(v));
    selected = stack.length - 1;
  } else if (op === "add") return tell("Maximum 28 pieces");
  if (op === "remove") stack.splice(selected, 1);
  if (op === "move") {
    let t = selected + v;
    if (t >= 0 && t < stack.length) {
      stack.splice(t, 0, ...stack.splice(selected, 1));
      selected = t;
    }
  }
  if (op === "recolour") stack = stack.map((x) => (+x < 6 ? String(v) : x));
  if (op === "reset") stack = [];
  selected = Math.max(0, Math.min(selected, stack.length - 1));
  history.replaceState(null, "", "#studio/" + stack.join(""));
  render();
}
async function share() {
  let url = location.href.split("#")[0] + "#studio/" + stack.join("");
  try {
    await navigator.clipboard.writeText(url);
    tell("Link copied");
  } catch {
    prompt("Copy your design link", url);
  }
}
function studio() {
  let s = stack.join("");
  return `<section>${title("Made by you", "Design <i>studio</i>")}${references()}<div class="split"><div class="preview">${s ? preview(s, true) : "<h3>Start with a colour</h3>"}
 ${s ? "Selected " + (selected + 1) + " / " + s.length + " · " + labels[s[selected]] + row(btn("←", "change('move',-1)") + btn("→", "change('move',1)") + btn("Remove", "change('remove')") + btn("Clear", "change('reset')")) : ""}</div>
 <div>${/[0-5]/.test(s) ? "Change all glass bangles" + row(colors.map((c, i) => `<button class="dot" style="--c:${c}" aria-label="Recolour ${tones[i]}" title="${tones[i]}" onclick="change('recolour',${i})"></button>`).join("")) : ""}Tap to add a piece${row(labels.map((l, i) => btn(`<span style="color:${inks[i]}">●</span> ${l} ₹${price(String(i))}`, "change('add'," + i + ")", "small")).join(""))}
 <p class="small">Select a ring in the preview. Use the arrows to move it. Include at least one glass bangle.</p>${sizing()}
 ${/[0-5]/.test(s) ? row(buy(s) + link("Virtual try-on", "try/" + s, "btn") + btn(db.saved.includes(s) ? "♥ Saved" : "♡ Save", `favorite('${s}')`) + btn("Copy link", "share()")) : ""}</div></div></section>`;
}
function list(saved) {
  const conflict = saved ? "" : shortage();
  let items = saved ? db.saved.map((s) => ({ s, z: size })) : db.bag;
  return (
    "<section>" +
    title("KAANCH", saved ? "Saved designs" : "Your bag") +
    (items.length
      ? items
          .map(
            ({ s, z }, i) =>
              `<div class="panel row between"><div style="width:130px">${preview(s)}</div><div>${nameOf(s)} · ${s.length} pieces ${saved ? "" : "· " + sizes[z]} · ₹${price(s)}</div>${link("Open in studio", "studio/" + s)}${btn("Remove", saved ? `favorite('${s}')` : "db.bag.splice(" + i + ",1);save();render()")}</div>`,
          )
          .join("") +
        (saved
          ? ""
          : conflict ||
            row(
              btn(
                (workshop?.live && workshop?.signed
                  ? "Reserve order · ₹"
                  : "Place demo order · ₹") +
                  items.reduce((a, x) => a + price(x.s), 0),
                "checkout()",
                "solid",
              ) +
                (workshop?.live && workshop?.signed
                  ? "Payment on order page"
                  : "No payment or shipping") +
                reloadShop(),
            ))
      : "<p>Nothing here yet.</p>") +
    link("Browse collection", "collection") +
    "</section>"
  );
}
const steps = ["Received", "In production", "Ready"];
function passport(o) {
  let qr = qrcode(0, "M");
  const url = o.payment
    ? location.origin + "/?shop=" + workshop.shop + "#record/" + o.id
    : null;
  qr.addData(
    url ||
      location.href.split("#")[0] +
        "#pass/" +
        [o.id, o.date, o.z, o.s].join("/"),
  );
  qr.make();
  return `<details class="panel"><summary>Craft passport · ${o.id}</summary><div class="row"><div style="width:185px">${qr.createSvgTag(4, 16)}</div><div>${o.payment ? workshop.maker : "Shared design"}, Firozabad, UP<br>Order date · ${o.date} · Batch K-${o.id}<br>Glass${/[67]/.test(o.s) ? " and decorative metal spacers" : ""} · Keep dry and store separately.<p class="small">${url ? link("Open database record", "lookup", "link").replace("#lookup", url) : "Unsigned sample record"} · Maker verification is separate.</p></div></div></details>`;
}
function orders(admin = false, items = db.orders) {
  return (
    items
      .map(
        (o, i) =>
          `<div class="panel"><div class="row between"><div style="width:140px">${preview(o.s)}</div><div>${nameOf(o.s)} · Size ${sizes[o.z]} · ₹${price(o.s)}<br>${o.stage == null ? "Shared record" : steps[o.stage]}</div>${admin && o.stage < 2 && o.payment !== "Unpaid" ? btn(steps[o.stage + 1] + " →", `advance('${o.id}')`) : ""}</div>${o.payment ? orderActions(o) : ""}${passport(o)}</div>`,
      )
      .join("") || "<p>No orders yet. Place a demo order from the bag.</p>"
  );
}
function dictation() {
  let API = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!API) return tell("Voice unavailable. Type your stock update instead.");
  let mic = new API();
  mic.lang = "hi-IN";
  mic.onresult = (e) => {
    $("words").value = e.results[0][0].transcript;
    parseWords();
  };
  mic.onerror = () => tell("Voice unavailable. Type your update instead.");
  mic.start();
  tell("Listening · बोलिए");
}
function parseWords() {
  let { color, qty, size: z } = window.parseStock($("words").value);
  if (!colors[color] || !sizes.includes(z) || !Number.isInteger(qty))
    return tell("Include colour, count and size · रंग, संख्या और साइज़");
  $("tone").value = color;
  $("qty").value = qty;
  $("sz").value = sizes.indexOf(z);
  tell("Review before saving · जाँच लें");
}
function artisan() {
  return `<section>${title("Noor Workshop · Demo", "कारीगर <i>Artisan desk</i>")}<p>Set stock in individual glass bangles. Decorative spacers are assumed available.</p>
 <div class="panel">हिंदी में लिखें या बोलें · Voice may use your browser’s speech service
 ${row('<input id="words" aria-label="Stock statement" value="लाल 5 दर्जन साइज़ दो चार">' + btn("बोलें · Speak", "dictation()") + btn("Review", "parseWords()"))}
 ${row('<select aria-label="Colour" id="tone">' + tones.map((t, i) => `<option value="${i}">${t} · ${["लाल", "हरा", "गुलाबी", "नीला", "सुनहरा", "बैंगनी"][i]}</option>`).join("") + '</select><select aria-label="Size" id="sz">' + sizes.map((t, i) => `<option value="${i}" ${i === size ? "selected" : ""}>${t}</option>`).join("") + '</select><input id="qty" type="number" placeholder="Pieces · संख्या">' + btn("Set stock · सहेजें", "updateStock()", "solid"))}</div>
 ${workshopPhotos(true)}<h3>Stock & demand · स्टॉक</h3>${sizing()}${tones.map((t, i) => `${t} · ${db.stock[size][i]} available · ${db.orders.reduce((a, o) => a + (o.z === size ? needs(o.s)[i] : 0), 0)} ordered<br>`).join("")}
 <h3>Orders · ऑर्डर</h3>${orders(true)}</section>`;
}

function render() {
  stopScene();
  stopFit();
  let route = location.hash.slice(1),
    m;
  if (/^record\/[a-f0-9-]{36}$/.test(route)) {
    readPassport(route.slice(7));
    return;
  }
  if ((m = route.match(/^swap\/([0-3])\/([0-7]{1,28})$/))) {
    page.innerHTML = revise(m[2], +m[1]);
    return;
  }
  let routes = {
    shortage: challenge,
    kade: () => "<section>" + kadaShelf() + references() + "</section>",
    collection: () =>
      "<section>" +
      title("Firozabad · Glass & gold tones", "The <i>collection</i>") +
      references() +
      workshopPhotos() +
      cards([0, 1, 2, 3, 4, 5]) +
      "</section>",
    craft: () =>
      `<section class="split"><div class="photo"></div><div>${title("Uttar Pradesh", "The city of <i>glass</i>")}<p>In Firozabad, glass is heated, drawn into coils and cut into rings. Joining, shaping and finishing give each bangle its final form.</p><p>Our sample workshop, Noor, shows how a maker could receive a design, update stock in Hindi and attach a scan-ready record to each order.</p>${link("Visit the artisan desk →", "artisan", "btn solid")}<p><a class="link" href="https://www.odopup.in/en/districts/firozabad">Explore Firozabad on ODOP</a></p></div></section>`,
    size: () =>
      "<section>" +
      title("Find your fit", "Size guide") +
      link("Estimate from hand photo", "try", "btn") +
      "<p>Lay a bangle that fits flat on a ruler. Measure across the inside through the centre, excluding the glass rim.</p>" +
      sizes
        .map(
          (s, i) =>
            '<div class="panel">' +
            s +
            " · " +
            [54, 57.2, 60.3, 63.5][i] +
            " mm inner diameter</div>",
        )
        .join("") +
      btn("Go back", "history.back()") +
      "</section>",
    saved: () => list(true),
    bag: () => list(false),
    match,
    artisan: desk,
    account,
    wedding,
    stylist,
    orders: () =>
      "<section>" +
      row(reloadShop() + link("Account", "account")) +
      title("Synced workshop", "Orders & passports") +
      link("Open artisan desk", "artisan") +
      orders() +
      "</section>",
  };
  if ((m = route.match(/^try(?:\/([0-7]{1,28}))?$/))) {
    const design = m[1] || stack.join("") || preset(0);
    page.innerHTML = fittingRoom(design);
    initFit(design);
  } else if ((m = route.match(/^set([0-5])$/))) page.innerHTML = product(+m[1]);
  else if ((m = route.match(/^studio(?:\/([0-7]{0,28}))?$/))) {
    if (m[1] != null) stack = m[1].split("");
    else history.replaceState(null, "", "#studio/" + stack.join(""));
    page.innerHTML = studio();
  } else if (
    (m = route.match(
      /^pass\/((?:[a-f0-9]{8}|[a-f0-9-]{36}))\/(\d{4}-\d\d-\d\d)\/([0-3])\/([0-7]{1,28})$/,
    ))
  ) {
    page.innerHTML =
      "<section>" +
      title("Firozabad", "Craft passport") +
      orders(false, [{ id: m[1], date: m[2], z: +m[3], s: m[4] }]) +
      "</section>";
    page.querySelector("details").open = true;
  } else
    page.innerHTML = Object.hasOwn(routes, route) ? routes[route]() : home();
  if ($("cinema")) startScene();
}
window.onhashchange = () => {
  selected = 0;
  render();
  if (
    !connecting &&
    ["#orders", "#artisan", "#account"].includes(location.hash)
  )
    refreshShop();
  scrollTo(0, 0);
};
save();
render();

refreshShop();
