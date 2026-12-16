/* King Bee Ai: Swarm SOS.
   A calm, three-tap triage for "there are bees!": is it honey bees, what to do right now,
   and a booking that arrives already filled in. Opened by any [data-sos] button.
   Health emergencies come first, always. Nothing is sent until the visitor presses send in their own email app. */
(function () {
  "use strict";
  const dlg = document.getElementById("sos");
  if (!dlg) return;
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
      window.show && window.show("contact", "Swarm Removal");
      const m = document.getElementById("fMsg");
      if (m) m.value = ["Swarm SOS", kind, ...got].filter(Boolean).join("\n") + "\n\n" + m.value.replace(/^Swarm SOS[\s\S]*?\n\n/, "");
      setTimeout(() => { const n = document.getElementById("fName"); n && n.focus(); }, 60);
    }
  });
})();
