// Life tab: travel map with photo bubbles (data from _data/life.yml via window.LIFE) and Travel/Bookshelf jump links.
(() => {
  const L = window.LIFE, W = window.WORLD, root = document.getElementById("life-root");
  if (!L || !W || !root) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = [...L.places.map(p => ({...p, kind: "been"})), ...(L.bucket_list || []).map(p => ({...p, kind: "next"}))];
  let sel = L.open || null;

  // Equal Earth projection, matching the precomputed country paths in WORLD
  function proj(lon, lat) {
    const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
    const l = lon * Math.PI / 180, th = Math.asin(M * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
    const x = l * Math.cos(th) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
    const y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
    return {left: (x * W.s - W.x0) / W.w * 100, top: (-y * W.s - W.y0) / W.h * 100};
  }
  const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  function placeholder(id) {
    const h = hue(id);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 200'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='hsl(${h},50%,80%)'/><stop offset='1' stop-color='hsl(${(h + 25) % 360},45%,93%)'/></linearGradient></defs><rect width='320' height='200' fill='url(#g)'/><circle cx='238' cy='58' r='20' fill='hsl(${(h + 40) % 360},70%,94%)'/><path d='M0 150 L70 92 L120 130 L182 70 L250 140 L320 98 L320 200 L0 200Z' fill='hsl(${h},28%,62%)'/><path d='M0 172 L92 126 L160 164 L232 120 L320 160 L320 200 L0 200Z' fill='hsl(${h},26%,47%)'/><text x='14' y='189' font-family='sans-serif' font-size='11' fill='white' opacity='.9'>Photo placeholder</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const photo = p => p.photo || placeholder(p.id);
  const where = p => p.region && p.region !== p.name ? p.region : "";
  const pos = p => { const q = proj(p.lon, p.lat); return `left:${q.left.toFixed(2)}%;top:${q.top.toFixed(2)}%`; };
  const world = `<svg class="world" viewBox="0 0 ${W.w} ${W.h}" role="img" aria-label="World map of places visited and places to visit">${Object.values(W.paths).map(d => `<path d="${d}"/>`).join("")}</svg>`;
  const legend = `<div class="legend"><span><i class="lg been"></i>Been there</span><span><i class="lg next"></i>Bucket list</span><span class="hint">Click a photo for the story.</span></div>`;
  const card = p => `<div class="pcard${p.kind === "next" ? " is-next" : ""}"><img src="${photo(p)}" alt=""><div class="pc-body"><div class="pc-name">${esc(p.name)}${where(p) ? `<span>${esc(where(p))}</span>` : ""}</div><div class="pc-meta">${p.kind === "next" ? "Bucket list" : esc(p.when)}</div><p>${esc(p.note)}</p></div></div>`;

  function render() {
    const bubs = all.map(p => p.kind === "been"
      ? `<button type="button" class="bub${sel === p.id ? " on" : ""}" style="${pos(p)}" data-place="${p.id}" aria-label="${esc(p.name)}" aria-expanded="${sel === p.id}" title="${esc(p.name)}"><img src="${photo(p)}" alt=""></button>`
      : `<button type="button" class="bub next${sel === p.id ? " on" : ""}" style="${pos(p)}" data-place="${p.id}" aria-label="${esc(p.name)} (bucket list)" aria-expanded="${sel === p.id}" title="${esc(p.name)}"></button>`).join("");
    let pop = "";
    const s = all.find(p => p.id === sel);
    if (s) {
      const q = proj(s.lon, s.lat), h = q.left < 22 ? "l" : q.left > 78 ? "r" : "c", v = q.top > 52 ? "up" : "down";
      pop = `<div class="pop ${h} ${v}" style="left:${q.left.toFixed(2)}%;top:${q.top.toFixed(2)}%" role="dialog" aria-label="${esc(s.name)}">${card(s)}<button type="button" class="pop-x" aria-label="Close">&times;</button></div>`;
    }
    root.innerHTML = `<div class="map">${world}${bubs}${pop}</div>${legend}`;
  }
  render();

  document.addEventListener("click", e => {
    const sb = e.target.closest(".lifenav button");
    if (sb) {
      document.querySelectorAll(".lifenav button").forEach(x => x.setAttribute("aria-pressed", String(x === sb)));
      document.getElementById(sb.dataset.sec)?.scrollIntoView({behavior: RM ? "auto" : "smooth", block: "start"});
      return;
    }
    if (e.target.closest(".pop-x")) { sel = null; render(); return; }
    const b = e.target.closest("#life-root .bub");
    if (b) { const id = b.dataset.place; sel = sel === id ? null : id; render(); root.querySelector(`.bub[data-place="${id}"]`)?.focus(); return; }
    if (sel && !e.target.closest(".pop")) { sel = null; render(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sel) { sel = null; render(); } });

  // highlight the jump link for the section in view
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) document.querySelectorAll(".lifenav button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.sec === en.target.id)));
  }), {rootMargin: "-20% 0px -70% 0px"});
  ["travel", "bookshelf"].forEach(k => { const el = document.getElementById(k); if (el) spy.observe(el); });
})();
