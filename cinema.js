let stopScene = () => {},
  litAt;
function cinema() {
  return `<div id="cinema"><div class="stage">
 <div class="sceneMenu"></div>
 <div class="scenery" aria-hidden="true"><div class="wall"></div><div class="word"></div>
 <div class="jewel"><img class="sun" fetchpriority="high" alt=""><img class="moon" fetchpriority="high" alt=""></div>
 <div class="edges">${[0, 1, 2, 3].map((i) => '<img class="lens l' + i + '" alt="" src="assets/lens' + i + '.webp">').join("")}</div></div>
 <div class="collectionLine">The Firozabad collection</div>
 <div class="heroRow"><div class="story"><h1>Glass bangles, <i>your way.</i></h1><p>Match your outfit or design your own stack with the colours of Firozabad’s glass workshops.</p></div>
 <div class="choose"><button aria-label="Previous stack" onclick="showStack(2)">←</button><a aria-live="polite" id="featured"></a><button aria-label="Next stack" onclick="showStack(1)">→</button></div>
 <div class="act"><a href="#match">Match my outfit</a><a href="#studio">Design a stack　→</a></div></div>
 </div>
 <div class="layers">${["border", "glass", "stone", "glass", "border"].map((id, i) => '<div class="piece"><img alt="" src="assets/' + id + '.webp"><span>' + { border: "Gold-tone border", glass: "Glass bangles", stone: "Stone-set centrepiece" }[id] + "</span></div>").join("")}</div></div>`;
}
function showStack(n) {
  slide = (slide + n) % 3;
  const tint = ["ruby", "panna", "rose"][slide];
  $("featured").href = "#set" + slide;
  $("featured").textContent = names[slide] + " ↗　₹" + price(preset(slide));
  for (const [selector, mode] of [
    ["sun", "day"],
    ["moon", "dark"],
  ])
    document.querySelector(".jewel ." + selector).src =
      "assets/" + mode + "-" + tint + ".webp";
  document.querySelectorAll(".piece img")[1].src = document.querySelectorAll(
    ".piece img",
  )[3].src = "assets/glass" + (slide ? "-" + tint : "") + ".webp";
}
function startScene() {
  const root = $("cinema"),
    get = (s) => root.querySelector("." + s),
    stage = get("stage"),
    menu = get("sceneMenu"),
    layers = get("layers"),
    header = document.querySelector("header"),
    ribbon = document.querySelector(".ribbon"),
    pieces = [...root.querySelectorAll(".piece")],
    lenses = [...root.querySelectorAll(".lens")];
  menu.append(ribbon, header);
  showStack(0);
  const motion = matchMedia("(prefers-reduced-motion: reduce)"),
    controller = new AbortController(),
    opts = { passive: true, signal: controller.signal };
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    ease = (t) => t * t * (3 - 2 * t),
    px = (x) => x + "px",
    move = (x, y, z = 1) =>
      "translate3d(" + px(x) + "," + px(y) + ",0) scale(" + z + ")";
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    frame = 0,
    draw;
  function layout() {
    const H = stage.offsetHeight,
      W = stage.offsetWidth,
      T = menu.offsetHeight,
      B = get("heroRow").offsetHeight,
      free = H - T - B,
      pin = !motion.matches && free >= 285 && innerHeight >= 620;
    stage.style.setProperty("--row", B + "px");
    root.classList.toggle("still", !pin);
    (pin ? stage : root).append(layers);
    const letter = Math.min(W * 0.182, free * 0.32),
      scale = Math.min((W * 0.82) / 980, (free - letter * 0.86 - 16) / 555, 1),
      top = T + (free - letter * 0.86 - scale * 555) / 2,
      cy = top + letter * 0.86 + scale * 277,
      close = Math.min(
        1,
        (W * 0.98) / 980,
        (H - T - 122) / 555,
        (H * 0.75) / 555,
      ),
      bottom = H - get("act").offsetHeight - 32,
      high = T + 38,
      space = pin ? bottom - high : layers.offsetHeight - 40,
      d = Math.min((space - 18) / 1.7, W * 0.446, W - 182, 440),
      gap = (Math.min(space, d * 2.25) - 1.52 * d) / 4,
      origin = (pin ? high : 20) + (space - 1.52 * d - 4 * gap) / 2,
      word = get("word"),
      line = get("collectionLine");
    word.style.top = px(top);
    word.style.height = px(letter);
    line.style.top = px(T + 5);
    const action = get("act"),
      primary = action.firstElementChild;
    const shift = W / 2 - action.offsetLeft - primary.offsetLeft - primary.offsetWidth / 2,
      drop = B - action.offsetTop - action.offsetHeight - 15;
    let offset = 0;
    const heights = [0.306, 0.368, 0.176, 0.368, 0.306];
    pieces.forEach((p, i) => {
      p.style.width = px(d);
      p.style.top = px(origin + offset + i * gap);
      offset += heights[i] * d;
    });
    if (!pin) x = y = tx = ty = 0;
    draw = () => {
      const u = pin ? -root.getBoundingClientRect().top / H : 0;
      const step = (a, b) => ease(clamp((u - a) / (b - a)));
      const zoom = step(0, 1.5) - step(1.53, 2.03),
        clear = step(0.01, 0.37) - step(3.25, 3.49),
        split = step(1.83, 2.02) - step(3.14, 3.33);
      const turn = step(1.55, 1.98) - step(3.15, 3.48);
      const s = Math.min(
          (scale + (close - scale) * zoom) * (1 - turn) + (d / 595) * turn,
          (bottom - high) /
            (555 * Math.cos((turn * Math.PI) / 2) +
              980 * Math.sin((turn * Math.PI) / 2)),
        ),
        center = cy + ((high + bottom) / 2 - cy) * Math.max(zoom, turn);
      const art = get("jewel");
      art.style.transform =
        move(
          W / 2 - 500 * s + x * (W < 540 ? 2 : 4),
          center - 287 * s + y * 3,
          s,
        ) +
        " translate(500px,287px) rotate(" +
        -90 * turn +
        "deg) translate(-500px,-287px)";
      art.style.opacity = 1 - split;
      get("act").style.transform = move(shift * clear, drop * clear);
      word.style.opacity = 1 - step(0, 0.34) + step(3.24, 3.5);
      word.style.transform = move(x, -zoom * H * 0.08);
      get("wall").style.transform = move(x, y, 1.01 + 0.05 * zoom);
      line.style.opacity = pin ? step(0.58, 1.15) - step(1.54, 1.8) : 1;
      for (const el of [
        get("story"),
        get("choose"),
        get("act").lastElementChild,
      ]) {
        el.style.opacity = 1 - clear;
        el.inert = clear > 0.95;
      }
      lenses.forEach((el, i) => {
        const k = W < 850 ? 5 : [21, 13, 12, 23][i];
        el.style.transform = move(
          x * k + (i % 2 ? 1 : -1) * W * 0.3 * clear,
          y * k,
          1 + 0.5 * clear,
        );
      });
      if (pin) {
        layers.style.opacity = split;
        pieces.forEach((p, i) => {
          let lift = 0;
          for (let j = i; j < 4; j++)
            lift +=
              gap *
              (1 -
                step(1.99 + j * 0.105, 2.17 + j * 0.105) +
                step(2.74 + (3 - j) * 0.1, 2.9 + (3 - j) * 0.1));
          p.style.transform = move(0, lift);
          p.lastChild.style.opacity =
            step(2.1 + i * 0.105, 2.21 + i * 0.105) -
            step(2.71 + (4 - i) * 0.1, 2.82 + (4 - i) * 0.1);
        });
      } else {
        layers.removeAttribute("style");
        pieces.forEach((p) => {
          p.style.transform = "none";
          p.lastChild.style.opacity = 1;
        });
      }
    };
    draw();
  }
  function tick() {
    frame = 0;
    x += (tx - x) * 0.11;
    y += (ty - y) * 0.11;
    draw();
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.005) queue();
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  stage.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || root.classList.contains("still")) return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      queue();
    },
    opts,
  );
  stage.addEventListener(
    "pointerleave",
    () => {
      tx = ty = 0;
      queue();
    },
    opts,
  );
  window.addEventListener("scroll", queue, opts);
  motion.addEventListener("change", layout, opts);
  window.addEventListener("resize", layout, opts);
  const observer = new ResizeObserver(layout);
  [stage, menu, get("heroRow")].forEach((e) => observer.observe(e));
  layout();
  litAt ??= performance.now();
  const elapsed = performance.now() - litAt;
  if (elapsed < 1050 && !motion.matches)
    get("scenery").animate([{ opacity: 0.14 }, { opacity: 1 }], {
      duration: 1050,
      delay: -elapsed,
      easing: "ease-out",
    });
  stopScene = () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    page.before(ribbon, header);
    stopScene = () => {};
  };
}
