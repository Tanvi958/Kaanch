let fitting = null,
  trackerPromise;
const tracker = () =>
  (trackerPromise ??= (async () => {
    const root =
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304";
    const { FilesetResolver, HandLandmarker } = await import(
      root + "/vision_bundle.mjs"
    );
    return HandLandmarker.createFromOptions(
      await FilesetResolver.forVisionTasks(root + "/wasm"),
      {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        },
        runningMode: "VIDEO",
        numHands: 1,
      },
    );
  })());
function stopFit() {
  const f = fitting;
  fitting = null;
  if (f) {
    cancelAnimationFrame(f.frame);
    f.stream?.getTracks().forEach((x) => x.stop());
    if (f.src) URL.revokeObjectURL(f.src);
  }
}
window.addEventListener("pagehide", stopFit);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && fitting?.stream) stopCamera();
});
function fittingRoom(s) {
  return `<section>${title("Virtual try-on", "On your <i>wrist</i>")}<div class="split"><div class="mirror"><canvas id="wrist" width="640" height="640" aria-label="Drag the bangles into place"></canvas><video id="feed" playsinline muted hidden></video><p id="fitmsg" role="status">Start the camera or choose a hand photo. Drag to position.</p></div><div>
 ${row(btn("Start camera", "startFit()", "solid") + '<label class="btn">Hand photo<input hidden type="file" accept="image/*" onchange="handPhoto(this.files[0])"></label>' + btn("Sample hand", "loadSample()") + btn("Stop", "stopCamera()"))}
 <p class="small">Show your whole hand and part of your forearm. Images stay on your device. The hand model downloads on first use.</p>
 ${row(btn("Auto track", "trackFit()") + btn("Manual", 'fitting.auto=false;fitMsg("Drag to reposition.")') + btn("Save look", "saveFit()"))}
 <label>Width <input type="range" min="50" max="180" value="100" oninput="fitting.scale=this.value/100;drawFit()"></label>
 <label>Rotation <input type="range" min="-180" max="180" value="0" oninput="fitting.offset=this.value*Math.PI/180;drawFit()"></label>
 ${row(colors.map((c, i) => `<button aria-label="Try ${tones[i]}" class="dot" style="--c:${c}" onclick="tintFit(${i})"></button>`).join(""))}
 <div id="fitActions"></div>
 <details><summary>Estimate hand size with a ruler</summary><p>For a rough guide, lay a ruler across the same plane as your flat hand. Upload the photo with fingers together. Mark two points 50 mm apart on the ruler, then select Auto track. We estimate palm width from the detected knuckles. A rigid bangle must pass the thumb. Confirm fit using an existing bangle before ordering.</p>${btn("Mark 50 mm", "calibrate()")}<p id="measure"></p></details>
 </div></div></section>`;
}
function fitMsg(t) {
  if ($("fitmsg")) $("fitmsg").textContent = t;
}
function initFit(s) {
  const canvas = $("wrist"),
    f = (fitting = {
      canvas,
      s,
      x: 320,
      y: 350,
      w: 230,
      a: 0,
      scale: 1,
      offset: 0,
      auto: false,
      marks: [],
    });
  const move = (e) => {
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) * 640) / r.width,
      y = ((e.clientY - r.top) * 640) / r.height;
    if (f.cal) {
      if (e.type !== "pointerdown") return;
      f.marks.push([x, y]);
      if (f.marks.length === 2) {
        f.cal = false;
        const [[a, b], [c, d]] = f.marks;
        f.unit = Math.hypot(a - c, b - d) / 50;
        if (f.unit < 0.4) {
          f.unit = null;
          fitMsg("Use a larger reference.");
        } else trackFit();
      }
      drawFit();
      return;
    }
    f.auto = false;
    f.x = x;
    f.y = y;
    fitMsg("Manual placement");
    drawFit();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    move(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) move(e);
  };
  tintFit();
  loadSample();
}
async function loadSample() {
  const f = fitting;
  stopCamera();
  const sample = new Image();
  sample.src = "assets/hand.png";
  f.ticket = sample;
  try {
    await sample.decode();
    if (fitting !== f || f.ticket !== sample) return;
    Object.assign(f, {
      photo: sample,
      x: 316,
      y: 456,
      w: 166,
      a: 0,
      offset: 0,
      scale: 1,
      marks: [],
      unit: null,
      cal: false,
    });
    document
      .querySelectorAll(".mirror+div input[type=range]")
      .forEach((e) => (e.value = e.min === "50" ? 100 : 0));
    drawFit();
    fitMsg("Sample hand · Try a colour, or start the camera.");
  } catch {
    if (f === fitting) fitMsg("Start the camera or upload a hand photo.");
  }
}
function tintFit(i) {
  let f = fitting;
  if (i != null) f.s = f.s.replace(/[0-5]/g, i);
  $("fitActions").innerHTML = row(
    link("Edit stack", "studio/" + f.s, "btn") +
      link("Check size", "size") +
      buy(f.s),
  );
  drawFit();
}
function calibrate() {
  if (!fitting.photo) return fitMsg("Upload a hand photo with a ruler first.");
  fitting.marks = [];
  fitting.cal = true;
  fitting.unit = null;
  $("measure").textContent =
    "Tap the two ends of a 50 mm interval in the photo.";
  fitMsg("Tap two points 50 mm apart on the ruler.");
}
function stopCamera() {
  const f = fitting;
  if (!f) return;
  f.ticket = null;
  f.stream?.getTracks().forEach((t) => t.stop());
  f.ticket = null;
  f.stream = null;
  f.auto = false;
  cancelAnimationFrame(f.frame);
  $("feed").srcObject = null;
  drawFit();
  fitMsg("Camera off. Use a hand photo or restart.");
}
async function startFit() {
  const f = fitting;
  if (!f) return;
  stopCamera();
  const ticket = (f.ticket = Symbol());
  f.photo = null;
  f.marks = [];
  f.unit = null;
  f.cal = false;
  try {
    let stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false,
    });
    if (f !== fitting || f.stream || f.ticket !== ticket) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    f.stream = stream;
    let video = $("feed");
    video.srcObject = stream;
    await video.play();
    if (f !== fitting) return;
    function tick() {
      if (f !== fitting || !f.stream) return;
      drawFit();
      f.frame = requestAnimationFrame(tick);
    }
    tick();
    trackFit();
  } catch {
    if (f === fitting) {
      stopCamera();
      fitMsg(
        "Camera unavailable. Allow camera access in your browser or choose a hand photo.",
      );
    }
  }
}
async function handPhoto(file) {
  if (!file) return;
  stopCamera();
  const f = fitting,
    img = new Image();
  if (f.src) URL.revokeObjectURL(f.src);
  f.src = img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    if (f !== fitting) return;
    f.photo = img;
    f.unit = null;
    f.marks = [];
    f.cal = false;
    drawFit();
    trackFit();
  } catch {
    fitMsg("Select a readable image.");
  }
}
async function trackFit() {
  let f = fitting;
  if (!f?.photo && !f?.stream)
    return fitMsg("Choose a photo or start the camera first.");
  f.auto = true;
  fitMsg("Loading hand tracking… You can also drag the stack.");
  try {
    let model = await tracker();
    if (f !== fitting || !f.auto) return;
    f.model = model;
    f.last = 0;
    drawFit();
  } catch {
    trackerPromise = null;
    if (f === fitting) {
      f.auto = false;
      fitMsg(
        "Tracking unavailable. Drag the stack and adjust width and rotation.",
      );
    }
  }
}
function drawFit() {
  const f = fitting;
  if (!f) return;
  let c = f.canvas.getContext("2d"),
    img = f.photo || (f.stream && $("feed"));
  c.fillStyle = "#efddc9";
  c.fillRect(0, 0, 640, 640);
  if (img) {
    let w = img.videoWidth || img.naturalWidth,
      h = img.videoHeight || img.naturalHeight;
    if (!w) return;
    const r = 640 / Math.max(w, h),
      dx = (640 - w * r) / 2,
      dy = (640 - h * r) / 2;
    c.drawImage(img, dx, dy, w * r, h * r);
    let now = performance.now();
    if (f.auto && f.model && now - (f.last || -200) > 95) {
      f.last = now;
      try {
        const pts = f.model.detectForVideo(f.canvas, now).landmarks[0];
        if (pts) {
          const at = (i) => [pts[i].x * 640, pts[i].y * 640],
            [x, y] = at(0),
            [mx, my] = at(9),
            [ix, iy] = at(5),
            [px, py] = at(17);
          const span = Math.hypot(ix - px, iy - py),
            a = Math.atan2(y - my, x - mx) - Math.PI / 2;
          f.x = x + 0.21 * (x - mx);
          f.y = y + 0.21 * (y - my);
          f.w = span * 1.14;
          f.a = a;
          fitMsg("Wrist detected · Drag for manual placement");
          if (f.unit) {
            const mm = (span * 1.28) / f.unit;
            $("measure").textContent =
              "Estimated palm width " +
              Math.round(mm) +
              " mm. " +
              (mm >= 60 && mm <= 100
                ? "Approximate size " +
                  sizes[mm < 68 ? 0 : mm < 76 ? 1 : mm < 84 ? 2 : 3] +
                  ". Check against a bangle."
                : "Check the reference and retake the photo.");
          }
        } else fitMsg("Show your full hand or drag the stack onto your wrist.");
      } catch {
        f.auto = false;
        fitMsg("Drag to position the stack manually.");
      }
    }
  } else {
    c.fillStyle = "#b27252";
    c.beginPath();
    c.roundRect(210, 120, 220, 580, 108);
    c.fill();
    c.fillStyle = "#591629";
    c.font = "24px serif";
    c.textAlign = "center";
    c.fillText("Placement preview", 320, 70);
  }
  c.save();
  c.translate(f.x, f.y);
  c.rotate(f.a + f.offset);
  let w = f.w * f.scale,
    h = w * 0.044;
  [...f.s].forEach((v, i) => {
    let y = (i - f.s.length / 2) * h,
      g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
    ["#371526", inks[v], "#ffeac1", inks[v], "#47182a"].forEach((col, j) =>
      g.addColorStop([0, 0.22, 0.32, 0.43, 1][j], col),
    );
    c.beginPath();
    c.moveTo(-w / 2, y);
    c.quadraticCurveTo(0, y + w * 0.15, w / 2, y);
    c.lineWidth = h * 1.12;
    c.strokeStyle = g;
    c.stroke();
    c.lineWidth = h * 0.18;
    c.strokeStyle = "#fff7";
    c.stroke();
    if (+v >= 6)
      for (let j = -4; j <= 4; j++) {
        c.beginPath();
        c.arc((j * w) / 10, y + 0.075 * w * (1 - (j * j) / 25), h * 0.32, 0, 7);
        c.fillStyle = "#fff1cf";
        c.fill();
      }
  });
  c.restore();
  for (let [x, y] of f.marks) {
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x, y, 6, 0, 7);
    c.fill();
    c.stroke();
  }
}
function saveFit() {
  const a = document.createElement("a");
  a.href = $("wrist").toDataURL();
  a.download = "my-kaanch.png";
  a.click();
}
