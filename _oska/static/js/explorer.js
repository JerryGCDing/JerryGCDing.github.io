/* The skeleton explorer: one photograph, its VerteSkel reference, OSKA in the Open and Oracle settings, and the
   baselines of the paper's qualitative figures, drawn as the paper's figures draw them. Kept to ES5 so the site's
   minifier can parse it. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var PART = {axial: "#BE123C", forelimbs: "#0F766E", hindlimbs: "#6D28D9", tail: "#B45309",
              trunk: "#2563EB", median: "#2563EB"};
  var STATUS = {observed: "observed", inferred: "inferred", pruned: "pruned"};
  /* Grouped by setting; ours marks OSKA's chips, noStatus a method that reports no placement status. */
  var GROUPS = [
    {name: "VerteSkel", views: [
      {key: "reference", tab: "Reference", label: "VerteSkel reference",
       note: "<strong>Reference:</strong> the expert-adjudicated VerteSkel skeleton.",
       status: {observed: "visible", inferred: "inferred", pruned: "not locatable"}}]},
    {name: "Open", views: [
      {key: "open", tab: "OSKA", label: "OSKA · Open", ours: true,
       note: "<strong>OSKA, Open:</strong> given only the photograph, with no species label, landmark list or " +
             "connectivity template, OSKA <em>infers the landmark inventory itself</em>."},
      {key: "direct_open", tab: "Direct VLM", label: "Direct VLM · Open",
       note: "<strong>Direct VLM, Open:</strong> the same VLM (GPT-6 Astra), with the same inputs as OSKA Open, " +
             "predicts the whole skeleton in a single call."},
      {key: "single_open", tab: "Single prompt", label: "Single prompt · Open",
       note: "<strong>Single prompt, Open:</strong> the same VLM in a single call, with OSKA’s instructions " +
             "consolidated into one prompt."}]},
    {name: "Oracle", views: [
      {key: "oracle", tab: "OSKA", label: "OSKA · Oracle", ours: true,
       note: "<strong>OSKA, Oracle:</strong> given the reference landmark names and definitions, OSKA predicts " +
             "connectivity, coordinates and placement statuses."},
      {key: "direct_oracle", tab: "Direct VLM", label: "Direct VLM · Oracle",
       note: "<strong>Direct VLM, Oracle:</strong> the same VLM (GPT-6 Astra), given the reference landmark names " +
             "and definitions, places them in a single call."},
      {key: "single_oracle", tab: "Single prompt", label: "Single prompt · Oracle",
       note: "<strong>Single prompt, Oracle:</strong> the same VLM in a single call, with OSKA’s instructions and " +
             "the reference landmark names and definitions in one prompt."},
      {key: "gkdt", tab: "GKDT-H", label: "GKDT-H · Oracle", noStatus: true,
       note: "<strong>GKDT-H, Oracle:</strong> given the reference landmark list. It returns points only: they are " +
             "joined by the reference’s connections, and no placement status is reported."}]},
    {name: "Fixed-17", views: [
      {key: "xpose", tab: "X-Pose", label: "X-Pose · Fixed-17", noStatus: true,
       note: "<strong>X-Pose, Fixed-17:</strong> prompted with “animal”, it localizes the 17 AP-10K landmark " +
             "classes, whatever the animal. No placement status is reported."}]}
  ];
  var VIEWS = [];
  GROUPS.forEach(function (g) {
    g.views.forEach(function (v) { v.status = v.status || STATUS; VIEWS.push(v); });
  });
  var LICENSE = {"cc-by-nc": "CC BY-NC 4.0", "cc-by": "CC BY 4.0", "cc0": "CC0", "cc-by-sa": "CC BY-SA 4.0"};

  var data = null;
  var current = {example: 0, view: 0};
  VIEWS.forEach(function (v, i) { if (v.key === "open") current.view = i; });
  var refs = {points: [], rows: []};

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  function html(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* A status marker as a small standalone icon: filled observed, ring inferred, cross pruned. */
  function icon(colour, status) {
    var svg = el("svg", {viewBox: "0 0 14 14", "aria-hidden": "true"});
    if (status === "observed") el("circle", {cx: 7, cy: 7, r: 5, fill: colour}, svg);
    else if (status === "inferred") el("circle", {cx: 7, cy: 7, r: 4.2, fill: "none", stroke: colour, "stroke-width": 2}, svg);
    else el("path", {d: "M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5", stroke: colour, "stroke-width": 2,
                     "stroke-linecap": "round"}, svg);
    return svg;
  }

  function highlight(index) {
    refs.points.forEach(function (g, i) {
      if (!g) return;
      g.classList.toggle("dim", index !== null && i !== index);
      g.querySelector(".label").style.display = i === index ? "" : "none";
    });
    refs.lines.forEach(function (line) {
      line.classList.toggle("dim", index !== null);
    });
    refs.rows.forEach(function (row, i) {
      row.classList.toggle("on", i === index);
    });
  }

  function draw() {
    var ex = data.examples[current.example];
    var view = VIEWS[current.view];
    var sk = ex.views[view.key];
    var svg = document.getElementById("canvas");
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 " + ex.w + " " + ex.h);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");

    /* One unit is a pixel of a 900 px wide stage, whatever the image's size. */
    var u = Math.max(ex.w, ex.h * 1.5) / 900;
    var defs = el("defs", {}, svg);
    var clip = el("clipPath", {id: "frame"}, defs);
    el("rect", {x: 0, y: 0, width: ex.w, height: ex.h, rx: 14 * u}, clip);
    el("image", {href: ex.image, x: 0, y: 0, width: ex.w, height: ex.h, "clip-path": "url(#frame)"}, svg);

    var lines = el("g", {}, svg);
    refs.lines = [lines];
    [["#fff", 6], [null, 3]].forEach(function (pass) {
      sk.curves.forEach(function (c) {
        el("polyline", {points: c.xy.map(function (q) { return q[0] + "," + q[1]; }).join(" "), fill: "none",
                        stroke: pass[0] || PART[c.c], "stroke-width": pass[1] * u, "stroke-linejoin": "round",
                        "stroke-linecap": "round"}, lines);
      });
      sk.links.forEach(function (l, i) {
        var a = sk.points[l[0]], b = sk.points[l[1]];
        el("line", {x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: pass[0] || PART[sk.linkColours[i]],
                    "stroke-width": pass[1] * u, "stroke-linecap": "round"}, lines);
      });
    });

    refs.points = sk.points.map(function (p, i) {
      if (p.x === null) return null;
      var colour = PART[p.c];
      var g = el("g", {}, svg);
      el("circle", {cx: p.x, cy: p.y, r: 8 * u, fill: "#fff"}, g);
      if (p.s === "observed") el("circle", {cx: p.x, cy: p.y, r: 5.6 * u, fill: colour}, g);
      else el("circle", {cx: p.x, cy: p.y, r: 4.6 * u, fill: "#fff", stroke: colour, "stroke-width": 2.4 * u}, g);
      var right = p.x < ex.w * 0.7;
      var label = el("text", {x: p.x + (right ? 12 : -12) * u, y: p.y + 4.5 * u, "text-anchor": right ? "start" : "end",
                              "font-size": 14 * u, "stroke-width": 4 * u, fill: colour, "class": "label"}, g);
      label.textContent = p.n;
      label.style.display = "none";
      var hit = el("circle", {cx: p.x, cy: p.y, r: 13 * u, fill: "transparent"}, g);
      hit.addEventListener("mouseenter", function () { highlight(i); scrollRow(i); });
      hit.addEventListener("mouseleave", function () { highlight(null); });
      return g;
    });

    document.getElementById("stage-label").textContent = view.label;
  }

  function scrollRow(i) {
    var row = refs.rows[i], list = document.getElementById("list");
    if (!row) return;
    var top = row.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - row.offsetHeight) {
      list.scrollTop = top - list.clientHeight / 2;
    }
  }

  function panel() {
    var ex = data.examples[current.example];
    var view = VIEWS[current.view];
    var sk = ex.views[view.key];

    document.getElementById("view-note").innerHTML = view.note;   /* constant strings above */
    var n = {observed: 0, inferred: 0, pruned: 0};
    sk.points.forEach(function (p) { n[p.s] += 1; });
    document.getElementById("counts").textContent = view.noStatus ?
      (n.observed + n.inferred) + " placed · no placement status" :
      (n.observed + n.inferred) + " placed (" + n.observed + " " + view.status.observed + ", " + n.inferred + " " +
      view.status.inferred + ") · " + n.pruned + " " + view.status.pruned;

    var list = document.getElementById("list");
    list.innerHTML = "";
    list.scrollTop = 0;
    refs.rows = [];
    var groups = [], byName = {};
    sk.points.forEach(function (p, i) {
      if (!(p.g in byName)) { byName[p.g] = {name: p.g, colour: PART[p.c], items: []}; groups.push(byName[p.g]); }
      byName[p.g].items.push(i);
    });
    groups.forEach(function (g) {
      var box = html("div", "group", null, list);
      var h = html("h3", null, g.name, box);
      h.style.color = g.colour;
      g.items.forEach(function (i) {
        var p = sk.points[i];
        var row = html("div", "row" + (p.x === null ? " pruned" : ""), null, box);
        row.appendChild(icon(PART[p.c], p.s));
        html("span", "n", p.n, row);
        html("span", "s", view.noStatus ? "" : view.status[p.s], row);
        if (p.x !== null) {
          row.addEventListener("mouseenter", function () { highlight(i); });
          row.addEventListener("mouseleave", function () { highlight(null); });
        }
        refs.rows[i] = row;
      });
    });

    var legend = document.getElementById("legend");
    legend.innerHTML = "";
    if (view.noStatus) {
      var only = html("span", null, null, legend);
      only.appendChild(icon("#4B5563", "observed"));
      html("em", null, "placed", only);
      only.appendChild(document.createTextNode(" (no status reported)"));
      return;
    }
    ["observed", "inferred", "pruned"].forEach(function (s) {
      var span = html("span", null, null, legend);
      span.appendChild(icon("#4B5563", s));
      html("em", null, view.status[s], span);
      if (s === "pruned") span.appendChild(document.createTextNode(" (no coordinate)"));
    });
  }

  function credit() {
    var ex = data.examples[current.example];
    var c = ex.credit;
    var p = document.getElementById("credit");
    p.innerHTML = "";
    html("span", "common", ex.common + " ", p);
    html("em", null, "(" + ex.scientific + ")", p);
    /* The observer's credit as iNaturalist gives it; its license abbreviation links the license. */
    var m = /^(.*)\((CC[^)]*)\)\s*$/.exec(c.text);
    p.appendChild(document.createTextNode(". Photo " + (m ? m[1] + "(" : c.text + " (")));
    var lic = html("a", null, m ? m[2] : LICENSE[c.license] || c.license, p);
    lic.href = c.licenseUrl;
    p.appendChild(document.createTextNode("), via "));
    var src = html("a", null, "iNaturalist", p);
    src.href = c.source;
    p.appendChild(document.createTextNode("."));
  }

  function select() {
    Array.prototype.forEach.call(document.querySelectorAll(".animal"), function (b, i) {
      b.setAttribute("aria-selected", i === current.example ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll(".view"), function (b, i) {
      b.setAttribute("aria-selected", i === current.view ? "true" : "false");
    });
    draw();
    panel();
    credit();
    if (history.replaceState) {
      history.replaceState(null, "", "#" + data.examples[current.example].id + "/" + VIEWS[current.view].key);
    }
  }

  /* A link such as #big_brown_bat/reference opens that image and view. */
  function fromHash() {
    var parts = location.hash.replace(/^#/, "").split("/");
    data.examples.forEach(function (ex, i) { if (ex.id === parts[0]) current.example = i; });
    VIEWS.forEach(function (v, i) { if (v.key === parts[1]) current.view = i; });
  }

  function init(json) {
    data = json;
    var animals = document.getElementById("animals");
    data.examples.forEach(function (ex, i) {
      var b = html("button", "animal", null, animals);
      b.type = "button";
      b.setAttribute("role", "tab");
      var img = html("img", null, null, b);
      img.src = ex.image;
      img.alt = "";
      var t = html("span", null, null, b);
      html("span", "common", ex.common, t);
      html("span", "plan", ex.bodyPlan, t);
      b.addEventListener("click", function () { current.example = i; select(); });
    });
    var views = document.getElementById("views");
    GROUPS.forEach(function (g) {
      html("span", "setting", g.name, views);
      var chips = html("div", "chips", null, views);
      g.views.forEach(function (v) {
        var i = VIEWS.indexOf(v);
        var b = html("button", "view" + (v.ours ? " ours" : ""), v.tab, chips);
        b.type = "button";
        b.setAttribute("role", "tab");
        b.addEventListener("click", function () { current.view = i; select(); });
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      var n = data.examples.length;
      if (e.key === "ArrowRight") { current.example = (current.example + 1) % n; select(); }
      if (e.key === "ArrowLeft") { current.example = (current.example + n - 1) % n; select(); }
    });
    fromHash();
    select();
  }

  var copy = document.getElementById("copy-bibtex");
  if (copy) {
    copy.addEventListener("click", function () {
      var text = document.getElementById("bibtex-text").textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () {
          copy.textContent = "Copied";
          setTimeout(function () { copy.textContent = "Copy"; }, 1500);
        });
      }
    });
  }

  /* Always revalidate the data: a cached copy older than this script lacks the views it lists. */
  fetch("static/data/explorer.json", {cache: "no-cache"})
    .then(function (r) { return r.json(); })
    .then(init);
})();
