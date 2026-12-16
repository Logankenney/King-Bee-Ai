/* King Bee Ai: the Living Hive.
   The home hero is drawn from New York's real clock and calendar: the sky follows the hour,
   and how many bees fly follows the month and the time of day, the way a typical city colony
   behaves. Drag the year bar to see the hive's whole year; the "Year in a city hive" panel
   below follows along. Nothing here is fetched: no weather, no location, no tracking.
   Content is general beekeeping knowledge for a typical year around New York, not a live feed. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- One typical year around New York. a = how active foragers are (0..1). svc = the tab it points to.
  const YEAR = [
    { m: "January", a: 0, hive: "The colony is a tight winter cluster. The bees shiver their flight muscles to make heat and slowly eat the honey they stored.", bloom: "Nothing in bloom.", we: "Hives stay closed in the cold. We check from outside: entrances clear of snow and dead bees, and the weight of the hive to judge food left.", cta: ["Ask about Maintenance", "maintenance", "Maintenance"], tip: "A good month to plan a spring install or a winter course." },
    { m: "February", a: .03, hive: "The queen starts laying again as the days lengthen, so the cluster needs more heat and more food.", bloom: "Almost nothing. Witch hazel on mild days.", we: "Late winter is when colonies run short of food. Hives that feel light get emergency food without opening them up for long.", cta: ["Plan a spring install", "installs", "Hive Installs"], tip: "Spring install spots are planned now, before the bees arrive." },
    { m: "March", a: .25, hive: "On warm afternoons the bees take their first cleansing flights and bring home the first pollen.", bloom: "Red maple, crocus, snowdrops, willow.", we: "The first quick look inside on a warm, still day: is the queen laying, and is there enough food until the flowers come?", cta: ["Book Maintenance", "maintenance", "Maintenance"], tip: "" },
    { m: "April", a: .7, hive: "The colony grows fast. New brood fills the frames and the bees start drawing fresh comb.", bloom: "Dandelion, cherry, apple and pear blossom.", we: "Install season: new colonies go into rooftop and backyard hives, and growing hives get more room before they feel crowded.", cta: ["Book a Hive Install", "installs", "Hive Installs"], tip: "" },
    { m: "May", a: 1, hive: "Peak swarm season. A crowded colony raises new queens and half the bees leave with the old queen to find a new home.", bloom: "Black locust, hawthorn, late fruit trees, clover starting.", we: "Swarm calls come in daily. We collect swarms alive and rehome them, and give hives space so they are less likely to swarm.", cta: ["I have a swarm", "sos", "Swarm Removal"], tip: "" },
    { m: "June", a: 1, hive: "The main honey flow. Foragers work from first light, and the colony is at its biggest.", bloom: "White clover, linden (basswood) late in the month, sumac.", we: "Honey boxes (supers) go on, swarms are still possible early in the month, and inspections watch the queen and the brood.", cta: ["Book Maintenance", "maintenance", "Maintenance"], tip: "" },
    { m: "July", a: .9, hive: "Linden and clover fill the supers. On hot evenings the bees 'beard' outside the entrance to keep the hive cool.", bloom: "Linden, clover, sumac, sunflowers in gardens.", we: "The first honey harvest for strong colonies, taken only from capped frames and always leaving the bees their own stores.", cta: ["See Honey Harvest", "harvest", "Honey Harvest"], tip: "" },
    { m: "August", a: .7, hive: "The summer dearth: few flowers, so bees may try to rob weaker hives. Varroa mite numbers climb now.", bloom: "Sparse. Knotweed late in the month, garden flowers.", we: "Mite counts and treatment where needed, entrance reducers against robbing, and the summer harvest.", cta: ["Book Maintenance", "maintenance", "Maintenance"], tip: "" },
    { m: "September", a: .8, hive: "The autumn flow. The colony raises the long-lived 'winter bees' that will carry it to spring.", bloom: "Goldenrod and aster: the hive smells like it.", we: "Winter prep starts: check stores, treat mites, combine weak colonies so each one goes into winter strong.", cta: ["Book Maintenance", "maintenance", "Maintenance"], tip: "" },
    { m: "October", a: .4, hive: "The colony shrinks. Drones are pushed out, and the bees seal cracks with propolis.", bloom: "Late aster and goldenrod.", we: "Feeding where stores are light, mouse guards on, and the hive set up for the cold.", cta: ["Book Maintenance", "maintenance", "Maintenance"], tip: "" },
    { m: "November", a: .1, hive: "Flights stop on cold days and the winter cluster forms around the honey.", bloom: "Witch hazel, on the odd mild day.", we: "Wind breaks and a last check from outside. Courses and talks move indoors.", cta: ["See Bee-Better Education", "education", "Bee-Better Education"], tip: "" },
    { m: "December", a: 0, hive: "Deep winter. The cluster moves slowly across the frames, eating its stores and keeping the queen warm.", bloom: "Nothing in bloom.", we: "The bees are left in peace. It's our season for indoor courses, school visits and planning next year's hives.", cta: ["See Bee-Better Education", "education", "Bee-Better Education"], tip: "" }
  ];
  const SHORT = YEAR.map(y => y.m.slice(0, 3));

  // ---- New York's clock, whatever the visitor's own time zone is.
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });
  function nyNow() {
    const p = Object.fromEntries(fmt.formatToParts(new Date()).map(x => [x.type, x.value]));
    return { month: +p.month - 1, hour: +p.hour + (+p.minute) / 60 };
  }
  // Rough sunrise/sunset for New York by month (hours, local time). Good enough for a sky.
  const RISE = [7.2, 6.8, 7.1, 6.5, 5.8, 5.4, 5.5, 6.1, 6.6, 7.1, 6.6, 7.1];
  const SET = [16.9, 17.5, 19.1, 19.6, 20.1, 20.5, 20.4, 19.9, 19.1, 18.3, 16.6, 16.5];

  function phase(month, hour) {
    const r = RISE[month], s = SET[month];
    if (hour < r - .7 || hour > s + .7) return "night";
    if (hour < r + .8) return "dawn";
    if (hour > s - .8) return "dusk";
    return "day";
  }
  // How many foragers are out: month activity x a daylight curve (they start mid-morning, quit before dusk).
  function activity(month, hour) {
    const r = RISE[month] + 1.5, s = SET[month] - .8;
    if (hour <= r || hour >= s) return 0;
    const u = (hour - r) / (s - r);
    return YEAR[month].a * Math.min(1, Math.sin(Math.PI * u) * 1.6);
  }

  // ---- State shared by the hero and the panel
  const live = nyNow();
  const state = { month: live.month, hour: live.hour, live: true };
  const listeners = [];
  function set(month, live) {
    const now = nyNow();
    state.live = !!live;
    state.month = live ? now.month : month;
    state.hour = live ? now.hour : 13.5; // scrubbing shows a typical early afternoon
    listeners.forEach(f => f());
  }

  function clock(h) {
    const H = Math.floor(h), M = Math.floor((h - H) * 60);
    return `${(H % 12) || 12}:${String(M).padStart(2, "0")} ${H < 12 ? "AM" : "PM"}`;
  }
  function statusText() {
    const y = YEAR[state.month], ph = phase(state.month, state.hour), act = activity(state.month, state.hour);
    let doing;
    if (y.a === 0) doing = "The bees are in their winter cluster, keeping the queen warm.";
    else if (ph === "night") doing = "Every forager is home. Inside, the house bees fan the nectar to make honey.";
    else if (act < .05) doing = ph === "dusk" ? "The last foragers are heading home." : (ph === "dawn" ? "The colony is waking up; scouts go out first." : "Too cool to fly much. A few scouts check the flowers.");
    else if (act < .4) doing = "A few foragers are out on the early flowers.";
    else if (act < .8) doing = "Foragers are busy between the hive and the flowers.";
    else doing = "Full flight: a strong hive makes thousands of foraging trips a day.";
    return state.live
      ? { when: `${clock(state.hour)} in New York · ${y.m}`, doing }
      : { when: `A typical ${y.m} afternoon`, doing };
  }

  // ===================== HERO CANVAS =====================
  const cv = $("#livingHive");
  if (cv) {
    let g = cv.getContext("2d");
    // Everything that doesn't move is painted once into this layer and copied each frame.
    // It is its own canvas behind the animated one, so each frame only clears and redraws the bees and flowers.
    const layer = document.createElement("canvas"), lg = layer.getContext("2d");
    layer.className = "hive-bg"; layer.setAttribute("aria-hidden", "true"); cv.before(layer);
    let layerKey = "", lastDraw = 0, idle = false;
    // The scene is 420 units tall and as wide as the canvas is: a full-width skyline on big screens.
    const Hh = 420;
    let W = 560, scale = 1, dpr = 1, wide = false;
    let BLD = [], WIN = [], HIVES = [], PLANTERS = [], TOWERS = [];
    function build() {
      // Stable pseudo-random, so the city is the same on every visit and doesn't flicker.
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      BLD = []; WIN = []; HIVES = []; PLANTERS = []; TOWERS = [];
      let x = -10;
      while (x < W) {
        const w = 70 + rnd() * 70, f = x / W;
        // Low under the headline on wide screens, taller toward the right.
        const tall = wide ? (f < .5 ? 70 + rnd() * 70 : 140 + rnd() * 170) : 110 + rnd() * 170;
        BLD.push({ x, y: Hh - tall, w, c: BLD.length % 2 ? "b2" : "b1" });
        x += w - 4 + rnd() * 12;
      }
      BLD.forEach(b => {
        for (let y = b.y + 18; y < Hh - 16; y += 30) for (let wx = b.x + 12; wx < b.x + b.w - 18; wx += 22) if (rnd() < .5) WIN.push({ x: wx, y, k: rnd() });
      });
      // Hives on roofs in the picture's focus area, flowers on the roofs around them, a few water towers.
      const zone = BLD.filter(b => (b.x + b.w / 2) > (wide ? W * .52 : 0) && b.x > 8 && b.x + b.w < W - 8);
      zone.forEach((b, n) => {
        const cx = b.x + b.w / 2;
        if (n % 2 === 0 && HIVES.length < 4) HIVES.push({ x: cx - 12, y: b.y });
        else if (n % 3 === 1) TOWERS.push({ x: cx + 8, y: b.y });
        PLANTERS.push({ x: n % 2 === 0 ? cx + 24 : cx - 14, y: b.y });
      });
      if (!HIVES.length) HIVES.push({ x: W * .7, y: BLD[0].y });
    }
    function fit() {
      const w = cv.clientWidth || 560, h = cv.clientHeight || 420;
      dpr = Math.min(2, devicePixelRatio || 1);
      scale = h / Hh; W = w / scale; wide = w > 900;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      build(); frame(0, true);
    }
    let extra = []; // flowers the visitor plants by tapping

    // Sky colours stay dark enough for the white headline beside them.
    const SKY = { night: ["#0b0a12", "#17130c"], dawn: ["#2a2136", "#6a3b2a"], day: ["#1b2b36", "#3b3a2a"], dusk: ["#2b1a26", "#6b3a1c"] };

    function flowerColours(m) {
      if (m >= 2 && m <= 4) return ["#f7c6d9", "#ffe066", "#fff4f8"];
      if (m >= 5 && m <= 6) return ["#ffffff", "#c9a6ff", "#ffe9a8"];
      if (m >= 7 && m <= 9) return ["#ffd21f", "#b48cff", "#ffcf3f"];
      return null;
    }

    // Bees: each flies from a hive to a flower and back on a wobbly curve.
    const BEES = [];
    for (let i = 0; i < 70; i++) BEES.push({ t: Math.random(), sp: .12 + Math.random() * .18, from: i % 3, to: i % 5, w: Math.random() * 6.28, on: false });

    let raf = 0, last = 0, T = 0, glowPulse = 0;
    function frame(now, once) {
      if (!once && now - lastDraw < (idle ? 120 : 32)) { raf = requestAnimationFrame(frame); return; }
      lastDraw = now || 0;
      const dt = Math.min(.05, ((now || 0) - last) / 1000 || 0); last = now || 0; T += dt;
      const m = state.month, h = state.hour, ph = phase(m, h);
      const k = scale * dpr;
      g.setTransform(k, 0, 0, k, 0, 0);
      const key = [ph, m, Math.round(h * 4), W | 0, cv.width, cv.height].join();
      if (key !== layerKey) {
        layerKey = key; layer.width = cv.width; layer.height = cv.height;
        const main = g; g = lg; g.setTransform(k, 0, 0, k, 0, 0);
      // sky
      const sky = SKY[ph], gr = g.createLinearGradient(0, 0, 0, Hh);
      gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]);
      g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
      // stars at night
      if (ph === "night") { g.fillStyle = "rgba(255,240,200,.5)"; for (let i = 0; i < 70; i++) { const x = (i * 197) % W, y = (i * 53) % 200; g.globalAlpha = .25 + .35 * ((i * 37) % 10) / 10; g.fillRect(x, y, 1.4, 1.4); } g.globalAlpha = 1; }
      // sun or moon on an arc
      const r = RISE[m], s = SET[m];
      const day = ph !== "night", u = day ? (h - r + .7) / (s - r + 1.4) : ((h - s - .7 + 24) % 24) / (24 - (s - r) - 1.4);
      const cx = W * .45 + u * (W * .5), cy = 200 - Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * 150;
      g.beginPath(); g.arc(cx, cy, day ? 26 : 16, 0, 6.29);
      g.fillStyle = day ? "rgba(242,183,5,.55)" : "rgba(255,244,214,.75)"; g.fill();
      if (!day) { g.beginPath(); g.arc(cx + 7, cy - 4, 14, 0, 6.29); g.fillStyle = sky[0]; g.fill(); } // crescent
      g.beginPath(); g.arc(cx, cy, day ? 60 : 34, 0, 6.29);
      g.fillStyle = day ? "rgba(242,183,5,.18)" : "rgba(255,244,214,.06)"; g.fill();
      // buildings + windows
      BLD.forEach(b => { g.fillStyle = b.c === "b1" ? "#251f16" : "#33291d"; g.fillRect(b.x, b.y, b.w, Hh - b.y); g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(b.x, b.y, b.w, 3); });
      const lit = ph === "night" ? .55 : ph === "day" ? .12 : .35;
      WIN.forEach(w => { g.fillStyle = w.k < lit ? "rgba(242,183,5,.85)" : "#40362a"; g.fillRect(w.x, w.y, 10, 14); });
      // water towers, a New York roof classic
      TOWERS.forEach(t => {
        g.fillStyle = "#4a3c2a"; g.fillRect(t.x - 12, t.y - 34, 24, 24);
        g.beginPath(); g.moveTo(t.x - 15, t.y - 34); g.lineTo(t.x, t.y - 46); g.lineTo(t.x + 15, t.y - 34); g.fill();
        g.strokeStyle = "#4a3c2a"; g.lineWidth = 2; g.beginPath(); g.moveTo(t.x - 9, t.y - 10); g.lineTo(t.x - 11, t.y); g.moveTo(t.x + 9, t.y - 10); g.lineTo(t.x + 11, t.y); g.stroke();
      });
        PLANTERS.forEach(p => { g.fillStyle = "#5b4a30"; g.fillRect(p.x - 14, p.y - 8, 28, 8); });
        HIVES.forEach(hv => { const x = hv.x - 20, y = hv.y - 32;
        g.fillStyle = "#f2b705"; g.fillRect(x, y, 40, 32); g.fillRect(x - 4, y - 6, 48, 8);
        g.strokeStyle = "#17130c"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 11); g.lineTo(x + 40, y + 11); g.moveTo(x, y + 21); g.lineTo(x + 40, y + 21); g.stroke();
        g.fillStyle = "#17130c"; g.fillRect(x + 12, y + 28, 16, 3);
        });
      if (wide) { const fade = g.createLinearGradient(0, 0, W * .6, 0); fade.addColorStop(0, "rgba(15,12,8,.78)"); fade.addColorStop(.75, "rgba(15,12,8,.35)"); fade.addColorStop(1, "rgba(15,12,8,0)"); g.fillStyle = fade; g.fillRect(0, 0, W * .6, Hh); }
        g = main;
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, 0);
      // planters + flowers
      const fc = flowerColours(m);
      PLANTERS.concat(extra).forEach((p, i) => {
        if (fc) for (let j = 0; j < 4; j++) {
          const fx = p.x - 9 + j * 6, fy = p.y - 12 - (j % 2) * 4 + Math.sin(T * 2 + i + j) * .6;
          g.strokeStyle = "#4f7a3a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(fx, p.y - 7); g.lineTo(fx, fy); g.stroke();
          g.fillStyle = fc[(i + j) % fc.length]; g.beginPath(); g.arc(fx, fy, p.user ? 3.6 : 2.8, 0, 6.29); g.fill();
        }
      });
      // hives; in winter the entrance glows with the cluster's heat
      const winter = YEAR[m].a < .05;
      glowPulse += dt;
      HIVES.forEach((hv, i) => {
        if (winter || ph === "night") {
          const a = winter ? .28 + .1 * Math.sin(glowPulse * 1.3 + i) : .14;
          const rg = g.createRadialGradient(hv.x, hv.y - 14, 2, hv.x, hv.y - 14, 46);
          rg.addColorStop(0, `rgba(242,183,5,${a})`); rg.addColorStop(1, "rgba(242,183,5,0)");
          g.globalCompositeOperation = "lighter"; g.fillStyle = rg; g.fillRect(hv.x - 50, hv.y - 64, 100, 100); g.globalCompositeOperation = "source-over";
        }
      });
      // bees
      const act = activity(m, h), n = Math.round(act * BEES.length);
      idle = n === 0 && !fc;  // winter or night: only the slow hive glow moves
      const targets = PLANTERS.concat(extra);
      for (let i = 0; i < BEES.length; i++) {
        const b = BEES[i];
        if (i >= n) { b.on = false; continue; }
        if (!b.on) { b.on = true; b.t = Math.random(); }
        b.t += dt * b.sp * .5; if (b.t > 1) { b.t -= 1; b.from = (b.from + 1) % HIVES.length; b.to = (Math.random() * targets.length) | 0; }
        const hv = HIVES[b.from % HIVES.length], fl = targets[b.to % targets.length];
        const out = b.t < .5, v = out ? b.t * 2 : (1 - b.t) * 2;  // 0 at hive, 1 at flower
        const e = v * v * (3 - 2 * v);
        const ax = hv.x, ay = hv.y - 6, bx = fl.x, by = fl.y - 14;
        const lift = Math.sin(Math.PI * e) * (40 + (i % 5) * 8);
        const x = ax + (bx - ax) * e + Math.sin(T * 9 + b.w) * 2.2, y = ay + (by - ay) * e - lift + Math.cos(T * 11 + b.w) * 1.8;
        g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(x - 1, y - 3.4, 2.6, 1.6, 0, 0, 6.29); g.fill();
        g.fillStyle = "#f2b705"; g.beginPath(); g.ellipse(x, y, 3.4, 2.4, 0, 0, 6.29); g.fill();
      }
      if (!once && !reduce) raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    // Only animate while the hero is on screen and the page is visible.
    let onScreen = true;
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; onScreen && !document.hidden ? start() : stop(); }).observe(cv);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : onScreen && start());
    new ResizeObserver(fit).observe(cv);

    // Tap to plant a flower (in the growing months). The bees find it.
    cv.addEventListener("click", e => {
      const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / scale, y = (e.clientY - rc.top) / scale;
      if (!flowerColours(state.month)) { say(state.month === 11 || state.month < 2 ? "Nothing would bloom now: the bees are clustered until spring." : "Too early or late in the year for flowers here."); return; }
      const roof = BLD.filter(b => x >= b.x && x <= b.x + b.w).sort((a, b) => a.y - b.y)[0];
      extra.push({ x: Math.max(14, Math.min(W - 14, x)), y: roof ? roof.y : Math.max(150, y), user: true });
      if (extra.length > 6) extra.shift();
      say("Planted. Watch the foragers find it.");
      if (reduce) frame(0, true);
    });
    listeners.push(() => { cv.setAttribute("aria-label", `Illustration: city rooftops with beehives and water towers. ${statusText().when}. ${statusText().doing}`); if (reduce || !raf) frame(0, true); });
    fit();
  }

  // ===================== STATUS + YEAR BAR =====================
  const when = $("#hiveWhen"), doing = $("#hiveDoing"), bar = $("#hiveYear"), nowBtn = $("#hiveNow"), toast = $("#hiveToast");
  let toastT = 0;
  function say(t) { if (!toast) return; toast.textContent = t; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => toast.hidden = true, 2600); }
  if (bar) {
    bar.value = state.month;
    bar.addEventListener("input", () => set(+bar.value, false));
    nowBtn && nowBtn.addEventListener("click", () => set(0, true));
    const ticks = $("#hiveTicks"); if (ticks) ticks.innerHTML = SHORT.map(s => `<span>${s[0]}</span>`).join("");
  }
  listeners.push(() => {
    const s = statusText();
    if (when) when.textContent = s.when;
    if (doing) doing.textContent = s.doing;
    if (bar) { bar.value = state.month; bar.setAttribute("aria-valuetext", YEAR[state.month].m); bar.style.setProperty("--p", (state.month / 11 * 100) + "%"); }
    if (nowBtn) nowBtn.hidden = state.live;
  });
  // Keep the live clock honest while the page is open.
  setInterval(() => { if (state.live) set(0, true); }, 60000);

  // ===================== YEAR IN A CITY HIVE (panel) =====================
  const months = $("#yearMonths"), card = $("#yearCard");
  if (months && card) {
    const thisMonth = live.month;
    months.innerHTML = YEAR.map((y, i) => `<button type="button" role="tab" data-m="${i}" aria-controls="yearCard"><span class="ym-n">${SHORT[i]}</span><span class="ym-bar" style="--a:${Math.max(.06, y.a)}"></span>${i === thisMonth ? '<span class="ym-now">now</span>' : ""}</button>`).join("");
    months.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) set(+b.dataset.m, +b.dataset.m === thisMonth); });
    months.addEventListener("keydown", e => {
      if (!/^Arrow(Left|Right)$/.test(e.key)) return;
      e.preventDefault(); const n = (state.month + (e.key === "ArrowRight" ? 1 : 11)) % 12; set(n, n === thisMonth);
      months.querySelector(`[data-m="${n}"]`).focus();
    });
    listeners.push(() => {
      const y = YEAR[state.month];
      months.querySelectorAll("[data-m]").forEach(b => { const on = +b.dataset.m === state.month; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
      const [label, go, svc] = y.cta;
      const btn = go === "sos" ? `<button type="button" class="cta honey" data-sos>${label}</button>`
        : go === "harvest" ? `<a class="cta honey" href="honey-harvest.html">${label}</a>`
        : `<button type="button" class="cta honey" data-go="${go}">${label}</button>`;
      card.innerHTML = `<div class="yc-head"><h3>${y.m}${state.month === thisMonth ? ' <span class="badge">This month</span>' : ""}</h3><p class="yc-meter" aria-label="Foraging: ${Math.round(y.a * 100)} percent of peak"><span style="width:${Math.max(3, y.a * 100)}%"></span></p></div>
        <dl><div><dt>In the hive</dt><dd>${y.hive}</dd></div><div><dt>In bloom</dt><dd>${y.bloom}</dd></div><div><dt>What we do</dt><dd>${y.we}${y.tip ? " " + y.tip : ""}</dd></div></dl>
        <div class="row">${btn}<button type="button" class="cta alt small" data-go="contact" data-svc="${svc}">Book a visit</button></div>`;
    });
  }

  listeners.forEach(f => f());
  window.KB_HIVE = { set, YEAR };
})();
