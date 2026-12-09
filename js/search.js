/* Client-side product search over /data/search-index.json (HS4 headings + their HS6 subheading names). */
(function () {
  "use strict";
  var idx = null, loading = null, RU = window.SMPG_LANG === "ru";
  var PFX = RU ? "ru/products/" : "products/";
  function load() {
    if (idx) return Promise.resolve(idx);
    if (!loading) loading = fetch((window.SMPG_ROOT || "/") + (RU ? "data/search-index-ru.json" : "data/search-index.json"))
      .then(function (r) { return r.json(); })
      .then(function (d) { idx = d.map(function (x) { x._n = (x.n || "").toLowerCase(); x._k = (x.k || "").toLowerCase(); return x; }); return idx; });
    return loading;
  }
  function money(v) {
    if (RU) return v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(".", ",") + " млн" : "$" + Math.round(v) + " тыс.";
    return v >= 1000 ? "$" + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + " M" : "$" + Math.round(v) + " k";
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function find(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    var digits = q.replace(/[\s.]/g, "");
    if (/^\d{2,}$/.test(digits)) {
      var h4 = digits.slice(0, 4);
      return idx.filter(function (x) { return x.c.indexOf(h4.length >= 4 ? h4 : digits) === 0; }).slice(0, 12);
    }
    var words = q.split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return [];
    var res = [];
    idx.forEach(function (x) {
      var s = 0, ok = true;
      words.forEach(function (w) {
        var stem = w.length > 4 ? w.slice(0, w.length - 1) : w;
        if (x._n.indexOf(stem) >= 0) s += 3; else if (x._k.indexOf(stem) >= 0) s += 1; else ok = false;
      });
      if (ok) res.push([s + Math.log10(1 + (x.v || 0)) / 10, x]);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    return res.slice(0, 12).map(function (r) { return r[1]; });
  }
  function bind(form) {
    var input = form.querySelector("input"), list = form.querySelector(".search-results");
    var render = function () {
      load().then(function () {
        var r = find(input.value);
        if (!input.value.trim()) { list.hidden = true; return; }
        list.innerHTML = r.length ? r.map(function (x) {
          return '<a href="' + (window.SMPG_ROOT || "/") + PFX + x.c + '/"><span class="code">' + x.c +
            '</span><span class="nm">' + esc(x.n) + '</span><span class="val">' + (x.v ? money(x.v) : "") + "</span></a>";
        }).join("") : (RU ? '<div class="empty">Ничего не найдено. Попробуйте другое слово или первые 4 цифры кода ТН ВЭД.</div>' : '<div class="empty">No heading found. Try another word or the first 4 digits of your HS code.</div>');
        list.hidden = false;
      });
    };
    input.addEventListener("focus", load);
    input.addEventListener("input", render);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      load().then(function () { var r = find(input.value); if (r.length) location.href = (window.SMPG_ROOT || "/") + PFX + r[0].c + "/"; else render(); });
    });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) list.hidden = true; });
  }
  document.querySelectorAll("form.search").forEach(bind);
})();
