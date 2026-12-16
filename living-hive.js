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
  // Three painted depth planes (far skyline, mid blocks, near rooftops) are drawn once into their own
  // canvases; only bees, flowers, hive glow and the tower's beacon are redrawn each frame. On a mouse,
  // the planes drift a few pixels apart for depth (CSS transforms, so it costs the CPU nothing).
  const cv = $("#livingHive");
  if (cv) {
    let g = cv.getContext("2d");
    const mk = (cls) => { const c = document.createElement("canvas"); c.className = "hive-bg " + cls; c.setAttribute("aria-hidden", "true"); cv.before(c); return c; };
    const planes = [mk("far"), mk("mid"), mk("near")];
    let layerKey = "", lastDraw = 0, idle = false;
    const Hh = 420;
    let W = 560, scale = 1, dpr = 1, wide = false;
    let FAR = [], MID = [], BLD = [], WIN = [], HIVES = [], PLANTERS = [], TOWERS = [], VENTS = [], ESCAPES = [], SPIRE = null;
    let extra = []; // flowers the visitor plants by tapping

    function build() {
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      FAR = []; MID = []; BLD = []; WIN = []; HIVES = []; PLANTERS = []; TOWERS = []; VENTS = []; ESCAPES = [];
      // far skyline: thin towers in the haze, one setback tower with a spire
      for (let x = -20; x < W; x += 18 + rnd() * 34) FAR.push({ x, w: 16 + rnd() * 30, h: 120 + rnd() * 150 + (rnd() < .15 ? 60 : 0) });
      const sx = W * (wide ? .83 : .7);
      SPIRE = { x: sx, base: Hh - 300 };
      // mid blocks
      for (let x = -30; x < W; ) { const w = 50 + rnd() * 60; MID.push({ x, w, h: 150 + rnd() * 120, tank: rnd() < .3 }); x += w - 6; }
      // near rooftops: low under the headline on wide screens, taller to the right
      let x = -10;
      while (x < W) {
        const w = 80 + rnd() * 70, f = x / W;
        const tall = wide ? (f < .5 ? 60 + rnd() * 60 : 130 + rnd() * 150) : 100 + rnd() * 150;
        const tone = ["#3b2a22", "#2f251d", "#45302a", "#2a2420"][BLD.length % 4];
        BLD.push({ x, y: Hh - tall, w, tone, brick: rnd() < .6 });
        x += w + 2 + rnd() * 8;
      }
      BLD.forEach((b, bi) => {
        const cols = Math.max(2, Math.floor((b.w - 20) / 22)), gap = (b.w - 20) / cols;
        for (let y = b.y + 22; y < Hh - 14; y += 28) for (let c = 0; c < cols; c++) WIN.push({ x: b.x + 10 + c * gap + (gap - 11) / 2, y, k: rnd(), cool: rnd() < .12 });
        if (bi % 3 === 1 && b.w > 95) ESCAPES.push({ x: b.x + b.w * .25, w: b.w * .5, y0: b.y + 30 });
      });
      const zone = BLD.filter(b => (b.x + b.w / 2) > (wide ? W * .52 : 0) && b.x > 8 && b.x + b.w < W - 8);
      zone.forEach((b, n) => {
        const cx = b.x + b.w / 2;
        if (n % 2 === 0 && HIVES.length < 4) { HIVES.push({ x: cx - 14, y: b.y }); PLANTERS.push({ x: cx + 26, y: b.y }); }
        else { TOWERS.push({ x: cx + 10, y: b.y }); PLANTERS.push({ x: cx - 22, y: b.y }); VENTS.push({ x: b.x + 10, y: b.y }); }
      });
      if (!HIVES.length) HIVES.push({ x: W * .7, y: BLD[0].y });
    }
    function fit() {
      const w = cv.clientWidth || 560, h = cv.clientHeight || 420;
      dpr = Math.min(2, devicePixelRatio || 1);
      scale = h / Hh; W = w / scale; wide = w > 900;
      [cv, ...planes].forEach(c => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      layerKey = ""; build(); frame(0, true);
    }

    // Skies stay dark enough for the white headline. [top, horizon, haze for distant buildings]
    const SKY = { night: ["#0a0912", "#1d1622", "#241d2b"], dawn: ["#1f1a33", "#8a4a2e", "#4a3340"], day: ["#16283a", "#5d5a48", "#3b4450"], dusk: ["#24152a", "#9a4a1f", "#4d2f35"] };
    function flowerColours(m) {
      if (m >= 2 && m <= 4) return ["#f7c6d9", "#ffe066", "#fff4f8"];
      if (m >= 5 && m <= 6) return ["#ffffff", "#c9a6ff", "#ffe9a8"];
      if (m >= 7 && m <= 9) return ["#ffd21f", "#b48cff", "#ffcf3f"];
      return null;
    }
    const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };

    function paintFar(c, m, h, ph) {
      const sky = SKY[ph], gr = c.createLinearGradient(0, 0, 0, Hh);
      gr.addColorStop(0, sky[0]); gr.addColorStop(.75, sky[1]); gr.addColorStop(1, sky[1]);
      c.fillStyle = gr; c.fillRect(0, 0, W, Hh);
      if (ph === "night") for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,210,${.15 + ((i * 37) % 10) / 22})`; c.fillRect((i * 197.3) % W, (i * 53.7) % 230, 1.3, 1.3); }
      // sun or moon on an arc
      const r = RISE[m], s = SET[m], day = ph !== "night";
      const u = day ? (h - r + .7) / (s - r + 1.4) : ((h - s - .7 + 24) % 24) / (24 - (s - r) - 1.4);
      const cx = W * .45 + u * (W * .5), cy = 210 - Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * 160;
      const halo = c.createRadialGradient(cx, cy, 4, cx, cy, day ? 140 : 70);
      halo.addColorStop(0, day ? "rgba(255,200,80,.35)" : "rgba(255,244,214,.16)"); halo.addColorStop(1, "rgba(255,200,80,0)");
      c.fillStyle = halo; c.fillRect(cx - 160, cy - 160, 320, 320);
      c.beginPath(); c.arc(cx, cy, day ? 22 : 15, 0, 6.29); c.fillStyle = day ? "#ffd66b" : "#f3ead2"; c.fill();
      if (!day) { c.beginPath(); c.arc(cx + 6, cy - 4, 13, 0, 6.29); c.fillStyle = mix(sky[0], sky[1], cy / Hh * .8); c.fill(); }
      // light haze over the horizon: the city's own glow at night, the low sun at dawn and dusk
      const glow = c.createLinearGradient(0, Hh * .45, 0, Hh);
      glow.addColorStop(0, "rgba(255,170,60,0)"); glow.addColorStop(1, ph === "night" ? "rgba(255,150,60,.22)" : ph === "day" ? "rgba(255,220,150,.10)" : "rgba(255,120,40,.28)");
      c.fillStyle = glow; c.fillRect(0, Hh * .45, W, Hh * .55);
      // far skyline in the haze
      c.fillStyle = mix(sky[2], sky[1], .25);
      FAR.forEach(b => c.fillRect(b.x, Hh - b.h, b.w, b.h));
      // the setback tower with its spire
      const t = SPIRE, tiers = [[70, 300], [52, 340], [36, 372], [22, 396]];
      tiers.forEach(([w, top]) => c.fillRect(t.x - w / 2, Hh - top, w, top));
      c.beginPath(); c.moveTo(t.x - 9, Hh - 396); c.lineTo(t.x, Hh - 430 < 0 ? 4 : Hh - 440); c.lineTo(t.x + 9, Hh - 396); c.fill();
      if (ph !== "day") { c.fillStyle = "rgba(255,210,120,.25)"; for (let y = Hh - 290; y < Hh; y += 9) for (let x = t.x - 30; x < t.x + 30; x += 7) if (((x * 7 + y * 3) | 0) % 5 === 0) c.fillRect(x, y, 2, 3); }
    }
    function paintMid(c, ph) {
      const sky = SKY[ph], tone = mix(sky[2], "#1a1410", .55);
      MID.forEach(b => {
        c.fillStyle = tone; c.fillRect(b.x, Hh - b.h, b.w, b.h);
        c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(b.x + b.w - 6, Hh - b.h, 6, b.h);
        if (b.tank) { const x = b.x + b.w * .6, y = Hh - b.h; c.fillStyle = tone; c.fillRect(x - 8, y - 22, 16, 16); c.beginPath(); c.moveTo(x - 10, y - 22); c.lineTo(x, y - 30); c.lineTo(x + 10, y - 22); c.fill(); c.fillRect(x - 7, y - 6, 2, 6); c.fillRect(x + 5, y - 6, 2, 6); }
        const lit = ph === "night" ? .35 : ph === "day" ? 0 : .2;
        for (let y = Hh - b.h + 14; y < Hh; y += 18) for (let x = b.x + 6; x < b.x + b.w - 8; x += 12) if (((x * 13 + y * 7) | 0) % 9 / 9 < lit) { c.fillStyle = "rgba(255,200,110,.55)"; c.fillRect(x, y, 5, 7); }
      });
      // a soft band of haze in front of the mid blocks
      const hz = c.createLinearGradient(0, Hh * .55, 0, Hh); hz.addColorStop(0, "rgba(0,0,0,0)"); hz.addColorStop(1, "rgba(10,8,6,.35)");
      c.fillStyle = hz; c.fillRect(0, Hh * .55, W, Hh * .45);
    }
    function hiveBody(c, hx, hy) {
      // a Langstroth hive on a stand: brood box, a honey super, a telescoping lid
      const x = hx - 20, y = hy - 40;
      c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x - 6, hy - 2, 54, 3);                       // shadow on the roof
      c.fillStyle = "#6b4b22"; c.fillRect(x + 2, hy - 8, 3, 8); c.fillRect(x + 35, hy - 8, 3, 8); c.fillRect(x - 2, hy - 10, 44, 3); // stand
      c.fillStyle = "#e9a90a"; c.fillRect(x, y + 14, 40, 18);                                   // brood box
      c.fillStyle = "#f6c133"; c.fillRect(x, y + 3, 40, 11);                                    // honey super
      c.fillStyle = "#fff0bf"; c.fillRect(x - 3, y - 3, 46, 6);                                 // lid
      c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x, y + 13, 40, 1.5); c.fillRect(x - 3, y + 3, 46, 1.2);
      c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x + 6, y + 21, 8, 2.5); c.fillRect(x + 26, y + 21, 8, 2.5); c.fillRect(x + 6, y + 7, 8, 2); c.fillRect(x + 26, y + 7, 8, 2); // handholds
      c.fillStyle = "#17130c"; c.fillRect(x + 13, y + 29, 14, 3);                               // entrance
      c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(x, y + 3, 2, 29);                       // rim light
    }
    function paintNear(c, m, ph) {
      const lit = ph === "night" ? .5 : ph === "day" ? .06 : .3;
      BLD.forEach(b => {
        c.fillStyle = b.tone; c.fillRect(b.x, b.y, b.w, Hh - b.y);
        if (b.brick) { c.fillStyle = "rgba(0,0,0,.12)"; for (let y = b.y + 8; y < Hh; y += 5) c.fillRect(b.x, y, b.w, 1); }
        c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(b.x + b.w - 8, b.y, 8, Hh - b.y);           // shaded side
        c.fillStyle = mix(b.tone, "#ffffff", .12); c.fillRect(b.x - 2, b.y - 4, b.w + 4, 5);     // parapet / cornice
        c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(b.x, b.y + 1, b.w, 3);
        if (ph === "day" || ph === "dusk") { c.fillStyle = ph === "day" ? "rgba(255,220,150,.10)" : "rgba(255,140,60,.16)"; c.fillRect(b.x, b.y, 3, Hh - b.y); }
      });
      WIN.forEach(w => {
        const on = w.k < lit;
        c.fillStyle = on ? (w.cool ? "#9fc4ff" : "#ffcf6b") : "#1d1813"; c.fillRect(w.x, w.y, 11, 15);
        if (on) { c.fillStyle = w.cool ? "rgba(159,196,255,.12)" : "rgba(255,190,80,.12)"; c.fillRect(w.x - 4, w.y - 3, 19, 21); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(w.x + 5, w.y, 1.2, 15); }
        c.fillStyle = "rgba(255,255,255,.07)"; c.fillRect(w.x - 1, w.y + 15, 13, 2);              // sill
      });
      // fire escapes
      c.strokeStyle = "#120e0a"; c.lineWidth = 1.4;
      ESCAPES.forEach(e => { for (let y = e.y0; y < Hh - 20; y += 56) {
        c.beginPath(); c.moveTo(e.x, y); c.lineTo(e.x + e.w, y); c.moveTo(e.x, y - 8); c.lineTo(e.x + e.w, y - 8);
        for (let x = e.x; x <= e.x + e.w; x += 6) { c.moveTo(x, y); c.lineTo(x, y - 8); }
        c.moveTo(e.x + 4, y); c.lineTo(e.x + e.w - 4, y + 48); c.stroke(); } });
      // roof vents and water towers
      VENTS.forEach(v => { c.fillStyle = "#4a3d30"; c.fillRect(v.x, v.y - 12, 18, 12); c.fillStyle = "#2b231b"; c.fillRect(v.x + 3, v.y - 9, 12, 2); c.fillRect(v.x + 3, v.y - 5, 12, 2); });
      TOWERS.forEach(t => {
        c.strokeStyle = "#3a2c1e"; c.lineWidth = 2; c.beginPath();
        c.moveTo(t.x - 11, t.y - 14); c.lineTo(t.x - 13, t.y); c.moveTo(t.x + 11, t.y - 14); c.lineTo(t.x + 13, t.y); c.moveTo(t.x - 12, t.y - 7); c.lineTo(t.x + 12, t.y - 7); c.stroke();
        c.fillStyle = "#7a5a3a"; c.fillRect(t.x - 13, t.y - 44, 26, 30);
        c.fillStyle = "rgba(0,0,0,.22)"; for (let x = t.x - 11; x < t.x + 13; x += 4) c.fillRect(x, t.y - 44, 1, 30);
        c.fillStyle = "#2b2118"; c.fillRect(t.x - 14, t.y - 36, 28, 2); c.fillRect(t.x - 14, t.y - 24, 28, 2);
        c.fillStyle = "#4a3828"; c.beginPath(); c.moveTo(t.x - 16, t.y - 44); c.lineTo(t.x, t.y - 60); c.lineTo(t.x + 16, t.y - 44); c.fill();
        c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(t.x + 6, t.y - 44, 7, 30);
      });
      PLANTERS.forEach(p => { c.fillStyle = "#5b4a30"; c.fillRect(p.x - 14, p.y - 8, 28, 8); c.fillStyle = "#3d3020"; c.fillRect(p.x - 14, p.y - 8, 28, 2); });
      HIVES.forEach(hv => hiveBody(c, hv.x, hv.y));
      if (wide) { const fade = c.createLinearGradient(0, 0, W * .6, 0); fade.addColorStop(0, "rgba(12,10,8,.8)"); fade.addColorStop(.7, "rgba(12,10,8,.38)"); fade.addColorStop(1, "rgba(12,10,8,0)"); c.fillStyle = fade; c.fillRect(0, 0, W * .6, Hh); }
    }

    // Bees fly hive to flower and back on a looping curve, with a short wing-blur trail.
    const BEES = [];
    for (let i = 0; i < 80; i++) BEES.push({ t: Math.random(), sp: .12 + Math.random() * .18, from: i % 4, to: i % 6, w: Math.random() * 6.28, on: false });
    function beeAt(b, i, T) {
      const hv = HIVES[b.from % HIVES.length], fl = targets[b.to % targets.length];
      const v = b.t < .5 ? b.t * 2 : (1 - b.t) * 2, e = v * v * (3 - 2 * v);
      const ax = hv.x, ay = hv.y - 10, bx = fl.x, by = fl.y - 14;
      const lift = Math.sin(Math.PI * e) * (40 + (i % 5) * 9);
      return [ax + (bx - ax) * e + Math.sin(T * 9 + b.w) * 2.2, ay + (by - ay) * e - lift + Math.cos(T * 11 + b.w) * 1.8];
    }
    let targets = [];

    let raf = 0, last = 0, T = 0;
    function frame(now, once) {
      if (!once && now - lastDraw < (idle ? 120 : 32)) { raf = requestAnimationFrame(frame); return; }
      lastDraw = now || 0;
      const dt = Math.min(.05, ((now || 0) - last) / 1000 || 0); last = now || 0; T += dt;
      const m = state.month, h = state.hour, ph = phase(m, h), k = scale * dpr;
      const key = [ph, m, Math.round(h * 4), W | 0, cv.width, cv.height].join();
      if (key !== layerKey) {
        layerKey = key;
        const [fc, mc, nc] = planes.map(p => { const c = p.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, p.width, p.height); c.setTransform(k, 0, 0, k, 0, 0); return c; });
        paintFar(fc, m, h, ph); paintMid(mc, ph); paintNear(nc, m, ph);
      }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, 0);
      // the tower's red beacon
      if (ph !== "day" && SPIRE) { const on = (T % 2) < .9; g.fillStyle = on ? "rgba(255,60,40,.95)" : "rgba(255,60,40,.25)"; g.beginPath(); g.arc(SPIRE.x, Math.max(6, Hh - 440), 2.2, 0, 6.29); g.fill(); }
      // flowers
      const fc = flowerColours(m);
      targets = PLANTERS.concat(extra);
      if (fc) targets.forEach((p, i) => { for (let j = 0; j < 5; j++) {
        const fx = p.x - 11 + j * 5.5, fy = p.y - 12 - (j % 2) * 5 + Math.sin(T * 2 + i + j) * .7;
        g.strokeStyle = "#4f7a3a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(fx, p.y - 7); g.lineTo(fx, fy); g.stroke();
        g.fillStyle = fc[(i + j) % fc.length]; g.beginPath(); g.arc(fx, fy, p.user ? 3.6 : 2.8, 0, 6.29); g.fill();
        g.fillStyle = "#c98d00"; g.beginPath(); g.arc(fx, fy, 1, 0, 6.29); g.fill(); } });
      // hives glow with the winter cluster's heat, and warmly at night
      const winter = YEAR[m].a < .05;
      if (winter || ph === "night") { g.globalCompositeOperation = "lighter"; HIVES.forEach((hv, i) => {
        const a = winter ? .26 + .1 * Math.sin(T * 1.3 + i) : .12;
        const rg = g.createRadialGradient(hv.x, hv.y - 18, 2, hv.x, hv.y - 18, 58);
        rg.addColorStop(0, `rgba(242,183,5,${a})`); rg.addColorStop(1, "rgba(242,183,5,0)");
        g.fillStyle = rg; g.fillRect(hv.x - 60, hv.y - 78, 120, 120); }); g.globalCompositeOperation = "source-over"; }
      // bees
      const act = activity(m, h), n = Math.round(act * BEES.length);
      idle = n === 0 && !fc;
      for (let i = 0; i < n; i++) {
        const b = BEES[i];
        if (!b.on) { b.on = true; b.t = Math.random(); }
        b.t += dt * b.sp * .5; if (b.t > 1) { b.t -= 1; b.from = (b.from + 1) % HIVES.length; b.to = (Math.random() * targets.length) | 0; }
        const [x, y] = beeAt(b, i, T), [px, py] = beeAt({ ...b, t: b.t - .012 }, i, T - .05);
        g.strokeStyle = "rgba(255,214,90,.28)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
        g.fillStyle = "rgba(235,245,255,.6)"; g.beginPath(); g.ellipse(x - 1, y - 3.2, 2.6, 1.5, -.3, 0, 6.29); g.fill();
        g.fillStyle = "#f2b705"; g.beginPath(); g.ellipse(x, y, 3.3, 2.3, 0, 0, 6.29); g.fill();
        g.fillStyle = "#17130c"; g.fillRect(x - .6, y - 2.2, 1.2, 4.4);
      }
      for (let i = n; i < BEES.length; i++) BEES[i].on = false;
      if (!once && !reduce) raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    let onScreen = true;
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; onScreen && !document.hidden ? start() : stop(); }).observe(cv);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : onScreen && start());
    new ResizeObserver(fit).observe(cv);

    // Depth: on a mouse, the planes drift apart a little as the pointer moves.
    if (!reduce && matchMedia("(pointer:fine)").matches) {
      const hero = cv.closest(".hero") || cv.parentNode; let px = 0, py = 0, pend = false;
      hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5;
        if (!pend) { pend = true; requestAnimationFrame(() => { pend = false;
          [[planes[0], 4], [planes[1], 9], [planes[2], 16], [cv, 16]].forEach(([c, d]) => c.style.transform = `translate3d(${(-px * d).toFixed(1)}px,${(-py * d * .4).toFixed(1)}px,0) scale(1.02)`); }); } });
    }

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
    listeners.push(() => { cv.setAttribute("aria-label", `Illustration: New York rooftops with beehives, water towers and a distant skyline. ${statusText().when}. ${statusText().doing}`); if (reduce || !raf) frame(0, true); });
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
      card.innerHTML = `<div class="yc-head"><h3>${y.m}${state.month === thisMonth ? ' <span class="badge">This month</span>' : ""}</h3><p class="yc-meter" role="img" aria-label="Foraging: ${Math.round(y.a * 100)} percent of peak"><span style="width:${Math.max(3, y.a * 100)}%"></span></p></div>
        <dl><div><dt>In the hive</dt><dd>${y.hive}</dd></div><div><dt>In bloom</dt><dd>${y.bloom}</dd></div><div><dt>What we do</dt><dd>${y.we}${y.tip ? " " + y.tip : ""}</dd></div></dl>
        <div class="row">${btn}<button type="button" class="cta alt small" data-go="contact" data-svc="${svc}">Book a visit</button></div>`;
    });
  }

  listeners.forEach(f => f());
  window.KB_HIVE = { set, YEAR };
})();
