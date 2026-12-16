/* King Bee Ai: shared UI for every page (the home page, courses, Honey Harvest, terms, privacy, profile).
   - Swarm SOS: a calm, three-tap triage for "there are bees!". Opened by any [data-sos] element.
   - Finder: "/" or Ctrl+K (Cmd+K), or any [data-finder] button, searches pages, course sections and the hive year.
   - Registers the service worker (sw.js) for fast repeat visits and offline courses.
   It brings its own markup and styles, so a page only needs <script src="kb-ui.js" defer>.
   Health emergencies come first, always. Nothing is sent anywhere until the visitor presses send in their own email app. */
(function () {
  "use strict";
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const style = document.createElement("style");
  style.textContent = `  dialog.sheet{border:0;border-radius:26px;padding:0;max-width:min(680px,calc(100vw - 24px));width:100%;background:var(--paper);color:var(--ink);box-shadow:0 30px 80px rgba(0,0,0,.45)}
  dialog.sheet::backdrop{background:rgba(15,12,8,.6);backdrop-filter:blur(3px)}
  dialog.sheet[open]{animation:sheetIn .22s ease-out}
  @keyframes sheetIn{from{transform:translateY(16px);opacity:0}}
  .sos-head{display:flex;align-items:center;gap:10px;padding:14px 18px;background:var(--ink);color:#fff}
  .sos-head strong{flex:1;font-family:var(--slab);font-size:1.1rem}
  .sos-back,.sheet-x{background:none;border:0;color:#fff;font:inherit;font-size:1rem;cursor:pointer;padding:4px 8px;border-radius:8px}
  .sheet-x{font-size:1.6rem;line-height:1}
  .sos-911{margin:0;padding:12px 20px;background:#fde8e6;color:#5a1510;font-size:.92rem;border-bottom:1px solid #f3c5bf}
  .sos-911 a{color:#8a1c12}
  .sos-body{padding:22px 24px 26px;max-height:70vh;overflow:auto}
  .sos-body h2{font-size:1.6rem}
  .sos-pick{display:grid;gap:10px;margin-top:14px}
  .sos-opt{display:flex;gap:14px;align-items:center;text-align:left;background:var(--wax);border:1px solid var(--line);border-radius:var(--r-m);padding:12px 14px;font:inherit;color:inherit;cursor:pointer}
  .sos-opt:hover{border-color:var(--honey);background:#fff8de}
  .sos-opt svg{flex:none;width:54px;height:54px}
  .sos-opt strong{display:block}.sos-opt small{color:var(--muted);font-size:.9rem}
  .sos-do{padding-left:1.2em}.sos-do li{margin:6px 0}
  .sos-where{display:grid;gap:12px;margin:18px 0}
  .sos-chips{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}
  .sos-chips legend{font-weight:700;margin-bottom:6px;width:100%}
  .sos-chips label{cursor:pointer;position:relative}
  .sos-chips input{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;margin:0}
  .sos-chips span{display:inline-block;border:1px solid var(--line);background:var(--wax);border-radius:999px;padding:7px 13px;font-size:.92rem}
  .sos-chips input:checked+span{background:var(--ink);color:#fff;border-color:var(--ink)}
  .sos-chips input:focus-visible+span{outline:3px solid var(--focus);outline-offset:2px}
  .sos-body .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .sos-body .row small{color:var(--muted);flex:1 1 220px}
  dialog.finder{max-width:min(620px,calc(100vw - 24px));margin-top:12vh}
  .fd-in{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line);color:var(--muted)}
  .fd-in input{flex:1;border:0;background:none;font:inherit;font-size:1.1rem;color:var(--ink);outline:none;padding:6px 0}
  .finder ul{list-style:none;margin:0;padding:6px;max-height:55vh;overflow:auto}
  .finder li{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;cursor:pointer}
  .finder li small{color:var(--muted);white-space:nowrap}
  .finder li[aria-selected="true"]{background:#fff3c9}
  .finder li.none{color:var(--muted);cursor:default}
  .finder kbd{font:inherit;font-size:.72rem;border:1px solid var(--line);border-radius:5px;padding:0 5px;color:var(--muted)}
  .find-btn{display:inline-flex;align-items:center;gap:8px;background:#2a241a;border:1px solid #4a4032;color:#efe5cf;border-radius:999px;padding:8px 10px;cursor:pointer;font:inherit;flex:none}
  .find-btn svg{flex:none;width:18px;height:18px}.find-btn:hover{color:var(--honey);border-color:var(--honey)}
  @media (prefers-reduced-motion:reduce){dialog.sheet[open]{animation:none}}`;
  document.head.appendChild(style);
  function mount(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); const el = t.content.firstChild; document.body.appendChild(el); return el; }
  // The booking form lives on the home page. There we fill it in place; elsewhere we carry the text over.
  function prefill(svc, text, old) {
    if (window.show && document.getElementById("fMsg")) {
      window.show("contact", svc);
      const m = document.getElementById("fMsg"); m.value = text + "\n\n" + m.value.replace(old, "");
      setTimeout(() => { const n = document.getElementById("fName"); n && n.focus(); }, 60);
    } else {
      try { sessionStorage.setItem("kb-prefill", JSON.stringify({ svc, text })); } catch (e) {}
      location.href = "index.html#contact";
    }
  }
  window.KB_PREFILL = prefill;
  let openSos = () => {};

  // ===================== SWARM SOS =====================
  (function () {
  const dlg = mount(`<dialog class="sheet sos" id="sos" aria-labelledby="sosH">
  <div class="sos-head"><button type="button" class="sos-back" hidden>‹ Back</button><strong>Swarm SOS</strong><button type="button" class="sheet-x" data-sos-close aria-label="Close">×</button></div>
  <p class="sos-911"><strong>Someone stung and struggling to breathe, or swelling in the face or throat?</strong> Call 911 now. <a href="protective-equipment/anaphylaxis.html">Signs of a severe reaction</a> · <a href="protective-equipment/first-aid-for-stings.html">First aid for a normal sting</a></p>
  <div class="sos-body"></div></dialog>`);
  const body = dlg.querySelector(".sos-body");
  const ans = {};

  const ICON = {
    swarm: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 10h48" stroke="#6b4b22" stroke-width="4" stroke-linecap="round"/><path d="M32 10c-12 2-16 14-14 24 2 10 8 18 14 20 6-2 12-10 14-20 2-10-2-22-14-24z" fill="#f2b705"/><g fill="#17130c"><circle cx="26" cy="22" r="2"/><circle cx="36" cy="26" r="2"/><circle cx="28" cy="34" r="2"/><circle cx="38" cy="38" r="2"/><circle cx="30" cy="45" r="2"/><circle cx="24" cy="40" r="1.6"/><circle cx="40" cy="30" r="1.6"/></g></svg>',
    wall: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 8h52v48H6z" fill="#8a6a45"/><path d="M6 20h52M6 32h52M6 44h52M22 8v12M42 20v12M22 32v12M42 44v12" stroke="#5b4429" stroke-width="2"/><rect x="28" y="26" width="10" height="8" rx="2" fill="#17130c"/><g fill="#f2b705"><circle cx="46" cy="22" r="2.6"/><circle cx="50" cy="30" r="2.6"/><circle cx="20" cy="28" r="2.6"/></g></svg>',
    wasp: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 6h24" stroke="#6b4b22" stroke-width="4" stroke-linecap="round"/><path d="M32 8c-14 0-20 12-20 24s8 24 20 24 20-12 20-24S46 8 32 8z" fill="#cfc8bb"/><path d="M14 22c10 3 26 3 36 0M13 34c11 3 27 3 38 0M16 46c10 3 22 3 32 0" stroke="#a69e90" stroke-width="2" fill="none"/><circle cx="32" cy="50" r="3" fill="#17130c"/></svg>',
    ground: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M0 38h64v26H0z" fill="#6b4b22"/><path d="M0 38c10-4 20-4 32 0s22 4 32 0" fill="#4f7a3a"/><ellipse cx="22" cy="46" rx="5" ry="3" fill="#17130c"/><ellipse cx="44" cy="52" rx="5" ry="3" fill="#17130c"/><g fill="#f2b705"><circle cx="20" cy="30" r="2.6"/><circle cx="40" cy="24" r="2.6"/><circle cx="48" cy="36" r="2.6"/></g></svg>',
    unsure: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#fce8a6" stroke="#a86400" stroke-width="3"/><path d="M25 26a7 7 0 1 1 10 6c-2 1-3 3-3 5" stroke="#17130c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="32" cy="45" r="2.6" fill="#17130c"/></svg>'
  };

  const STEPS = {
    what: () => `
      <h2 id="sosH">What are you seeing?</h2>
      <p class="sub">Pick the closest one. You can send us photos on the last step.</p>
      <div class="sos-pick">
        ${pick("swarm", "A ball or clump of bees", "Hanging from a branch, fence, car, post or wall, often thousands of bees.")}
        ${pick("wall", "Bees going in and out of a gap", "In a wall, roof, chimney, shed or hollow tree.")}
        ${pick("wasp", "A papery grey nest", "Or smooth, shiny yellow-and-black insects.")}
        ${pick("ground", "Holes in the ground", "Insects flying in and out of the lawn or soil.")}
        ${pick("unsure", "I'm not sure", "Send us a photo and a keeper will tell you.")}
      </div>`,
    swarm: () => `
      <h2 id="sosH">That sounds like a honey bee swarm</h2>
      <p class="lead">Good news: a swarm is usually calm. The bees are full of honey and have no home to defend yet. They are resting while scouts look for a new home, which can take a few hours or a few days.</p>
      <ol class="sos-do">
        <li><strong>Keep people and pets back</strong> about 20 feet, and close nearby windows.</li>
        <li><strong>Don't spray, smoke, hose or knock it down.</strong> That breaks the cluster up and makes bees defensive.</li>
        <li><strong>Take a photo or video</strong> from a safe distance, and one of the access around it.</li>
        <li><strong>Tell us now.</strong> Swarms move on, so sooner is better.</li>
      </ol>
      ${where()}`,
    wall: () => `
      <h2 id="sosH">That sounds like an established colony</h2>
      <p class="lead">Bees that have moved into a wall, roof or tree have built comb inside. This is a bigger job than a swarm: a keeper needs to see where they go in and what's around it before quoting.</p>
      <ol class="sos-do">
        <li><strong>Don't seal the hole.</strong> Trapped bees look for another way out, sometimes indoors.</li>
        <li><strong>Don't spray.</strong> Poisoned comb and honey left in a wall can bring other problems.</li>
        <li><strong>Photograph the entrance</strong> and the wall or roof around it, from a safe distance.</li>
      </ol>
      ${where()}`,
    wasp: () => `
      <h2 id="sosH">That sounds like wasps or hornets</h2>
      <p class="lead">Papery nests and smooth, shiny insects are usually wasps, yellowjackets or hornets. We work with honey bees, so a local pest or wildlife service is the right call for these.</p>
      <p>Honey bees are fuzzy and golden-brown, and they build wax comb, not paper. If you're not sure, send us a photo and we'll tell you what we see.</p>
      <div class="row"><button type="button" class="cta alt" data-sos-step="unsure">Send a photo to check</button><button type="button" class="cta alt" data-sos-close>Close</button></div>`,
    ground: () => `
      <h2 id="sosH">Probably not honey bees</h2>
      <p class="lead">Honey bees don't nest in the ground. Holes in a lawn are usually solitary bees, which are gentle and gone in a few weeks, or yellowjackets, which are wasps and can be defensive.</p>
      <p>Solitary bees are good pollinators and are best left alone. For yellowjackets, call a local pest service. If you're not sure, send us a photo.</p>
      <div class="row"><button type="button" class="cta alt" data-sos-step="unsure">Send a photo to check</button><button type="button" class="cta alt" data-sos-close>Close</button></div>`,
    unsure: () => `
      <h2 id="sosH">Send us a photo</h2>
      <p class="lead">A keeper can usually tell from a clear photo or a short video. Stay back about 20 feet while you take it, and don't disturb them.</p>
      ${where()}`
  };

  function pick(id, t, d) {
    return `<button type="button" class="sos-opt" data-sos-step="${id}">${ICON[id]}<span><strong>${t}</strong><small>${d}</small></span></button>`;
  }
  function where() {
    const chip = (name, opts) => `<fieldset class="sos-chips"><legend>${name}</legend>${opts.map(o => `<label><input type="radio" name="${name}" value="${o}"><span>${o}</span></label>`).join("")}</fieldset>`;
    return `<div class="sos-where">
      ${chip("Where is it?", ["Tree or bush", "Fence or post", "Car or bike", "Wall or roof", "Inside a building", "Somewhere else"])}
      ${chip("How high?", ["Within reach", "Ladder height", "Second floor or higher"])}
      ${chip("Since when?", ["Under an hour", "Today", "A few days", "Weeks or more"])}
      </div>
      <div class="row"><button type="button" class="cta honey" data-sos-send>Send it to a keeper</button><small>Opens the booking form with all of this filled in. You add your name, address and photos there.</small></div>`;
  }

  let stack = [];
  function go(step, push = true) {
    if (push) stack.push(step);
    ans.kind = step === "what" ? ans.kind : step;
    body.innerHTML = STEPS[step]();
    dlg.querySelector(".sos-back").hidden = stack.length < 2;
    body.scrollTop = 0;
    const h = body.querySelector("h2"); h && (h.tabIndex = -1, h.focus({ preventScroll: true }));
  }
  openSos = open;
  function open() {
    stack = []; go("what");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function close() { dlg.close ? dlg.close() : dlg.removeAttribute("open"); }

  document.addEventListener("click", e => {
    const t = e.target.closest("[data-sos]"); if (t) { e.preventDefault(); e.stopPropagation(); open(); }
  }, true);
  dlg.addEventListener("click", e => {
    if (e.target === dlg) return close();                       // click on the backdrop
    const s = e.target.closest("[data-sos-step]"); if (s) return go(s.dataset.sosStep);
    if (e.target.closest("[data-sos-close]")) return close();
    if (e.target.closest(".sos-back")) { stack.pop(); return go(stack[stack.length - 1] || "what", false); }
    if (e.target.closest("[data-sos-send]")) {
      const got = [...body.querySelectorAll("input:checked")].map(i => `${i.name} ${i.value}`);
      const kind = { swarm: "Looks like a swarm (a clump of bees)", wall: "Bees going in and out of a gap (established colony?)", unsure: "Not sure what it is: photos attached" }[ans.kind] || "";
      close();
      prefill("Swarm Removal", ["Swarm SOS", kind, ...got].filter(Boolean).join("\n"), /^Swarm SOS[\s\S]*?\n\n/);
    }
  });
  })();

  // ===================== FINDER =====================
  (function () {
  const dlg = mount(`<dialog class="sheet finder" id="finder" aria-label="Search the site">
  <div class="fd-in"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  <input type="search" placeholder="Search services, courses, the hive year…" aria-label="Search the site" role="combobox" aria-expanded="true" aria-controls="fdList" autocomplete="off"><kbd>Esc</kbd></div>
  <ul id="fdList" role="listbox"></ul></dialog>`);
  const input = dlg.querySelector("input"), list = dlg.querySelector("ul");
  let items = null, hits = [], sel = 0;

  const titleCase = s => s.replace(/-/g, " ").replace(/^./, c => c.toUpperCase());
  function base() {
    const tabs = [["Home", "home"], ["Hive Installs", "installs"], ["Maintenance", "maintenance"], ["Swarm Removal", "swarm"], ["Bee-Better Education", "education"], ["Store", "store"], ["About Us", "about"], ["Contact", "contact"]]
      .map(([t, go]) => ({ t, k: "Page", go })).concat([{ t: "Honey Harvest", k: "Page", href: "honey-harvest.html" }]);
    const extra = [
      { t: "Swarm SOS: there are bees, what do I do?", k: "Help now", sos: true, w: "swarm bees emergency help cluster wall wasp hornet" },
      { t: "Hive Fit: could my space host a hive?", k: "Tool", fit: true, w: "rooftop backyard balcony install space check quiz" },
      { t: "Sting first aid", k: "Help now", href: "protective-equipment/first-aid-for-stings.html", w: "stung sting help" },
      { t: "Signs of a severe allergic reaction (anaphylaxis)", k: "Help now", href: "protective-equipment/anaphylaxis.html", w: "allergy allergic breathing swelling 911" },
      { t: "Book a visit", k: "Page", go: "contact", w: "contact email quote price booking" },
      { t: "Privacy", k: "Page", href: "privacy.html" }, { t: "Terms", k: "Page", href: "terms.html" },
      { t: "Your profile and progress", k: "Page", href: "profile.html", w: "login account sign in certificate" }];
    const months = (window.KB_HIVE ? window.KB_HIVE.YEAR : MONTHS.map(m => ({ m, hive: "", bloom: "", we: "" }))).map((y, i) => ({ t: `${y.m} in the hive`, k: "Hive year", month: i, w: `${y.hive} ${y.bloom} ${y.we}` }));
    return tabs.concat(extra, months);
  }
  async function build() {
    items = base();
    const names = {};
    (typeof PROGRAMS !== "undefined" ? PROGRAMS : []).forEach(p => names[p.id] = p.name);
    ((window.KB_CART && window.KB_CART.catalog) || []).forEach(c => names[c.id] = c.name);
    try {
      const xml = await (await fetch("sitemap.xml")).text();
      [...xml.matchAll(/<loc>[^<]*\/King-Bee-Ai\/([^<]*)<\/loc>/g)].map(m => m[1]).forEach(path => {
        if (!path || /^(honey-harvest|privacy|terms|profile)\.html$/.test(path)) return;
        const mm = path.match(/^([a-z-]+)(?:\/([a-z0-9-]+))?\.html$/); if (!mm) return;
        const course = names[mm[1]] || titleCase(mm[1]);
        if (!mm[2]) items.push({ t: course, k: "Course", href: path });
        else if (!/^(certificate|quiz|index)$/.test(mm[2])) items.push({ t: titleCase(mm[2]), k: course, href: path });
      });
    } catch (e) { /* offline: the page's own items still work */ }
  }
  const norm = s => (s || "").toLowerCase();
  function score(it, q) {
    const t = norm(it.t), k = norm(it.k), w = norm(it.w);
    let s = 0;
    for (const word of q.split(/\s+/).filter(Boolean)) {
      if (t.startsWith(word)) s += 6; else if (t.includes(" " + word)) s += 4; else if (t.includes(word)) s += 3;
      else if (k.includes(word)) s += 2; else if (w.includes(word)) s += 1; else return 0;
    }
    return s;
  }
  function render() {
    const q = norm(input.value.trim());
    hits = q ? items.map(it => [score(it, q), it]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 12).map(x => x[1])
      : items.filter(it => it.k === "Help now" || it.fit || it.k === "Course").slice(0, 10);
    sel = Math.min(sel, Math.max(0, hits.length - 1));
    list.innerHTML = hits.length ? hits.map((it, i) => `<li role="option" id="fd${i}" aria-selected="${i === sel}" data-i="${i}"><span>${it.t.replace(/</g, "&lt;")}</span><small>${it.k}</small></li>`).join("")
      : `<li class="none">Nothing found. Try "swarm", "varroa" or "rooftop".</li>`;
    input.setAttribute("aria-activedescendant", hits.length ? "fd" + sel : "");
  }
  function choose(it) {
    if (!it) return;
    dlg.close();
    if (it.sos) return openSos();
    if (!window.show) { location.href = it.href || (it.fit ? "index.html#installs" : it.month != null ? "index.html?month=" + it.month : "index.html#" + it.go); return; }
    if (it.fit) { window.show("installs"); return setTimeout(() => document.querySelector("[data-hive-fit]")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); }
    if (it.month != null) { window.show("home", null, false); window.KB_HIVE.set(it.month, false); return setTimeout(() => document.getElementById("hiveYearSec")?.scrollIntoView({ behavior: "smooth" }), 60); }
    if (it.go) return window.show(it.go);
    if (it.href) location.href = it.href;
  }
  function open() {
    // Open at once so no keystroke is lost; course sections join the list when the sitemap arrives.
    if (!items) { items = base(); build().then(render); }
    input.value = ""; sel = 0; render();
    dlg.showModal(); input.focus();
  }
  input.addEventListener("input", () => { sel = 0; render(); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { sel = Math.min(hits.length - 1, sel + 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); render(); e.preventDefault(); }
    else if (e.key === "Enter") { choose(hits[sel]); e.preventDefault(); }
  });
  list.addEventListener("click", e => { const li = e.target.closest("[data-i]"); if (li) choose(hits[+li.dataset.i]); });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener("keydown", e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); dlg.open ? dlg.close() : open(); }
  });
  document.querySelectorAll("[data-finder]").forEach(b => b.addEventListener("click", open));
  })();

  // ===================== SERVICE WORKER =====================
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    addEventListener("load", () => navigator.serviceWorker.register(new URL("sw.js", document.baseURI)).catch(() => {}));
  }
})();
