(async function () {
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
  const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const get = (p, d) => fetch(p).then((r) => r.json()).catch(() => d);
  const [cfg0, faq] = await Promise.all([get("data/config.json", {}), get("data/faq.json", [])]);
  // Same rule as the website: use the backend if it answers within 8 seconds, otherwise books.json.
  let books0 = null;
  if (cfg0.apiUrl) books0 = await Promise.race([get(cfg0.apiUrl.replace(/\/+$/, "") + "/api/books/", null), new Promise((r) => setTimeout(() => r(null), 8000))]);
  if (!Array.isArray(books0)) books0 = await get("data/books.json", []);
  if (!faq.length) return;
  const cfg = Object.assign({ businessName: "Scholars’ Shelf", whatsapp: "", sellerSharePercent: 50 }, cfg0);
  const books = books0.map((b) => Object.assign({ id: b.id || slug(b.title) }, b));
  const fill = (s) => s.replace(/\{share\}/g, cfg.sellerSharePercent).replace(/\{name\}/g, cfg.businessName);
  const wa = (t) => "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(t);

  const STOP = new Set("the a an of to is are do does you your i me my we our in on at for and or it this that what how can with have any there about please tell".split(" "));
  const norm = (s) => " " + s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const tok = (s) => norm(s).trim().split(" ").filter((t) => t && !STOP.has(t));
  const avail = () => books.filter((b) => !b.sold);

  function bookReply(list, intro) {
    return { t: [intro], books: list.slice(0, 5) };
  }
  function dynamic(q, nq) {
    const qt = new Set(tok(q));
    let best = null, bs = 0;
    books.forEach((b) => {
      const bt = tok(b.title), hit = bt.filter((t) => qt.has(t)).length;
      if (hit >= Math.max(1, Math.ceil(bt.length * 0.6)) && hit / bt.length > bs) { bs = hit / bt.length; best = b; }
    });
    if (best) {
      const r = best.reviews && best.reviews.length ? " It has " + best.reviews.length + (best.reviews.length === 1 ? " review." : " reviews.") : "";
      return { t: [best.sold ? "“" + best.title + "” by " + best.author + " has been sold. Join our list and we will message you if another copy arrives." : "Yes, “" + best.title + "” by " + best.author + " is available for " + money(best.price) + ", in " + best.condition.toLowerCase() + " condition." + r], books: [best] };
    }
    const byAuthor = books.filter((b) => tok(b.author).some((t) => t.length > 3 && qt.has(t)));
    if (byAuthor.length) return bookReply(byAuthor, "Here " + (byAuthor.length === 1 ? "is the book" : "are the books") + " we have by that author:");
    const m = nq.match(/(?:under|below|less than|within|upto|up to|cheaper than|max|maximum)\s*(?:rs|inr)?\s*(\d+)/) || nq.match(/(\d+)\s*(?:rupees|rs)\b/);
    if (m) {
      const list = avail().filter((b) => b.price <= Number(m[1])).sort((a, b) => a.price - b.price);
      return list.length ? bookReply(list, "Books available at " + money(m[1]) + " or less:") : { t: ["No available book is priced at " + money(m[1]) + " or less right now. Join our list and we will tell you when one arrives."], links: [{ label: "Open Join", href: "#/join" }] };
    }
    if (/\b(cheap|cheapest|lowest price|least expensive|affordable|low price)\b/.test(nq)) return bookReply(avail().sort((a, b) => a.price - b.price), "Our lowest-priced available books:");
    if (/\b(costliest|most expensive|highest price)\b/.test(nq)) return bookReply(avail().sort((a, b) => b.price - a.price), "Our highest-priced available books:");
    const cat = [...new Set(books.map((b) => b.category))].find((c) => nq.includes(" " + c.toLowerCase() + " "));
    if (cat) { const list = avail().filter((b) => b.category === cat); return list.length ? bookReply(list, "Available books in " + cat + ":") : { t: ["There are no available " + cat + " books right now. Join our list and we will message you when some arrive."], links: [{ label: "Open Join", href: "#/join" }] }; }
    if (/\b(categories|subjects|genres|courses)\b/.test(nq) && !/\b(join|sell)\b/.test(nq)) {
      const cs = {}; avail().forEach((b) => (cs[b.category] = (cs[b.category] || 0) + 1));
      return { t: ["We currently have books in: " + Object.keys(cs).map((c) => c + " (" + cs[c] + ")").join(", ") + "."], links: [{ label: "Open Books", href: "#/books" }] };
    }
    if (/how many (books|titles)|what books|which books|books available|books do you have|all books/.test(nq) && !/\b(sell|give|donate)\b/.test(nq))
      return { t: ["There are " + avail().length + " books available right now."], links: [{ label: "Open Books", href: "#/books" }] };
    return null;
  }
  function answer(q) {
    const nq = norm(q), d = dynamic(q, nq);
    if (d) return d;
    let best = null, bs = 0;
    faq.forEach((f) => { let s = 0; f.keywords.forEach((k) => { if (nq.includes(" " + k + " ")) s += k.split(" ").length; }); if (s > bs) { bs = s; best = f; } });
    if (best) return { t: [fill(best.a)], steps: (best.steps || []).map(fill), links: best.links, wa: best.wa };
    return { t: ["I don’t have a good answer to that yet. You can try one of the topics below, or ask us directly on WhatsApp."], wa: true };
  }

  const root = el("div", "ai");
  const launch = el("button", "ai-launch"); launch.type = "button"; launch.setAttribute("aria-expanded", "false"); launch.setAttribute("aria-controls", "ai-panel");
  launch.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
  launch.appendChild(el("span", null, "Ask us"));
  const panel = el("section", "ai-panel"); panel.id = "ai-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Assistant");
  const head = el("div", "ai-head"), ht = el("div"); ht.append(el("b", null, "Shelf assistant"), el("span", null, "Ask about books, buying, selling or the site"));
  const close = el("button", "ai-x", "×"); close.type = "button"; close.setAttribute("aria-label", "Close assistant"); head.append(ht, close);
  const log = el("div", "ai-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
  const chips = el("div", "ai-chips");
  const form = el("form", "ai-form"), input = el("input"); input.type = "text"; input.placeholder = "Type your question"; input.setAttribute("aria-label", "Your question"); input.autocomplete = "off"; input.maxLength = 200;
  const send = el("button", "ai-send", "Send"); send.type = "submit"; form.append(input, send);
  panel.append(head, log, chips, form); root.append(launch, panel); document.body.appendChild(root);

  const small = () => window.innerWidth < 700;
  function addUser(t) { log.appendChild(el("div", "ai-m u", t)); log.scrollTop = log.scrollHeight; }
  function addBot(r) {
    const m = el("div", "ai-m b");
    r.t.forEach((p) => m.appendChild(el("p", null, p)));
    if (r.steps && r.steps.length) { const ol = el("ol"); r.steps.forEach((s) => ol.appendChild(el("li", null, s))); m.appendChild(ol); }
    if (r.books) r.books.forEach((b) => { const a = el("a", "ai-book"); a.href = "#/book/" + encodeURIComponent(b.id); a.append(el("b", null, b.title), el("span", null, b.author + " · " + (b.sold ? "Sold" : money(b.price)))); m.appendChild(a); });
    const acts = el("div", "ai-acts");
    (r.links || []).forEach((l) => { const a = el("a", "ai-link", l.label); a.href = l.href; acts.appendChild(a); });
    if (r.wa) { const a = el("a", "ai-link wa", "Message us on WhatsApp"); a.href = wa("Hi, I have a question about your books."); a.target = "_blank"; a.rel = "noopener"; acts.appendChild(a); }
    if (acts.children.length) m.appendChild(acts);
    m.querySelectorAll('a[href^="#/"]').forEach((a) => a.addEventListener("click", () => { if (small()) closePanel(); }));
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = q.trim(); if (!q) return; addUser(q);
    const t = el("div", "ai-m b typing"); t.setAttribute("aria-hidden", "true"); t.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(() => { t.remove(); addBot(answer(q)); }, 380);
  }
  ["How do I buy a book?", "How do I sell my books?", "What do the conditions mean?", "How do reviews work?"].forEach((q) => {
    const c = el("button", "ai-chip", q); c.type = "button"; c.onclick = () => ask(q); chips.appendChild(c);
  });
  form.onsubmit = (e) => { e.preventDefault(); const v = input.value; input.value = ""; ask(v); input.focus(); };
  function openPanel() {
    panel.hidden = false; launch.setAttribute("aria-expanded", "true"); root.classList.add("open");
    if (!log.children.length) addBot({ t: ["Hi! I’m the " + cfg.businessName + " assistant. Ask me about a book, buying, selling, or how to use this site."] });
    input.focus();
  }
  function closePanel() { panel.hidden = true; launch.setAttribute("aria-expanded", "false"); root.classList.remove("open"); launch.focus(); }
  launch.onclick = () => (panel.hidden ? openPanel() : closePanel());
  close.onclick = closePanel;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });
})();
