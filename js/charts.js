/* SMPGrade charts: tiny spec -> ECharts option. Specs are embedded per page in <script id="chart-data">.
   Categorical palette = validated default instance (fixed order, never cycled); "Other" is always gray;
   single-series charts use the brand blue. One y-axis per chart (no dual axes). */
(function () {
  "use strict";
  var PAL = ["#177F8E", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"];
  var OTHER = "#a3adbb", BRAND = "#177F8E", INK = "#2A2D33", INK2 = "#52607a", GRID = "#e6ebf2";
  var FONT = "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif";

  var RU = window.SMPG_LANG === "ru" || document.documentElement.lang === "ru";
  function num(v, d) {
    return v.toLocaleString(RU ? "ru-RU" : "en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function fmtRu(v, unit, short) {
    var a = Math.abs(v);
    switch (unit) {
      case "kusd":
        if (a >= 1e6) return "$" + num(v / 1e6, a >= 1e7 ? 1 : 2) + (short ? " млрд" : " млрд");
        if (a >= 1e3) return "$" + num(v / 1e3, a >= 1e4 ? 0 : 1) + " млн";
        if (a > 0 && a < 1) return "$" + num(v * 1000, 0);
        return "$" + num(v, 0) + " тыс.";
      case "usdt": return "$" + num(v, a >= 100 ? 0 : 2) + "/т";
      case "t":
        if (a >= 1e6) return num(v / 1e6, 2) + " млн т";
        if (a >= 1e3) return num(v / 1e3, 1) + " тыс. т";
        return num(v, 0) + " т";
      case "pct": return v >= 1000 ? ">1000%" : num(v, 1) + "%";
      case "bkzt": return "₸" + num(v, a >= 100 ? 0 : 1) + " млрд";
      case "count": return num(v, 0);
      default: return num(v, 1);
    }
  }
  function fmt(v, unit, short) {
    if (v === null || v === undefined || isNaN(v)) return "–";
    if (RU) return fmtRu(v, unit, short);
    var a = Math.abs(v);
    switch (unit) {
      case "kusd": // thousand USD
        if (a >= 1e6) return "$" + num(v / 1e6, a >= 1e7 ? 1 : 2) + (short ? "B" : " bn");
        if (a >= 1e3) return "$" + num(v / 1e3, a >= 1e4 ? 0 : 1) + (short ? "M" : " M");
        if (a > 0 && a < 1) return "$" + num(v * 1000, 0);
        return "$" + num(v, 0) + (short ? "k" : " k");
      case "usdt": return "$" + num(v, a >= 100 ? 0 : 2) + "/t";
      case "t":
        if (a >= 1e6) return num(v / 1e6, 2) + " Mt";
        if (a >= 1e3) return num(v / 1e3, 1) + " kt";
        return num(v, 0) + " t";
      case "pct": return v >= 1000 ? ">1000%" : num(v, 1) + "%";
      case "bkzt": return "₸" + num(v, a >= 100 ? 0 : 1) + " bn";
      case "count": return num(v, 0);
      default: return num(v, 1);
    }
  }
  window.smpgFmt = fmt;

  function colorFor(s, i, n) {
    if (s.color) return s.color;
    if (/^(other|друг|прочие)/i.test(s.name || "")) return OTHER;
    return n === 1 ? BRAND : PAL[i % PAL.length];
  }

  function baseAxis(extra) {
    return Object.assign({
      axisLine: { lineStyle: { color: "#c5cfdc" } }, axisTick: { show: false },
      axisLabel: { color: INK2, fontFamily: FONT, fontSize: 12 },
      splitLine: { lineStyle: { color: GRID } }
    }, extra || {});
  }

  function cartesian(spec, el_w) {
    var unit = spec.unit || "kusd", horiz = !!spec.horizontal, n = spec.series.length;
    var named = spec.series.filter(function (s) { return !/^(other|друг|прочие)/i.test(s.name || ""); }).length;
    var cat = baseAxis({ type: "category", data: spec.x, splitLine: { show: false },
      axisLabel: { color: INK2, fontFamily: FONT, fontSize: 12, hideOverlap: true, interval: (!horiz && spec.x.length <= 8) ? 0 : "auto",
        width: horiz ? (el_w < 420 ? 110 : 190) : undefined, overflow: horiz ? "truncate" : undefined } });
    if (horiz) cat.inverse = true;
    var labelled = spec.series.some(function (s) { return s.labels; });
    var val = baseAxis({ type: "value", axisLabel: { show: !(horiz && labelled && el_w < 560), hideOverlap: true, color: INK2, fontFamily: FONT, fontSize: 11,
      formatter: function (v) { return fmt(v, unit, true); } } });
    var series = spec.series.map(function (s, i) {
      var c = colorFor(s, i, n), isLine = (s.kind || spec.type) === "line";
      var o = { name: s.name, type: isLine ? "line" : "bar", data: s.data, color: c,
        emphasis: { focus: n > 1 ? "series" : "none" } };
      if (isLine) {
        o.smooth = false; o.showSymbol = spec.x.length <= 12; o.symbolSize = 8; o.lineStyle = { width: 2 };
        if (spec.area) o.areaStyle = { opacity: 0.12 };
      } else {
        if (spec.stack) o.stack = "s";
        o.barMaxWidth = horiz ? 18 : 44;
        o.itemStyle = { borderRadius: spec.stack ? 0 : (horiz ? [0, 4, 4, 0] : [4, 4, 0, 0]),
          borderColor: "#fff", borderWidth: spec.stack ? 1 : 0 };
      }
      if (s.labels) {
        o.label = { show: true, position: horiz ? "right" : "top", color: INK, fontFamily: FONT, fontSize: 11,
          formatter: function (p) { return fmt(p.value, unit, true); } };
      }
      return o;
    });
    if (spec.totals && spec.stack) { // total label above stacked columns (invisible helper series)
      var tot = spec.x.map(function (_, j) {
        return spec.series.reduce(function (a, s) { return a + (s.data[j] || 0); }, 0);
      });
      series.push({ name: "__total", type: "bar", stack: "s", data: tot.map(function () { return 0; }),
        tooltip: { show: false }, itemStyle: { color: "transparent" }, silent: true,
        label: { show: true, position: horiz ? "right" : "top", color: INK, fontWeight: 600, fontFamily: FONT,
          fontSize: 12, formatter: function (p) { return fmt(tot[p.dataIndex], unit, true); } } });
    }
    var legend = named + (n - named) >= 2 ? { top: 0, left: 0, type: "scroll", icon: "roundRect", itemWidth: 12,
      itemHeight: 12, textStyle: { color: INK2, fontFamily: FONT, fontSize: 12 },
      data: spec.series.map(function (s) { return s.name; }) } : undefined;
    return {
      textStyle: { fontFamily: FONT },
      grid: { left: 8, right: horiz ? 64 : 16, top: legend ? 40 : 16, bottom: 8, containLabel: true },
      legend: legend,
      tooltip: { trigger: "axis", axisPointer: { type: (spec.type === "line") ? "line" : "shadow" },
        backgroundColor: "#fff", borderColor: "#d6dee9", textStyle: { color: INK, fontFamily: FONT, fontSize: 12 },
        valueFormatter: function (v) { return fmt(v, unit, false); },
        formatter: function (ps) {
          ps = ps.filter(function (p) { return p.seriesName !== "__total"; });
          var h = "<b>" + ps[0].axisValueLabel + "</b>", sum = 0;
          ps.forEach(function (p) {
            if (p.value === null || p.value === undefined || p.value === "-") return;
            sum += +p.value || 0;
            h += "<br>" + p.marker + p.seriesName + ": <b>" + fmt(p.value, unit, false) + "</b>";
          });
          if (spec.stack && ps.length > 1) h += (RU ? "<br>Итого: <b>" : "<br>Total: <b>") + fmt(sum, unit, false) + "</b>";
          return h;
        } },
      xAxis: horiz ? val : cat, yAxis: horiz ? cat : val,
      series: series
    };
  }

  function treemap(spec) {
    var unit = spec.unit || "kusd";
    var data = spec.data.map(function (d, i) {
      var c = /^(other|друг|прочие)/i.test(d.name) ? OTHER : PAL[i % PAL.length];
      return Object.assign({}, d, { itemStyle: { color: c } });
    });
    return {
      textStyle: { fontFamily: FONT },
      tooltip: { backgroundColor: "#fff", borderColor: "#d6dee9", textStyle: { color: INK, fontSize: 12 },
        formatter: function (p) {
          var pct = spec.total ? " (" + num(100 * p.value / spec.total, 1) + "%)" : "";
          return "<b>" + p.name + "</b><br>" + fmt(p.value, unit, false) + pct;
        } },
      series: [{
        type: "treemap", data: data, roam: false, leafDepth: spec.drill ? 1 : null, nodeClick: spec.drill ? "zoomToNode" : false,
        breadcrumb: { show: !!spec.drill, bottom: 0, itemStyle: { color: "#eef3f9", textStyle: { color: INK } } },
        width: "100%", height: spec.drill ? "88%" : "100%", top: 0,
        itemStyle: { borderColor: "#fff", borderWidth: 2, gapWidth: 2 },
        levels: [{ itemStyle: { borderColor: "#fff", borderWidth: 3, gapWidth: 3 } },
                 { colorSaturation: [0.35, 0.6], itemStyle: { borderColorSaturation: 0.7, gapWidth: 1, borderWidth: 1 } }],
        label: { show: true, color: "#fff", fontFamily: FONT, fontSize: 12, overflow: "truncate",
          formatter: function (p) {
            var pct = spec.total ? num(100 * p.value / spec.total, 1) + "%" : fmt(p.value, unit, true);
            return "{n|" + p.name + "}\n{v|" + pct + "}";
          },
          rich: { n: { fontSize: 12, color: "#fff", lineHeight: 16 }, v: { fontSize: 13, fontWeight: 700, color: "#fff" } } },
        upperLabel: { show: false }
      }]
    };
  }

  function pie(spec) {
    var unit = spec.unit || "kusd", n = spec.data.length;
    return {
      textStyle: { fontFamily: FONT },
      legend: { bottom: 0, left: "center", icon: "roundRect", itemWidth: 12, itemHeight: 12,
        textStyle: { color: INK2, fontSize: 12 } },
      tooltip: { backgroundColor: "#fff", borderColor: "#d6dee9", textStyle: { color: INK, fontSize: 12 },
        formatter: function (p) { return p.marker + "<b>" + p.name + "</b><br>" + fmt(p.value, unit, false) + " (" + num(p.percent, 1) + "%)"; } },
      series: [{ type: "pie", radius: ["48%", "72%"], center: ["50%", "44%"], avoidLabelOverlap: true,
        itemStyle: { borderColor: "#fff", borderWidth: 2 },
        label: { color: INK, fontSize: 12, formatter: function (p) { return num(p.percent, 0) + "%"; } },
        data: spec.data.map(function (d, i) {
          return Object.assign({}, d, { itemStyle: { color: d.color || (/^(other|друг|прочие)/i.test(d.name) ? OTHER : PAL[i % PAL.length]) } });
        }) }]
    };
  }

  function option(spec, w) {
    if (spec.type === "treemap") return treemap(spec);
    if (spec.type === "pie") return pie(spec);
    return cartesian(spec, w);
  }

  function mount(el, spec) {
    var chart = echarts.init(el, null, { renderer: "svg" });
    var draw = function (s) { chart.setOption(option(s, el.clientWidth), true); };
    if (spec.variants) {
      var keys = spec.order || Object.keys(spec.variants);
      var cur = spec.default || keys[0];
      var bar = document.createElement("div");
      bar.className = "seg";
      keys.forEach(function (k) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = k; if (k === cur) b.className = "on";
        b.addEventListener("click", function () {
          bar.querySelectorAll("button").forEach(function (x) { x.className = ""; });
          b.className = "on"; draw(Object.assign({}, spec, spec.variants[k]));
        });
        bar.appendChild(b);
      });
      el.parentNode.insertBefore(bar, el);
      draw(Object.assign({}, spec, spec.variants[cur]));
    } else {
      draw(spec);
    }
    if (window.ResizeObserver) new ResizeObserver(function () { chart.resize(); }).observe(el);
    else window.addEventListener("resize", function () { chart.resize(); });
  }

  function init() {
    var node = document.getElementById("chart-data");
    if (!node || !window.echarts) return;
    var specs = JSON.parse(node.textContent);
    var els = document.querySelectorAll("[data-chart]");
    var go = function (el) {
      if (el.dataset.done) return;
      el.dataset.done = "1";
      var s = specs[el.dataset.chart];
      if (s) mount(el, s);
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } });
      }, { rootMargin: "200px" });
      els.forEach(function (el) { io.observe(el); });
    } else els.forEach(go);
  }

  /* simple tabs: [data-tabs] container with buttons[data-tab] and panes[data-pane] */
  function tabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (box) {
      var btns = box.querySelectorAll("[data-tab]");
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          var grp = b.dataset.group || "";
          box.querySelectorAll('[data-tab][data-group="' + grp + '"]').forEach(function (x) { x.classList.remove("on"); });
          b.classList.add("on");
          var sel = {};
          box.querySelectorAll("[data-tab].on").forEach(function (x) { sel[x.dataset.group || ""] = x.dataset.tab; });
          box.querySelectorAll("[data-pane]").forEach(function (p) {
            var keys = p.dataset.pane.split("|"), groups = Object.keys(sel).sort(), ok = true;
            groups.forEach(function (g, i) { if (keys[i] !== undefined && keys[i] !== sel[g]) ok = false; });
            p.hidden = !ok;
          });
        });
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { init(); tabs(); });
  else { init(); tabs(); }
})();
