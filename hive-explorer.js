// King Bee Ai hive explorer: a 3D model of six hive types, built with CSS 3D (no libraries).
// Used on the Bee Basics: Honey Boxes pages. Any element with data-hive-explorer becomes an explorer;
// data-hive picks the hive shown first. Drag (or use the arrow keys) to turn it, and the slider pulls the layers apart.
(function () {
  "use strict";
  const WOOD = "#d9a65a", WOOD2 = "#b98440", PAINT = "#f4efe3", PAINT2 = "#e8dcc2", METAL = "#9aa3a8", DARK = "#5b4630",
    HONEY = "#f2b705", COMB = "#f6d77a", BROOD = "#c98d00", GLASS = "rgba(190,225,235,.28)", ROOF = "#7d8a8f";

  // Dimensions in centimetres. y is height above the ground; each layer stacks on the one below.
  // Each part: [kind, w (x), h (y), d (z), x, y, z, colour, extra]
  function frames(n, w, h, d, comb, opts) {
    const o = opts || {}; const parts = []; const gap = w / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + gap * (i + .5);
      parts.push(["box", 2.4, o.bar || 2, d + (o.ears || 4), x, h - (o.bar || 2) / 2, 0, o.barColor || WOOD]);
      parts.push(["comb", 1.6, h - 3.5, d - 3, x, (h - 2.5) / 2, 0, typeof comb === "function" ? comb(i, n) : comb, o.shape]);
    }
    return parts;
  }
  const broodComb = (i, n) => (i === 0 || i === n - 1) ? COMB : (i === 1 || i === n - 2) ? "#e9b949" : BROOD;
  function shell(w, h, d, col, x) { return ["shell", w, h, d, x || 0, h / 2, 0, col]; }
  function stand(w, d, h) {
    const p = [], t = 4;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => p.push(["box", t, h, t, a * (w / 2 - t / 2), h / 2, b * (d / 2 - t / 2), WOOD2]));
    p.push(["box", w, 4, t, 0, h - 2, d / 2 - t / 2, WOOD2], ["box", w, 4, t, 0, h - 2, -d / 2 + t / 2, WOOD2],
      ["box", t, 4, d, w / 2 - t / 2, h - 2, 0, WOOD2], ["box", t, 4, d, -w / 2 + t / 2, h - 2, 0, WOOD2]);
    return p;
  }
  function gable(w, d, h, over) {
    const o = over || 3;
    return [["gable", w + o * 2, h, d + o * 2, 0, h / 2, 0, ROOF]];
  }

  const L10 = { w: 41, d: 51 };
  const HIVES = {
    langstroth: {
      name: "Langstroth (10-frame)",
      note: "Stacked boxes of hanging frames. Brood boxes at the bottom, honey supers on top.",
      layers: [
        { name: "Hive stand", h: 14, desc: "Lifts the hive off damp ground and saves your back.", parts: stand(L10.w, L10.d, 14) },
        { name: "Bottom board", h: 2.5, desc: "The floor. The front edge forms the entrance.", parts: [["box", L10.w, 2.5, L10.d + 6, 0, 1.25, 3, WOOD]] },
        { name: "Entrance reducer", h: 2, desc: "A strip that shrinks the doorway for winter or when robbers come.", parts: [["box", 37, 2, 2, 0, 1, L10.d / 2 - 1, WOOD2]], tuck: true },
        { name: "Deep brood box", h: 24.4, desc: "Where the queen lays eggs and young bees are raised.", parts: [shell(L10.w, 24.4, L10.d, PAINT)].concat(frames(10, 36, 24.4, 45, broodComb)) },
        { name: "Second deep brood box", h: 24.4, desc: "More room for brood, pollen and the colony's own honey.", parts: [shell(L10.w, 24.4, L10.d, PAINT)].concat(frames(10, 36, 24.4, 45, broodComb)) },
        { name: "Queen excluder", h: 1, desc: "A grid workers pass through but the larger queen cannot.", parts: [["grid", L10.w, 1, L10.d, 0, .5, 0, METAL]] },
        { name: "Honey super (medium)", h: 16.8, desc: "Added on top for the bees to fill with honey.", parts: [shell(L10.w, 16.8, L10.d, PAINT2)].concat(frames(10, 36, 16.8, 45, HONEY)) },
        { name: "Honey super (medium)", h: 16.8, desc: "A second super as the nectar flow builds.", parts: [shell(L10.w, 16.8, L10.d, PAINT2)].concat(frames(10, 36, 16.8, 45, HONEY)) },
        { name: "Inner cover", h: 2, desc: "Keeps a bee space over the frames. The hole lets bees through.", parts: [["box", L10.w, 2, L10.d, 0, 1, 0, WOOD, "hole"]] },
        { name: "Outer (telescoping) cover", h: 7, desc: "The roof. Fits over the top with a metal skin against rain.", parts: [["box", L10.w + 5, 7, L10.d + 5, 0, 3.5, 0, ROOF, "lid"]] }
      ]
    },
    topbar: {
      name: "Top-bar hive",
      note: "A long trough. Comb hangs straight from wooden bars, and you work it at waist height.",
      layers: [
        { name: "Legs", h: 55, desc: "Hold the hive at a comfortable working height.", parts: stand(84, 30, 55) },
        { name: "Trough body", h: 30, desc: "Sloped sides keep the bees from fixing comb to the walls.", parts: [["trough", 100, 30, 45, 0, 15, 0, WOOD]].concat(
          frames(24, 96, 30, 30, COMB, { bar: 1.6, ears: 14, shape: "u" }).filter(p => p[0] === "comb")) },
        { name: "Top bars", h: 2, desc: "About 3.5 cm wide. Each one carries a single natural comb.", parts: Array.from({ length: 28 }, (_, i) => ["box", 3.4, 2, 48, -48 + i * 3.55 + 1.7, 1, 0, WOOD2]) },
        { name: "Roof", h: 14, desc: "A gabled roof keeps off sun and rain.", parts: gable(102, 50, 14, 2) }
      ]
    },
    warre: {
      name: "Warré hive",
      note: "Small square boxes with top bars. New boxes go underneath, as wild colonies build downward.",
      layers: [
        { name: "Stand", h: 30, desc: "A simple stand raises the hive.", parts: stand(36, 36, 30) },
        { name: "Floor", h: 3, desc: "A solid floor with an entrance slot.", parts: [["box", 38, 3, 42, 0, 1.5, 2, WOOD]] },
        { name: "Box (added last, underneath)", h: 21, desc: "New boxes are added here, under the stack (nadiring).", parts: [shell(35, 21, 35, WOOD)].concat(frames(8, 30, 21, 30, COMB, { shape: "u", ears: 2 })) },
        { name: "Box", h: 21, desc: "Comb hangs from eight top bars in each box.", parts: [shell(35, 21, 35, WOOD)].concat(frames(8, 30, 21, 30, broodComb, { shape: "u", ears: 2 })) },
        { name: "Box (top)", h: 21, desc: "The oldest box, usually full of honey.", parts: [shell(35, 21, 35, WOOD)].concat(frames(8, 30, 21, 30, HONEY, { shape: "u", ears: 2 })) },
        { name: "Quilt box", h: 10, desc: "Filled with wood shavings to absorb moisture and insulate.", parts: [["box", 35, 10, 35, 0, 5, 0, "#cfb07a", "quilt"]] },
        { name: "Gabled roof", h: 13, desc: "A ventilated roof sits over the quilt.", parts: gable(37, 37, 13, 3) }
      ]
    },
    layens: {
      name: "Layens hive",
      note: "A long, deep, well-insulated box with tall frames, worked from the top at waist height.",
      layers: [
        { name: "Legs", h: 40, desc: "Raise the hive to working height.", parts: stand(80, 36, 40) },
        { name: "Deep body with tall frames", h: 42, desc: "Tall frames, about 31 by 37 cm, hang side by side.", parts: [shell(92, 42, 40, WOOD)].concat(frames(18, 86, 42, 34, (i, n) => i < 3 || i > n - 4 ? HONEY : i < 5 || i > n - 6 ? COMB : BROOD)) },
        { name: "Lid", h: 8, desc: "A hinged or lift-off lid. Thick walls keep the colony warm.", parts: [["box", 96, 8, 44, 0, 4, 0, ROOF]] }
      ]
    },
    flow: {
      name: "Flow hive",
      note: "A Langstroth brood box with a Flow super on top. Turn a key and honey drains into a jar.",
      layers: [
        { name: "Hive stand", h: 14, desc: "Raises the hive.", parts: stand(L10.w, L10.d, 14) },
        { name: "Bottom board", h: 2.5, desc: "The floor and entrance.", parts: [["box", L10.w, 2.5, L10.d + 6, 0, 1.25, 3, WOOD]] },
        { name: "Brood box", h: 24.4, desc: "A normal brood box. It still needs regular inspections.", parts: [shell(L10.w, 24.4, L10.d, WOOD)].concat(frames(10, 36, 24.4, 45, broodComb)) },
        { name: "Queen excluder", h: 1, desc: "Keeps brood out of the Flow frames.", parts: [["grid", L10.w, 1, L10.d, 0, .5, 0, METAL]] },
        { name: "Flow super", h: 19, desc: "Partly formed plastic cells. Bees finish, fill and cap them.", parts: [shell(L10.w, 19, L10.d, WOOD)].concat(frames(7, 34, 19, 45, "#f0a020", { barColor: "#e6e0cf" })).concat([
          ["box", 30, 3, 2, 0, 2, L10.d / 2 + 1, "#e6e0cf"], ["box", 2, 2, 10, 8, 2, L10.d / 2 + 6, "#d0d0c8"]]) },
        { name: "Gabled roof", h: 12, desc: "Flow hives usually come with a gabled roof.", parts: gable(L10.w, L10.d, 12, 3) }
      ]
    },
    observation: {
      name: "Observation hive",
      note: "One or two frames behind glass, with a tube to the outdoors. Used for teaching.",
      layers: [
        { name: "Stand", h: 70, desc: "Holds the hive at eye level for viewers.", parts: [["box", 6, 70, 6, 0, 35, 0, WOOD2], ["box", 40, 4, 24, 0, 2, 0, WOOD2], ["box", 48, 3, 14, 0, 68.5, 0, WOOD2]] },
        { name: "Glass case with frames", h: 52, desc: "Two frames, one above the other, behind glass on both sides.", parts: [
          ["glass", 50, 52, 7, 0, 26, 0, GLASS], ["box", 50, 3, 9, 0, 1.5, 0, WOOD], ["box", 50, 3, 9, 0, 50.5, 0, WOOD],
          ["box", 3, 52, 9, -23.5, 26, 0, WOOD], ["box", 3, 52, 9, 23.5, 26, 0, WOOD],
          ["comb", 44, 22, 2, 0, 14, 0, BROOD, "flat"], ["comb", 44, 20, 2, 0, 38, 0, HONEY, "flat"],
          ["box", 30, 3, 3, -40, 8, 0, "rgba(200,230,240,.6)"]] }
      ]
    }
  };

  const CSS = `
  .hx{border:1px solid #eadfc6;border-radius:18px;background:radial-gradient(ellipse at 50% 30%,#fffdf7,#f3e7c9);padding:14px;margin:12px 0 18px;user-select:none}
  .hx-top{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
  .hx-top button{font:inherit;font-size:.88rem;padding:6px 12px;border-radius:999px;border:1px solid #d8cbab;background:#fff;cursor:pointer}
  .hx-top button[aria-pressed="true"]{background:#17130c;color:#f2b705;border-color:#17130c}
  .hx-main{display:grid;grid-template-columns:1fr 260px;gap:12px;align-items:stretch}
  @media (max-width:820px){.hx-main{grid-template-columns:1fr}}
  .hx-view{position:relative;height:520px;perspective:1500px;perspective-origin:50% 30%;overflow:hidden;cursor:grab;touch-action:pan-y;border-radius:12px;outline:none}
  .hx-view:focus-visible{box-shadow:0 0 0 3px #1f6fd1}
  .hx-view.drag{cursor:grabbing}
  .hx-floor{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}
  .hx-stage,.hx-stage *{transform-style:preserve-3d}
  .hx-stage{position:absolute;left:0;top:0}
  .hx-shadow{position:absolute;left:-180px;top:-180px;width:360px;height:360px;border-radius:50%;background:radial-gradient(closest-side,rgba(60,40,10,.28),rgba(60,40,10,0));transform:rotateX(90deg)}
  .hx-layer{position:absolute;left:0;top:0;transition:transform .5s cubic-bezier(.2,.7,.2,1)}
  .hx-p{position:absolute;left:0;top:0}
  .hx-f{position:absolute;backface-visibility:visible;box-shadow:inset 0 0 0 1px rgba(60,40,10,.18)}
  .hx-layer.hot .hx-f{box-shadow:inset 0 0 0 2px #1f6fd1}
  .hx-has-hot .hx-layer:not(.hot) .hx-f{opacity:.5}
  .hx-xray .hx-shell .hx-f{opacity:.28}
  .hx-shell .hx-f{transition:opacity .4s}
  .hx-side{display:flex;flex-direction:column;gap:8px;font-size:.9rem}
  .hx-side ol{list-style:none;margin:0;padding:0;max-height:440px;overflow:auto}
  .hx-side li{padding:5px 8px;border-radius:8px;cursor:pointer;border:1px solid transparent}
  .hx-side li.hot{background:#fff6d6;border-color:#f2b705}
  .hx-side li b{display:block;font-size:.9rem} .hx-side li span{display:block;color:#6a604f;font-size:.8rem}
  .hx-ctl{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;font-size:.88rem;margin-top:8px}
  .hx-ctl input[type=range]{width:170px}
  .hx-note{font-size:.9rem;color:#3d352a;margin:0}
  .hx-tip{position:absolute;left:12px;bottom:10px;font-size:.78rem;color:#6a604f;pointer-events:none}`;

  function shade(hex, f) {
    if (hex.startsWith("rgba")) return hex;
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }

  let S = 4; // pixels per centimetre, set per hive so it fits
  function face(w, h, tf, bg, cls) {
    const f = document.createElement("div"); f.className = "hx-f" + (cls ? " " + cls : "");
    f.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px;transform:${tf};background:${bg}`;
    return f;
  }
  function cube(w, h, d, col, extra, faces) {
    const W = w * S, H = h * S, D = d * S, el = document.createElement("div");
    const top = extra === "hole" ? `radial-gradient(circle at 50% 50%,#2a1e10 0 ${S * 3}px,${shade(col, 1.12)} ${S * 3 + 1}px)`
      : extra === "quilt" ? `repeating-linear-gradient(35deg,${shade(col, 1.15)} 0 4px,${shade(col, .95)} 4px 7px)`
        : extra === "lid" ? `linear-gradient(135deg,${shade(col, 1.25)},${shade(col, 1.05)})` : shade(col, 1.12);
    const all = {
      front: face(W, H, `translateZ(${D / 2}px)`, col),
      back: face(W, H, `rotateY(180deg) translateZ(${D / 2}px)`, shade(col, .8)),
      right: face(D, H, `rotateY(90deg) translateZ(${W / 2}px)`, shade(col, .86)),
      left: face(D, H, `rotateY(-90deg) translateZ(${W / 2}px)`, shade(col, .9)),
      top: face(W, D, `rotateX(90deg) translateZ(${H / 2}px)`, top),
      bottom: face(W, D, `rotateX(-90deg) translateZ(${H / 2}px)`, shade(col, .7))
    };
    (faces || Object.keys(all)).forEach(k => el.appendChild(all[k]));
    return el;
  }
  function part(p) {
    const [kind, w, h, d, x, y, z, col, extra] = p; let el;
    if (kind === "box") el = cube(w, h, d, col, extra);
    else if (kind === "shell") { el = cube(w, h, d, col, null, ["front", "back", "left", "right"]); el.classList.add("hx-shell"); }
    else if (kind === "glass") { el = cube(w, h, d, col, null, ["front", "back"]); }
    else if (kind === "grid") { el = cube(w, h, d, col); el.querySelectorAll(".hx-f")[4].style.background = `repeating-linear-gradient(90deg,#c9d0d3 0 3px,#4a4f52 3px 6px)`; }
    else if (kind === "comb") {
      el = cube(w, h, d, col, null, extra === "flat" ? ["front", "back"] : ["left", "right"]);
      const pat = `radial-gradient(circle at 50% 50%,rgba(255,255,255,.18) 0 2px,transparent 2.5px) 0 0/7px 7px,${col}`;
      el.querySelectorAll(".hx-f").forEach(f => { f.style.background = pat; if (extra === "u") f.style.borderRadius = "0 0 50% 50% / 0 0 38% 38%"; });
    } else if (kind === "trough") {
      el = cube(w, h, d, col, null, ["front", "back", "left", "right", "bottom"]);
      el.classList.add("hx-shell");
      el.querySelectorAll(".hx-f").forEach((f, i) => { if (i === 2 || i === 3) f.style.clipPath = "polygon(0 0,100% 0,78% 100%,22% 100%)"; });
      // Sloped long sides
      const sl = Math.atan((d * .28) / h) * 180 / Math.PI;
      el.querySelectorAll(".hx-f")[0].style.transform = `translateZ(${d * S / 2 - d * S * .14}px) rotateX(${-sl}deg)`;
      el.querySelectorAll(".hx-f")[1].style.transform = `rotateY(180deg) translateZ(${d * S / 2 - d * S * .14}px) rotateX(${-sl}deg)`;
      el.querySelectorAll(".hx-f")[4].style.transform = `rotateX(-90deg) translateZ(${h * S / 2}px) scaleY(.44)`;
    } else if (kind === "gable") {
      el = document.createElement("div");
      const half = w / 2, slope = Math.hypot(half, h), ang = Math.atan(h / half) * 180 / Math.PI;
      const W = slope * S, D = d * S;
      [1, -1].forEach(s => el.appendChild(face(W, D, `translateX(${s * half * S / 2}px) rotateZ(${s * ang}deg) rotateX(90deg)`, s > 0 ? shade(col, .9) : shade(col, 1.08))));
      [1, -1].forEach(s => { const f = face(w * S, h * S, `translateZ(${s * D / 2}px)`, WOOD); f.style.clipPath = "polygon(50% 0,100% 100%,0 100%)"; el.appendChild(f); });
    }
    el.classList.add("hx-p");
    el.style.transform = `translate3d(${x * S}px,${-y * S}px,${z * S}px)`;
    return el;
  }

  function build(root) {
    root.classList.add("hx"); root.innerHTML = "";
    const first = HIVES[root.dataset.hive] ? root.dataset.hive : "langstroth";
    const top = document.createElement("div"); top.className = "hx-top"; top.setAttribute("role", "group"); top.setAttribute("aria-label", "Hive type");
    Object.entries(HIVES).forEach(([k, v]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.textContent = v.name.replace(" (10-frame)", ""); top.appendChild(b); });
    const main = document.createElement("div"); main.className = "hx-main";
    const view = document.createElement("div"); view.className = "hx-view"; view.tabIndex = 0; view.setAttribute("role", "img");
    const floor = document.createElement("div"); floor.className = "hx-floor";
    const stage = document.createElement("div"); stage.className = "hx-stage";
    floor.appendChild(stage); view.appendChild(floor);
    const tip = document.createElement("div"); tip.className = "hx-tip"; tip.textContent = "Drag or use the arrow keys to turn"; view.appendChild(tip);
    const side = document.createElement("div"); side.className = "hx-side";
    const note = document.createElement("p"); note.className = "hx-note";
    const list = document.createElement("ol"); list.setAttribute("aria-label", "Layers, top to bottom");
    side.append(note, list);
    main.append(view, side);
    const ctl = document.createElement("div"); ctl.className = "hx-ctl";
    const id = "hx" + Math.random().toString(36).slice(2, 7);
    ctl.innerHTML = `<label for="${id}e">Pull apart</label><input id="${id}e" type="range" min="0" max="100" value="0">
      <label><input type="checkbox" id="${id}x"> See inside the boxes</label><label><input type="checkbox" id="${id}r" checked> Turn slowly</label>`;
    root.append(top, main, ctl);
    const ex = ctl.querySelector(`#${id}e`), xr = ctl.querySelector(`#${id}x`), rot = ctl.querySelector(`#${id}r`);

    const st = { k: first, ang: -32, tilt: -16, explode: 0, xray: false, hot: -1, auto: true };
    let layers = [];
    function make(k) {
      st.k = k; const H = HIVES[k];
      const total = H.layers.reduce((a, l) => a + l.h, 0), wide = Math.max(...H.layers.flatMap(l => l.parts.map(p => Math.abs(p[1]) + Math.abs(p[4]) * 2)));
      S = Math.min(4.4, 440 / (total + H.layers.length * 6), 360 / wide);
      stage.innerHTML = ""; list.innerHTML = ""; layers = [];
      const sh = document.createElement("div"); sh.className = "hx-shadow"; stage.appendChild(sh);
      let y = 0;
      H.layers.forEach((L, i) => {
        const el = document.createElement("div"); el.className = "hx-layer"; el.dataset.base = y;
        L.parts.forEach(p => el.appendChild(part(p)));
        stage.appendChild(el); layers.push(el); y += L.h;
        const li = document.createElement("li"); li.innerHTML = `<b>${L.name}</b><span>${L.desc}</span>`; li.dataset.i = i;
        li.addEventListener("mouseenter", () => hot(i)); li.addEventListener("mouseleave", () => hot(-1)); li.addEventListener("click", () => hot(i));
        list.prepend(li);
      });
      st.total = y; note.textContent = H.note;
      view.setAttribute("aria-label", `3D model of a ${H.name}: ${H.layers.map(l => l.name).join(", ")}.`);
      top.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
      place();
    }
    function hot(i) { st.hot = i; view.classList.toggle("hx-has-hot", i >= 0); layers.forEach((l, j) => l.classList.toggle("hot", j === i)); list.querySelectorAll("li").forEach(li => li.classList.toggle("hot", +li.dataset.i === i)); }
    function place() {
      const gap = 6 * st.explode;
      layers.forEach((l, i) => { const L = HIVES[st.k].layers[i]; const lift = (+l.dataset.base + (L.tuck ? -2 : 0) + i * gap) * S; l.style.transform = `translate3d(0,${-lift}px,0)`; });
      const mid = (st.total + layers.length * gap) * S / 2;
      stage.style.transform = `translateY(${mid}px) rotateX(${st.tilt}deg) rotateY(${st.ang}deg)`;
      view.classList.toggle("hx-xray", st.xray);
    }
    top.addEventListener("click", e => { const b = e.target.closest("button"); if (b) make(b.dataset.k); });
    ex.addEventListener("input", () => { st.explode = ex.value / 100; place(); });
    xr.addEventListener("change", () => { st.xray = xr.checked; place(); });
    rot.addEventListener("change", () => { st.auto = rot.checked; });
    let drag = null;
    view.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, a: st.ang, t: st.tilt }; view.classList.add("drag"); view.setPointerCapture(e.pointerId); st.auto = false; rot.checked = false; });
    view.addEventListener("pointermove", e => { if (!drag) return; st.ang = drag.a + (e.clientX - drag.x) * .5; st.tilt = Math.max(-60, Math.min(10, drag.t - (e.clientY - drag.y) * .3)); place(); });
    view.addEventListener("pointerup", () => { drag = null; view.classList.remove("drag"); });
    view.addEventListener("keydown", e => {
      const k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (!k) return;
      e.preventDefault(); st.auto = false; rot.checked = false; st.ang += k[0]; st.tilt = Math.max(-60, Math.min(10, st.tilt + k[1])); place();
    });
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { st.auto = false; rot.checked = false; }
    let last = 0;
    function tick(t) { if (st.auto && !root.dataset.film) { st.ang += Math.min(50, t - (last || t)) * .012; place(); } last = t; requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
    make(first);
    // For filming the course videos: set the view exactly.
    root.hx = { set(o) { if (o.k && o.k !== st.k) make(o.k); Object.assign(st, o); ex.value = st.explode * 100; xr.checked = st.xray; if ("hot" in o) hot(o.hot); place(); }, state: st, hives: HIVES };
  }

  function init() {
    if (!document.getElementById("hx-css")) { const s = document.createElement("style"); s.id = "hx-css"; s.textContent = CSS; document.head.appendChild(s); }
    document.querySelectorAll("[data-hive-explorer]").forEach(build);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
