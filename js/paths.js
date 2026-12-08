/* Builds the animated background paths inside .hero. Purely decorative; touches nothing else. */
(function () {
  var wrap = document.querySelector(".hero .bp-wrap");
  if (!wrap) return;
  var NS = "http://www.w3.org/2000/svg";
  [1, -1].forEach(function (position) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 696 316");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    for (var i = 0; i < 36; i += 2) {
      /* every 2nd curve: half the paint work, same look */
      var k = i * 5 * position,
        p = document.createElementNS(NS, "path"),
        dur = 20 + Math.random() * 10;
      p.setAttribute(
        "d",
        "M-" +
          (380 - k) +
          " -" +
          (189 + i * 6) +
          "C-" +
          (380 - k) +
          " -" +
          (189 + i * 6) +
          " -" +
          (312 - k) +
          " " +
          (216 - i * 6) +
          " " +
          (152 - k) +
          " " +
          (343 - i * 6) +
          "C" +
          (616 - k) +
          " " +
          (470 - i * 6) +
          " " +
          (684 - k) +
          " " +
          (875 - i * 6) +
          " " +
          (684 - k) +
          " " +
          (875 - i * 6),
      );
      p.setAttribute("pathLength", "1");
      p.setAttribute("stroke-width", (0.5 + i * 0.03).toFixed(2));
      p.setAttribute("stroke-opacity", ((0.1 + i * 0.03) * 0.55).toFixed(2));
      p.style.animationDuration = dur.toFixed(1) + "s";
      p.style.animationDelay = "-" + (Math.random() * dur).toFixed(1) + "s";
      svg.appendChild(p);
    }
    wrap.appendChild(svg);
  });
  /* pause when the hero is off-screen */
  if ("IntersectionObserver" in window)
    new IntersectionObserver(function (es) {
      wrap.classList.toggle("off", !es[0].isIntersecting);
    }).observe(wrap);
})();
