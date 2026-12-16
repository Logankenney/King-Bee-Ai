/* King Bee Ai: Finder.
   Press "/" or Ctrl+K (Cmd+K on a Mac), or the search button, and type: services, every course
   section, the month-by-month hive year, Swarm SOS and Hive Fit, all in one list.
   The index is built in the browser from the page itself and sitemap.xml. Nothing leaves the page. */
(function () {
  "use strict";
  const dlg = document.getElementById("finder");
  if (!dlg) return;
  const input = dlg.querySelector("input"), list = dlg.querySelector("ul");
  let items = null, hits = [], sel = 0;

  const titleCase = s => s.replace(/-/g, " ").replace(/^./, c => c.toUpperCase());
  function base() {
    const tabs = [...document.querySelectorAll("nav.main [data-tab], nav.main a[href]")].map(b => ({
      t: b.textContent.trim(), k: "Page", go: b.dataset.tab, href: b.getAttribute("href") }));
    const extra = [
      { t: "Swarm SOS: there are bees, what do I do?", k: "Help now", sos: true, w: "swarm bees emergency help cluster wall wasp hornet" },
      { t: "Hive Fit: could my space host a hive?", k: "Tool", fit: true, w: "rooftop backyard balcony install space check quiz" },
      { t: "Sting first aid", k: "Help now", href: "protective-equipment/first-aid-for-stings.html", w: "stung sting help" },
      { t: "Signs of a severe allergic reaction (anaphylaxis)", k: "Help now", href: "protective-equipment/anaphylaxis.html", w: "allergy allergic breathing swelling 911" },
      { t: "Book a visit", k: "Page", go: "contact", w: "contact email quote price booking" },
      { t: "Privacy", k: "Page", href: "privacy.html" }, { t: "Terms", k: "Page", href: "terms.html" },
      { t: "Your profile and progress", k: "Page", href: "profile.html", w: "login account sign in certificate" }];
    const months = (window.KB_HIVE ? window.KB_HIVE.YEAR : []).map((y, i) => ({ t: `${y.m} in the hive`, k: "Hive year", month: i, w: `${y.hive} ${y.bloom} ${y.we}` }));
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
    if (it.sos) return document.querySelector("[data-sos]")?.click();
    if (it.fit) { window.show("installs"); return setTimeout(() => document.querySelector("[data-hive-fit]")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60); }
    if (it.month != null) { window.show && window.show("home", null, false); window.KB_HIVE.set(it.month, false); return setTimeout(() => document.getElementById("hiveYearSec")?.scrollIntoView({ behavior: "smooth" }), 60); }
    if (it.go && window.show) return window.show(it.go);
    if (it.href) location.href = it.href;
  }
  async function open() {
    if (!items) await build();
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
