(async function () {
  const $ = (s) => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const COVERS = ["#0f7c78", "#8a3b5c", "#2f5aa8", "#b4541f", "#4b6b2c", "#5a4a9c", "#a1264a", "#1f6f8b"];
  const color = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COVERS[h % COVERS.length]; };
  let cfg = { businessName: "Gautham Enterprise", whatsapp: "", sellerSharePercent: 50 };
  let books = [];
  const state = { q: "", cat: "All", sort: "new" };

  try {
    const [c, b] = await Promise.all([
      fetch("data/config.json").then((r) => r.json()),
      fetch("data/books.json").then((r) => r.json()),
    ]);
    cfg = Object.assign(cfg, c); books = b;
  } catch (e) {
    const m = $("#empty"); m.hidden = false;
    m.textContent = "Couldn’t load the books. If you opened this file directly, view it through GitHub Pages or a local server instead.";
  }

  const wa = (text) => "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(text);
  document.querySelectorAll("[data-biz]").forEach((n) => (n.textContent = cfg.businessName));
  document.querySelectorAll("[data-share]").forEach((n) => (n.textContent = cfg.sellerSharePercent));
  if (cfg.tagline) $("[data-tagline]").textContent = cfg.tagline;
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = wa(a.dataset.msg || "Hi, I have a question about your books."); a.target = "_blank"; a.rel = "noopener";
  });
  $("#yr").textContent = new Date().getFullYear();

  const shelf = $("#shelf");
  for (let i = 0; i < 12; i++) {
    const s = el("div", "spine"); s.style.height = 70 + ((i * 37) % 100) + "px";
    s.style.background = COVERS[i % COVERS.length]; s.style.animationDelay = i * 0.27 + "s"; shelf.appendChild(s);
  }

  function render() {
    const q = state.q.toLowerCase();
    const cats = ["All", ...new Set(books.map((b) => b.category))];
    $("#nAvail").textContent = books.filter((b) => !b.sold).length;
    $("#nSold").textContent = books.filter((b) => b.sold).length;
    const chips = $("#chips"); chips.innerHTML = "";
    cats.forEach((c) => {
      const b = el("button", "chip", c); b.type = "button"; b.setAttribute("aria-pressed", String(state.cat === c));
      b.onclick = () => { state.cat = c; render(); }; chips.appendChild(b);
    });
    const list = books.map((b, i) => ({ ...b, i })).filter((b) =>
      (state.cat === "All" || b.category === state.cat) && (b.title + " " + b.author).toLowerCase().includes(q));
    list.sort((a, b) => a.sold - b.sold || (state.sort === "low" ? a.price - b.price : state.sort === "high" ? b.price - a.price : b.i - a.i));
    const grid = $("#grid"); grid.innerHTML = "";
    $("#empty").hidden = list.length > 0 || !books.length;
    list.forEach((b) => {
      const card = el("article", "book" + (b.sold ? " sold" : ""));
      const cv = el("div", "cover"); cv.style.background = color(b.title);
      if (b.image) { const im = el("img"); im.src = b.image; im.alt = b.title + " by " + b.author; im.loading = "lazy"; cv.appendChild(im); }
      else { cv.appendChild(el("b", null, b.title)); cv.appendChild(el("span", null, b.author)); }
      cv.appendChild(b.sold ? el("div", "stamp", "SOLD") : el("div", "price", money(b.price)));
      const info = el("div", "info"), meta = el("div", "meta");
      meta.appendChild(el("span", null, b.category));
      meta.appendChild(el("span", "pill" + (b.condition === "Like new" ? " like" : b.condition === "Acceptable" ? " acc" : ""), b.condition));
      const a = el("a", "btn wa", b.sold ? "Sold" : "Enquire on WhatsApp");
      if (!b.sold) { a.href = wa("Hi, I am interested in the book “" + b.title + "” (" + money(b.price) + ")."); a.target = "_blank"; a.rel = "noopener"; }
      info.append(meta, a); card.append(cv, info); grid.appendChild(card);
    });
  }
  $("#q").oninput = (e) => { state.q = e.target.value; render(); };
  $("#sort").onchange = (e) => { state.sort = e.target.value; render(); };
  $("#joinForm").onsubmit = (e) => {
    e.preventDefault(); const f = e.target;
    const msg = "Hi, I am " + f.who.value.trim() + (f.course.value.trim() ? " (" + f.course.value.trim() + ")" : "") +
      ". Please add me to your list" + (f.want.value.trim() ? ". I am looking for: " + f.want.value.trim() : "") + ".";
    window.open(wa(msg), "_blank", "noopener"); f.reset();
  };
  render();
})();
