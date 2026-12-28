(async function () {
  document.documentElement.classList.add("js");
  const $ = (s) => document.querySelector(s);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const COVERS = ["#0f7c78", "#8a3b5c", "#2f5aa8", "#b4541f", "#4b6b2c", "#5a4a9c", "#a1264a", "#1f6f8b"];
  const color = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return COVERS[h % COVERS.length]; };
  let cfg = { businessName: "Scholars’ Shelf", whatsapp: "", sellerSharePercent: 50, apiUrl: "" };
  let books = [];
  const state = { q: "", cat: "All", sort: "new" };

  const api = (path) => cfg.apiUrl.replace(/\/+$/, "") + path;
  // Books come from the backend when it answers within 8 seconds; otherwise from data/books.json.
  async function loadBooks() {
    if (cfg.apiUrl) {
      const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 8000);
      try { const r = await fetch(api("/api/books/"), { signal: ctrl.signal }); if (r.ok) return await r.json(); } catch (e) { /* use the fallback */ } finally { clearTimeout(t); }
    }
    return fetch("data/books.json").then((r) => r.json());
  }
  // Sends data to the backend. Throws { fallback: true } when the backend can't be reached, so the caller can use WhatsApp instead.
  async function postJSON(path, payload) {
    const down = () => Object.assign(new Error("offline"), { fallback: true });
    if (!cfg.apiUrl) throw down();
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 20000);
    let r;
    try { r = await fetch(api(path), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal }); }
    catch (e) { throw down(); } finally { clearTimeout(t); }
    const data = await r.json().catch(() => ({}));
    if (r.status === 404 || r.status >= 500) throw down();
    if (!r.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }

  try {
    cfg = Object.assign(cfg, await fetch("data/config.json").then((r) => r.json()));
    books = (await loadBooks()).map((x, i) => Object.assign({ reviews: [], description: "" }, x, { id: x.id || slug(x.title), i }));
  } catch (e) {
    $("#featured").textContent = "Couldn’t load the books. If you opened this file directly, view it through GitHub Pages or a local server instead.";
  }

  const wa = (text) => "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(text);
  document.querySelectorAll("[data-biz]").forEach((n) => (n.textContent = cfg.businessName));
  document.querySelectorAll("[data-share]").forEach((n) => (n.textContent = cfg.sellerSharePercent));
  if (cfg.tagline) $("[data-tagline]").textContent = cfg.tagline;
  document.querySelectorAll("[data-wa]").forEach((a) => { a.href = wa(a.dataset.msg || "Hi, I have a question about your books."); a.target = "_blank"; a.rel = "noopener"; });
  $("#yr").textContent = new Date().getFullYear();
  for (let i = 0; i < 12; i++) {
    const s = el("div", "spine"); s.style.height = 70 + ((i * 37) % 100) + "px"; s.style.background = COVERS[i % COVERS.length]; s.style.animationDelay = i * 0.3 + "s"; $("#shelf").appendChild(s);
  }

  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 }) : null;
  function reveal(root) { root.querySelectorAll(".rv").forEach((n) => { n.classList.remove("in"); if (io) io.observe(n); else n.classList.add("in"); }); }

  function rating(b) { const r = b.reviews || []; return r.length ? { avg: r.reduce((s, x) => s + Number(x.rating), 0) / r.length, n: r.length } : null; }
  function stars(avg) {
    const s = el("span", "stars", "★".repeat(Math.round(avg)) + "☆".repeat(5 - Math.round(avg)));
    s.setAttribute("role", "img"); s.setAttribute("aria-label", avg.toFixed(1) + " out of 5"); return s;
  }
  const pill = (c) => el("span", "pill" + (c === "Like new" ? " like" : c === "Acceptable" ? " acc" : ""), c);
  function cover(b) {
    const cv = el("div", "cover"); cv.style.background = color(b.title);
    if (b.image) { const im = el("img"); im.src = b.image; im.alt = b.title + " by " + b.author; im.loading = "lazy"; cv.appendChild(im); }
    else { cv.appendChild(el("b", null, b.title)); cv.appendChild(el("span", null, b.author)); }
    if (b.sold) cv.appendChild(el("div", "stamp", "SOLD"));
    return cv;
  }
  function card(b, d, anim) {
    const a = el("a", "book" + (b.sold ? " sold" : "") + (anim ? " rv" : "")); a.href = "#/book/" + encodeURIComponent(b.id); a.style.setProperty("--d", d);
    const body = el("div", "body"), l2 = el("div", "line2"), r = rating(b);
    l2.append(el("span", "price", b.sold ? "Sold" : money(b.price)), pill(b.condition));
    body.append(el("h3", null, b.title), el("span", "by", b.author), l2);
    if (r) { const rr = el("div", "line2"); rr.append(stars(r.avg), el("span", "rate", r.avg.toFixed(1) + " (" + r.n + ")")); body.appendChild(rr); }
    a.append(cover(b), body); return a;
  }

  function renderHome() {
    const av = books.filter((b) => !b.sold);
    $("#nAvail").textContent = av.length; $("#nSold").textContent = books.length - av.length; $("#nCats").textContent = new Set(books.map((b) => b.category)).size;
    const f = $("#featured"); if (!books.length) return; f.innerHTML = "";
    av.slice().sort((a, b) => b.i - a.i).slice(0, 4).forEach((b, i) => f.appendChild(card(b, i, true)));
  }
  function renderList(anim) {
    const q = state.q.toLowerCase(), cats = ["All", ...new Set(books.map((b) => b.category))];
    const chips = $("#chips"); chips.innerHTML = "";
    cats.forEach((c) => { const b = el("button", "chip", c); b.type = "button"; b.setAttribute("aria-pressed", String(state.cat === c)); b.onclick = () => { state.cat = c; renderList(false); }; chips.appendChild(b); });
    const list = books.filter((b) => (state.cat === "All" || b.category === state.cat) && (b.title + " " + b.author).toLowerCase().includes(q));
    list.sort((a, b) => a.sold - b.sold || (state.sort === "low" ? a.price - b.price : state.sort === "high" ? b.price - a.price : b.i - a.i));
    const g = $("#grid"); g.innerHTML = ""; $("#empty").hidden = list.length > 0;
    list.forEach((b, i) => g.appendChild(card(b, Math.min(i, 8), anim)));
    if (anim) reveal(g);
  }

  function renderBook(id) {
    const box = $("#bookBox"); box.innerHTML = "";
    const b = books.find((x) => x.id === id), back = el("a", "link crumb", "← All books"); back.href = "#/books"; back.style.display = "inline-block";
    if (!b) { const h = el("h1", null, "Book not found"); h.tabIndex = -1; box.append(back, h, el("p", "muted", "This book may have been removed.")); return null; }
    const r = rating(b), d = el("div", "detail rv"), info = el("div");
    const h = el("h1", null, b.title); h.tabIndex = -1;
    const m = el("div", "meta3"); m.append(r ? stars(r.avg) : el("span", "rate", "No ratings yet")); if (r) m.appendChild(el("span", "rate", r.avg.toFixed(1) + " · " + r.n + (r.n === 1 ? " review" : " reviews"))); m.appendChild(pill(b.condition));
    const dl = el("dl", "dl");
    [["Author", b.author], ["Category", b.category], ["Condition", b.condition], ["Availability", b.sold ? "Sold" : "Available"]].forEach((p) => { dl.append(el("dt", null, p[0]), el("dd", null, p[1])); });
    const acts = el("div", "acts"), e = el("a", "btn wa", b.sold ? "Sold" : "Enquire on WhatsApp");
    if (b.sold) e.setAttribute("aria-disabled", "true"); else { e.href = wa("Hi, I am interested in the book “" + b.title + "” (" + money(b.price) + ")."); e.target = "_blank"; e.rel = "noopener"; }
    const all = el("a", "btn line", "Back to books"); all.href = "#/books"; acts.append(e, all);
    info.append(h, el("p", "by", "by " + b.author), m, el("div", "price big", b.sold ? "Sold" : money(b.price)), el("p", null, b.description || "A pre-owned copy in " + b.condition.toLowerCase() + " condition."), dl, acts);
    d.append(cover(b), info);

    const rv = el("section", "revs rv"); rv.appendChild(el("h2", null, "Reader reviews"));
    if (r) { const s = el("div", "sum"); s.append(el("b", null, r.avg.toFixed(1)), stars(r.avg), el("span", "rate", "from " + r.n + (r.n === 1 ? " review" : " reviews"))); rv.appendChild(s); }
    else rv.appendChild(el("p", "muted", "No reviews yet. Be the first to share your thoughts."));
    b.reviews.forEach((x) => { const c = el("div", "rev"), t = el("div", "top"); t.append(el("span", "who", x.name), stars(Number(x.rating))); c.append(t, el("p", null, x.text)); if (x.date) c.appendChild(el("span", "note", x.date)); rv.appendChild(c); });
    const w = el("form", "write form"); w.innerHTML = "<h3 class='wide'>Write a review</h3><input name='who' placeholder='Your name' required autocomplete='name'><select name='rate' aria-label='Rating'><option value='5'>5 – Excellent</option><option value='4'>4 – Good</option><option value='3'>3 – Average</option><option value='2'>2 – Poor</option><option value='1'>1 – Very poor</option></select><textarea class='wide' name='text' placeholder='What did you think of this book?' required maxlength='1000'></textarea><input class='hp' name='website' tabindex='-1' autocomplete='off' aria-hidden='true'><button class='btn' type='submit'>Send review</button><p class='note wide'>Reviews are added to the page after we check them.</p><p class='ok wide' role='status'></p>";
    w.onsubmit = async (ev) => {
      ev.preventDefault(); const f = ev.target, ok = f.querySelector(".ok"), btn = f.querySelector("button");
      const payload = { name: f.elements.who.value.trim(), rating: Number(f.elements.rate.value), text: f.elements.text.value.trim(), website: f.elements.website.value };
      btn.disabled = true; ok.textContent = "Sending…";
      try { const r = await postJSON("/api/books/" + encodeURIComponent(b.id) + "/reviews/", payload); f.reset(); ok.textContent = r.message || "Thank you. Your review will appear after we check it."; }
      catch (e) {
        if (e.fallback) { window.open(wa("Review for “" + b.title + "”\nRating: " + payload.rating + "/5\nName: " + payload.name + "\n" + payload.text), "_blank", "noopener"); f.reset(); ok.textContent = "Our review system is busy, so your review is ready to send on WhatsApp instead."; }
        else ok.textContent = e.message;
      } finally { btn.disabled = false; }
    };
    rv.appendChild(w); box.append(back, d, rv);

    const rel = books.filter((x) => x.category === b.category && x.id !== b.id).sort((a, c) => a.sold - c.sold).slice(0, 3);
    if (rel.length) { const s = el("section", "related"), g = el("div", "grid"); s.appendChild(el("h2", "rv", "More in " + b.category)); rel.forEach((x, i) => g.appendChild(card(x, i, true))); s.appendChild(g); box.appendChild(s); }
    return h;
  }

  const views = [...document.querySelectorAll(".view")];
  let first = true;
  function go() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    let v = parts[0] || "home"; if (!views.some((x) => x.dataset.view === v)) v = "home";
    const cur = views.find((x) => x.dataset.view === v);
    views.forEach((x) => { x.hidden = x !== cur; x.classList.remove("enter"); });
    let heading = cur.querySelector("h1"), title = cfg.businessName + " – pre-owned college books";
    if (v === "home") renderHome(); else if (v === "books") renderList(true);
    else if (v === "book") { const id = decodeURIComponent(parts[1] || ""); heading = renderBook(id); const bk = books.find((x) => x.id === id); if (bk) title = bk.title + " – " + cfg.businessName; }
    void cur.offsetWidth; cur.classList.add("enter"); reveal(cur);
    document.title = title;
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === (v === "book" ? "books" : v)));
    $("#nav").classList.remove("open"); $("#menu").setAttribute("aria-expanded", "false");
    if (!first) { window.scrollTo(0, 0); if (heading) heading.focus({ preventScroll: true }); }
    first = false;
  }
  $("#menu").onclick = () => { const o = $("#nav").classList.toggle("open"); $("#menu").setAttribute("aria-expanded", String(o)); $("#menu").setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
  $("#q").oninput = (e) => { state.q = e.target.value; renderList(false); };
  $("#sort").onchange = (e) => { state.sort = e.target.value; renderList(false); };
  $("#joinForm").onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, msg = $("#joinMsg"), btn = f.querySelector("button");
    const payload = { name: f.elements.who.value.trim(), phone: f.elements.phone.value.trim(), course: f.elements.course.value.trim(), wants: f.elements.want.value.trim(), consent: f.elements.agree.checked, website: f.elements.website.value };
    btn.disabled = true; msg.textContent = "Sending…";
    try { await postJSON("/api/subscribers/", payload); f.reset(); msg.textContent = "You are on the list. We will message you on WhatsApp when matching books arrive."; }
    catch (err) {
      if (err.fallback) {
        window.open(wa("Hi, I am " + payload.name + (payload.course ? " (" + payload.course + ")" : "") + ". Please add me to your list" + (payload.wants ? ". I am looking for: " + payload.wants : "") + "."), "_blank", "noopener");
        f.reset(); msg.textContent = "Our sign-up system is busy, so your details are ready to send on WhatsApp instead.";
      } else msg.textContent = err.message;
    } finally { btn.disabled = false; }
  };
  window.addEventListener("hashchange", go);
  go();
})();
