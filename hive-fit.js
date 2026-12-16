/* King Bee Ai: Hive Fit.
   Six quick questions about a rooftop, yard or balcony, and an honest read on what a keeper
   will look at, with the answers carried into the booking form. A guide, not a survey:
   the site survey on the day decides. Renders into every [data-hive-fit] element. */
(function () {
  "use strict";
  const Q = [
    { k: "Spot", q: "Where would the hive go?", o: [
      ["Rooftop", 0, "We check the roof can take the weight, how wind hits it, and that the building allows hives."],
      ["Backyard", 0, ""],
      ["Balcony or terrace", 1, "Balconies can work for one hive. We look at the space, the neighbours on each side and how bees will fly out."],
      ["School, office or community ground", 0, "Shared grounds go well with a fenced or raised spot and a plan for the people who use them."]] },
    { k: "Sun", q: "How much sun does the spot get?", o: [
      ["Morning sun", 0, ""], ["Sun most of the day", 0, "Full sun is fine; in high summer the bees may want some afternoon shade or ventilation."],
      ["Mostly shade", 2, "Bees do best with morning sun. A shady hive is damper and slower, so we may suggest another spot."]] },
    { k: "Access", q: "How do you get there?", o: [
      ["Ground level or an elevator", 0, ""], ["Stairs, or a roof hatch with a ladder", 1, "Full honey boxes are heavy, so we plan a safe way to carry them in and out."],
      ["Only a fire escape or outside ladder", 2, "Carrying hives and honey over a fire escape isn't safe. We'd look for another route or another spot."]] },
    { k: "People nearby", q: "How often are people within about 15 feet of it?", o: [
      ["Rarely", 0, ""], ["Sometimes: a path or a door", 1, "We face the entrance away from the path, or use a screen or hedge so the bees fly up and over heads."],
      ["Often: an entrance, seating or play area", 2, "Busy spots need a different place or a tall barrier. We'll look at options on the survey."]] },
    { k: "Wind", q: "How windy is it?", o: [
      ["Sheltered", 0, ""], ["Some wind", 0, "We strap the hive down and turn the entrance away from the wind."],
      ["Very exposed: high roof or corner", 1, "Wind costs a colony heat in winter. A windbreak and strapping make an exposed roof workable."]] },
    { k: "Allergies", q: "Does anyone close by have a known bee-sting allergy?", o: [
      ["No", 0, ""], ["Not sure", 1, "Worth asking the people who live or work right beside the spot before the survey."],
      ["Yes", 2, "Please talk with them before booking. A keeper will plan the spot around them, and their say matters."]] }
  ];
  const VERDICT = [
    [0, "Looks promising", "Nothing here stands in the way. The survey checks the details and your town's rules."],
    [0, "Workable with some planning", "A few things to plan around. None of them are unusual for city hives."],
    [0, "Let's talk it through", "There are a couple of big questions. A keeper can usually suggest a better spot or a setup that works."]];

  function mount(root) {
    const ans = [];
    let i = 0;
    root.classList.add("fit");
    function render() {
      if (i < Q.length) {
        const q = Q[i];
        root.innerHTML = `<div class="fit-top"><span class="fit-step">Hive Fit · ${i + 1} of ${Q.length}</span><span class="fit-prog"><span style="width:${i / Q.length * 100}%"></span></span></div>
          <h3 tabindex="-1">${q.q}</h3>
          <div class="fit-opts">${q.o.map((o, n) => `<button type="button" data-n="${n}" ${ans[i] === n ? 'aria-pressed="true"' : ""}>${o[0]}</button>`).join("")}</div>
          ${i ? '<button type="button" class="fit-back">Back</button>' : ""}`;
      } else {
        const score = ans.reduce((s, n, j) => s + Q[j].o[n][1], 0), hard = ans.some((n, j) => Q[j].o[n][1] >= 2);
        const v = hard ? VERDICT[2] : score <= 1 ? VERDICT[0] : VERDICT[1];
        const notes = ans.map((n, j) => Q[j].o[n][2]).filter(Boolean);
        root.innerHTML = `<div class="fit-top"><span class="fit-step">Hive Fit · your read</span><span class="fit-prog"><span style="width:100%"></span></span></div>
          <h3 tabindex="-1">${v[1]}</h3><p>${v[2]}</p>
          ${notes.length ? `<ul class="ticks">${notes.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
          <p class="fit-fine">A quick guide, not a survey. A keeper confirms everything on site, and checks what your town allows before any hive goes in.</p>
          <div class="row"><button type="button" class="cta honey" data-fit-book>Book a site survey with these answers</button><button type="button" class="cta alt small fit-again">Start again</button></div>`;
      }
      const h = root.querySelector("h3"); if (root._touched && h) h.focus({ preventScroll: true });
    }
    root.addEventListener("click", e => {
      root._touched = true;
      const b = e.target.closest("[data-n]");
      if (b) { ans[i] = +b.dataset.n; i++; return render(); }
      if (e.target.closest(".fit-back")) { i = Math.max(0, i - 1); return render(); }
      if (e.target.closest(".fit-again")) { ans.length = 0; i = 0; return render(); }
      if (e.target.closest("[data-fit-book]")) {
        const lines = ans.map((n, j) => `${Q[j].k}: ${Q[j].o[n][0]}`);
        window.show && window.show("contact", "Hive Installs");
        const m = document.getElementById("fMsg");
        if (m) m.value = "Hive Fit answers\n" + lines.join("\n") + "\n\n" + m.value.replace(/^Hive Fit answers[\s\S]*?\n\n/, "");
      }
    });
    render();
  }
  function scan() { document.querySelectorAll("[data-hive-fit]:not(.fit)").forEach(mount); }
  scan();
  window.KB_FIT = { scan };
})();
