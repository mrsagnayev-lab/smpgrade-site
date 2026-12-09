/* Task 36: magazine reader for a journal issue. Pages are fixed A4 boxes (210×297 mm); the spread is scaled to fit.
   Wide screens: cover alone, then two-page spreads; narrow screens: one page. Arrows, ← → keys, swipe, full screen. */
(function () {
  var book = document.getElementById("book"); if (!book) return;
  var RU = book.dataset.lang === "ru";
  var view = document.getElementById("book-view"), spread = document.getElementById("book-spread");
  var pages = [].slice.call(spread.querySelectorAll(".jp")), n = pages.length, idx = 0, groups = [];
  var count = document.getElementById("book-count");
  function wide() { return view.clientWidth >= 900 && window.matchMedia("(orientation: landscape)").matches; }
  function makeGroups() {
    groups = [];
    if (!wide()) { for (var i = 0; i < n; i++) groups.push([i]); return; }
    groups.push([0]);
    for (var j = 1; j < n; j += 2) groups.push(j + 1 < n ? [j, j + 1] : [j]);
  }
  function fit() {
    var g = groups[idx] || [0], pw = 210 * 96 / 25.4, ph = 297 * 96 / 25.4;  // A4 in CSS px (pages are 210×297 mm)
    if (!view.clientWidth || !view.clientHeight) return;
    var w = pw * g.length + (g.length - 1) * 2, s = Math.min(view.clientWidth / w, view.clientHeight / ph) * 0.98;
    spread.style.width = w + "px"; spread.style.height = ph + "px";
    spread.style.transform = "translate(-50%, -50%) scale(" + s + ")";
  }
  function show(i) {
    idx = Math.max(0, Math.min(groups.length - 1, i));
    var g = groups[idx];
    pages.forEach(function (p, k) { p.classList.toggle("on", g.indexOf(k) >= 0); p.style.order = g.indexOf(k) >= 0 ? g.indexOf(k) : 99; });
    var a = g[0] + 1, b = g[g.length - 1] + 1;
    count.textContent = (RU ? "Стр. " : "Page ") + (a === b ? a : a + "–" + b) + (RU ? " из " : " of ") + n;
    document.getElementById("book-prev").disabled = idx === 0;
    document.getElementById("book-next").disabled = idx === groups.length - 1;
    fit();
    try { history.replaceState(null, "", "#p" + a); } catch (e) {}
  }
  function pageToGroup(p) { for (var i = 0; i < groups.length; i++) if (groups[i].indexOf(p) >= 0) return i; return 0; }
  function relayout() { var cur = (groups[idx] || [0])[0]; makeGroups(); show(pageToGroup(cur)); }
  document.getElementById("book-prev").addEventListener("click", function () { show(idx - 1); });
  document.getElementById("book-next").addEventListener("click", function () { show(idx + 1); });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { show(idx + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { show(idx - 1); e.preventDefault(); }
    if (e.key === "Home") show(0); if (e.key === "End") show(groups.length - 1);
  });
  var x0 = null, y0 = null;
  view.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  view.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
  });
  view.addEventListener("click", function (e) {  // tap the right / left half of the page to turn it
    if (e.target.closest("a, button")) return;
    var r = view.getBoundingClientRect(); show(idx + (e.clientX > r.left + r.width / 2 ? 1 : -1));
  });
  document.getElementById("book-fs").addEventListener("click", function () {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (book.requestFullscreen) book.requestFullscreen().catch(function () { book.classList.toggle("book-max"); relayout(); });
      else { book.classList.toggle("book-max"); relayout(); }
    } catch (e) { book.classList.toggle("book-max"); relayout(); }
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(relayout, 50); });
  window.addEventListener("resize", function () { clearTimeout(window.__bk); window.__bk = setTimeout(relayout, 120); });
  // fit every page to its A4 box: shrink the photo (to 70 mm), then the type (to 8.5 pt), until nothing overflows.
  // Runs again once the web font has loaded (the fallback font has other metrics).
  function autofit() { pages.forEach(function (p) {
    var was = p.style.display; p.style.display = "flex"; p.style.fontSize = "";
    var ph = p.querySelector(".jp-photo"); if (ph) ph.style.height = "";
    var fs = parseFloat(getComputedStyle(p).fontSize), guard = 0;
    var minmm = ph && ph.classList.contains("jp-cover-photo") ? 50 : 70;
    var mm = ph ? parseFloat(getComputedStyle(ph).height) / (96 / 25.4) : 0;  // unscaled CSS height in mm
    while (p.scrollHeight > p.clientHeight + 1 && guard++ < 60) {
      if (ph && mm > minmm) { mm -= 6; ph.style.height = mm + "mm"; }
      else if (fs > 11.3) { fs -= 0.5; p.style.fontSize = fs + "px"; }
      else break;
    }
    p.classList.toggle("jp-overflow", p.scrollHeight > p.clientHeight + 1);
    p.style.display = was;
  }); }
  autofit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { autofit(); relayout(); });
  makeGroups();
  var m = /^#p(\d+)$/.exec(location.hash);
  show(m ? pageToGroup(Math.min(n, +m[1]) - 1) : 0);
  book.classList.add("ready");
})();
