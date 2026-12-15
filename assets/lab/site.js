// Small enhancements on top of static pages: TL;DR toggles, blog filters, and keeping the page still when switching tabs.
(() => {
  // Switching tabs loads a new page; restore the scroll position so the page doesn't jump to the top.
  const KEY = "tabScrollY";
  const saved = sessionStorage.getItem(KEY);
  if (saved !== null && document.getElementById("tabs")) {
    sessionStorage.removeItem(KEY);
    window.scrollTo(0, +saved);
  }
  document.addEventListener("click", e => {
    const tab = e.target.closest(".tabs a");
    if (tab) { sessionStorage.setItem(KEY, String(window.scrollY)); return; }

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
