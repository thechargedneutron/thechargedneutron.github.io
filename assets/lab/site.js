// Small enhancements on top of static pages: tab switching, TL;DR toggles and blog filters.
(() => {
  // Tabs: Research, Blog and Life are all on the home page; show one at a time, like the mockup (#research, #blog, #life).
  const TABS = [...document.querySelectorAll(".tabs a")].map(a => a.dataset.tab);
  const here = document.currentScript.src;   // world.js and life.js sit next to this file
  let lifeLoaded = false;
  function loadLife() {   // the world map is only needed once Life is opened
    if (lifeLoaded) return;
    lifeLoaded = true;
    const add = (src, then) => { const s = document.createElement("script"); s.src = src; s.onload = then; document.body.appendChild(s); };
    add(new URL("world.js", here), () => add(new URL("life.js", here)));
  }
  function route(landOnTabs) {
    const h = location.hash.slice(1), tab = TABS.includes(h) ? h : "research";
    document.querySelectorAll(".pane").forEach(p => p.classList.toggle("on", p.dataset.tab === tab));
    document.querySelectorAll(".tabs a").forEach(a => a.dataset.tab === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (tab === "life") loadLife();
    if (landOnTabs) document.getElementById("tabs")?.scrollIntoView();
  }
  if (document.getElementById("tabs")) {
    route(TABS.includes(location.hash.slice(1)));   // arriving from a post via /#blog: land on the tabs
    addEventListener("hashchange", () => route(false));   // switching tabs: the page stays put
  }
  document.addEventListener("click", e => {
    const tl = e.target.closest(".tlbtn");
    if (tl) {
      const open = tl.getAttribute("aria-expanded") !== "true";
      tl.setAttribute("aria-expanded", String(open));
      document.getElementById(tl.getAttribute("aria-controls")).hidden = !open;
      return;
    }

    const f = e.target.closest(".filters:not(.lifenav) button");
    if (f) {
      const cat = f.dataset.cat;
      f.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === f)));
      const years = new Set();
      let n = 0;
      document.querySelectorAll(".post-row").forEach(r => {
        const show = cat === "All" || r.dataset.cat === cat;
        r.hidden = !show;
        if (show) { n++; years.add(r.querySelector("time").getAttribute("datetime").slice(0, 4)); }
      });
      document.querySelectorAll(".yr").forEach(y => {
        const list = y.nextElementSibling, any = [...list.children].some(r => !r.hidden);
        y.hidden = list.hidden = !any;
      });
      const ys = [...years].sort(), c = document.querySelector("[data-count]");
      if (c) c.innerHTML = `${n} post${n === 1 ? "" : "s"}${ys.length ? ` &middot; ${ys[0]}&ndash;${ys[ys.length - 1]}` : ""}`;
    }
  });
})();
