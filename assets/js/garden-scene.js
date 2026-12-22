/* House, sky, robots and cats for the research garden.
   research-garden.js calls GardenScene.drawBack before the plants and
   GardenScene.drawFront after them. Colors that differ between day and night
   are CSS variables in _sass/layout/_refinement.scss. */
window.GardenScene = (function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var ROOF_TOP = 68;
  var EAVE = 200;
  var LIGHT = "#eef3f9";
  var MID = "#b4c2d6";
  var SHADE = "#7f8fab";
  var DARK = "#26305a";
  var BLUE = "#6eb8e5";
  var AMBER = "#ffc76b";
  var LENS = "#8fe0ff";

  function add(parent, name, attrs) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    parent.appendChild(node);
    return node;
  }
  function merge(a, b) { return Object.assign(a, b || {}); }
  function group(parent, className) { return add(parent, "g", className ? { class: className } : {}); }
  function at(parent, x, y, sx, sy) {
    return add(parent, "g", { transform: "translate(" + x + " " + y + ") scale(" + (sx || 1) + " " + (sy || sx || 1) + ")" });
  }
  function shape(parent, d, fill, more) { return add(parent, "path", merge({ d: d, fill: fill }, more)); }
  function box(parent, x, y, w, h, r, fill, more) {
    return add(parent, "rect", merge({ x: x, y: y, width: w, height: h, rx: r, fill: fill }, more));
  }
  function dot(parent, x, y, r, fill, more) { return add(parent, "circle", merge({ cx: x, cy: y, r: r, fill: fill }, more)); }
  function oval(parent, x, y, rx, ry, fill, more) {
    return add(parent, "ellipse", merge({ cx: x, cy: y, rx: rx, ry: ry, fill: fill }, more));
  }
  function line(parent, d, stroke, width, more) {
    return add(parent, "path", merge({
      d: d, fill: "none", stroke: stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round"
    }, more));
  }
  // Repeatable variation, so the scene looks the same on every visit.
  function vary(seed) {
    var x = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function gradients(root) {
    var defs = add(root, "defs");
    function make(id, stops) {
      var node = add(defs, "linearGradient", { id: "garden-" + id, x1: 0, y1: 0, x2: 0, y2: 1 });
      stops.forEach(function (stop) {
        add(node, "stop", { offset: stop[0], "stop-color": stop[1], "stop-opacity": stop[2] === undefined ? 1 : stop[2] });
      });
    }
    make("sky-night", [[0, "#2a2458"], [0.6, "#6a4a86"], [1, "#c97f8e"]]);
    make("sky-day", [[0, "#6fbdea"], [1, "#d9f0fa"]]);
    make("lamp", [[0, "#ffe2a0"], [1, "#f3a94f"]]);
    make("pane", [[0, "#e6f6fd"], [1, "#93cbe8"]]);
    make("shell", [[0, "#ffffff"], [1, "#b9c7da"]]);
    make("tank", [[0, "#a6e1fb"], [1, "#4a9fd2"]]);
    make("beam-night", [[0, "#8fe0ff", 0.6], [1, "#8fe0ff", 0.08]]);
    make("beam-day", [[0, "#d8f6ff", 0.85], [1, "#d8f6ff", 0.25]]);
    make("eave", [[0, "#10163a", 0.4], [1, "#10163a", 0]]);
    var clip = add(defs, "clipPath", { id: "garden-roof" });
    shape(clip, "M92 " + ROOF_TOP + "H668L762 " + EAVE + "H-2Z", "#fff");
  }

  function drawSky(root, width) {
    var night = group(root, "garden__night");
    var day = group(root, "garden__day");
    var i;
    box(night, 0, 0, width, 260, 0, "url(#garden-sky-night)");
    for (i = 0; i < 40; i++) {
      dot(night, (vary(i) * width).toFixed(1), (vary(i + 90) * 60).toFixed(1), (0.5 + vary(i + 40) * 0.8).toFixed(2), "#fff", { opacity: 0.6 });
    }
    dot(night, 52, 46, 40, "#f6ecc9", { opacity: 0.07 });
    shape(night, "M52 22a24 24 0 1 0 20 38a20 20 0 0 1 -20 -38Z", "#f6ecc9");

    box(day, 0, 0, width, 260, 0, "url(#garden-sky-day)");
    var sun = at(day, 50, 46);
    var rays = group(sun, "garden__rays");
    for (i = 0; i < 12; i++) line(rays, "M0 -29V-37", "#ffd35c", 3, { transform: "rotate(" + i * 30 + ")" });
    dot(sun, 0, 0, 22, "#ffd35c");
    dot(sun, 0, 0, 17, "#ffe38f");
    [[180, 26, 1], [470, 20, 0.8], [690, 40, 1.1]].forEach(function (cloud, n) {
      var drift = group(at(day, cloud[0], cloud[1], cloud[2]), "garden__cloud");
      drift.style.animationDelay = -n * 9 + "s";
      shape(drift, "M-30 10q-12 0 -12 -9t13 -9q3 -11 16 -11t17 10q14 -4 18 7q12 0 12 7t-10 5Z", "#fff", { opacity: 0.92 });
    });
    shape(root, "M0 196Q40 150 80 176V260H0ZM680 176Q730 146 760 176V260H680Z", "", { class: "garden__hill" });
  }

  function drawWall(root, ground) {
    var i;
    box(root, 0, EAVE, 760, ground - EAVE + 4, 0, "", { class: "garden__side" });
    box(root, 28, EAVE - 4, 704, ground - EAVE + 8, 0, "", { class: "garden__wall" });
    for (i = 0; 214 + i * 16 < ground - 22; i++) line(root, "M28 " + (214 + i * 16) + "H732", "", 1.2, { class: "garden__board" });
    box(root, 28, EAVE - 4, 7, ground - EAVE + 4, 0, "", { class: "garden__corner" });
    box(root, 725, EAVE - 4, 7, ground - EAVE + 4, 0, "", { class: "garden__corner" });
    box(root, 35, ground - 22, 690, 26, 0, "", { class: "garden__base" });

    box(root, 639, 223, 62, 64, 2, "", { class: "garden__trim" });
    box(root, 642, 226, 56, 58, 0, "url(#garden-pane)", { class: "garden__day" });
    line(root, "M650 262L672 234M660 270L688 236", "#fff", 3, { opacity: 0.6, class: "garden__day" });
    box(root, 642, 226, 56, 58, 0, "url(#garden-lamp)", { class: "garden__night" });
    line(root, "M670 226V284M642 255H698", "", 2.6, { class: "garden__trim-line" });
  }

  function drawRoof(root) {
    box(root, 556, 30, 36, 44, 0, "", { class: "garden__chimney" });
    box(root, 551, 24, 46, 8, 1, "", { class: "garden__chimney-cap" });
    var roof = add(group(root), "g", { "clip-path": "url(#garden-roof)" });
    var tab = 30;
    var row = 14.7;
    box(roof, -10, ROOF_TOP, 780, EAVE - ROOF_TOP, 0, "", { class: "garden__gap" });
    // Draw the bottom row first, so each row overlaps the one below it.
    for (var r = 8; r >= 0; r--) {
      for (var c = -1; c < 27; c++) {
        var x = -10 + c * tab + (r % 2 ? tab / 2 : 0) + 0.5;
        var y = ROOF_TOP + r * row;
        if (x + tab < 92 - (r + 1) * row * 0.72 || x > 668 + (r + 1) * row * 0.72) continue;
        var bottom = "V" + (y + row - 2.7) + "q0 4.5 -4.5 4.5h-20q-4.5 0 -4.5 -4.5Z";
        shape(roof, "M" + x + " " + y + "h29" + bottom, "", { class: "garden__gap", transform: "translate(0 2)" });
        shape(roof, "M" + x + " " + y + "h29" + bottom, "", { class: "garden__shingle-" + Math.floor(vary(5 + r * 31 + c * 7) * 5) });
      }
    }
    // Missing and damaged shingles.
    [[195, 127, "#231b36"], [210, 141.5, "#231b36"], [436, 97.5, "#a3402f"], [572, 156.5, "#a3402f"], [601, 156.5, "#231b36"]].forEach(function (d) {
      box(roof, d[0], d[1], 28, 14, 1, d[2]);
    });
    box(root, 88, 63, 584, 8, 3, "", { class: "garden__ridge" });
    box(root, 0, EAVE, 760, 18, 0, "url(#garden-eave)");
    box(root, -4, EAVE - 4, 768, 9, 3, "", { class: "garden__trim" });
    // Detection boxes, as a vision model would draw them.
    [[186, 119, 60, 41], [428, 90, 46, 28], [562, 148, 76, 29]].forEach(function (d, i) {
      var x = d[0], y = d[1], w = d[2], h = d[3];
      line(root, "M" + x + " " + (y + 7) + "V" + y + "h7M" + (x + w - 7) + " " + y + "h7v7M" + (x + w) + " " + (y + h - 7) +
        "v7h-7M" + (x + 7) + " " + (y + h) + "h-7v-7", "#ffc04d", 2, { class: "garden__detect" }).style.animationDelay = i * 0.8 + "s";
    });
  }

  function rotor(parent, x, y, radius) {
    oval(at(parent, x, y), 0, 0, radius, 2.8, "#dff1fc", { opacity: 0.6, class: "garden__rotor" });
    box(parent, x - 2.2, y, 4.4, 7, 1.5, DARK);
  }
  function wheel(parent, x, y, radius) {
    var hub = group(at(parent, x, y), "garden__wheel");
    dot(hub, 0, 0, radius, DARK);
    dot(hub, 0, 0, radius * 0.42, MID);
    line(hub, "M0 " + -radius * 0.7 + "V" + radius * 0.7, MID, 1);
  }
  // Hybrid UAV-UGV: a quadcopter carrying a wheeled ground module.
  function drawHybrid(g) {
    line(g, "M-12 -2L-27 -9M12 -2L27 -9", SHADE, 3);
    rotor(g, -27, -15, 15);
    rotor(g, 27, -15, 15);
    line(g, "M-14 1L-42 -3M14 1L42 -3", MID, 4.2);
    rotor(g, -43, -10, 20);
    rotor(g, 43, -10, 20);
    shape(g, "M-20 0Q-18 -11 0 -11Q18 -11 20 0Q19 8 0 8Q-19 8 -20 0Z", "url(#garden-shell)");
    shape(g, "M-10 -7Q0 -13 10 -7L8 -3H-8Z", DARK);
    dot(g, -16, 1, 1.8, "#ff7d7d");
    dot(g, 16, 1, 1.8, "#7df0a8");
    box(g, -7, 8, 14, 4, 1, SHADE);
    box(g, -25, 12, 50, 9, 4, "url(#garden-shell)");
    box(g, -14, 14.5, 28, 3, 1.5, BLUE);
    [-18, 0, 18].forEach(function (x) { wheel(g, x, 24, 7); });
    dot(g, 29, 13, 4.6, DARK);
    dot(g, 30.5, 13.5, 2, LENS);
  }

  function water(parent, d, drops) {
    line(parent, d, "", 2.4, { class: "garden__water" });
    drops.forEach(function (p, i) {
      shape(at(parent, p[0], p[1]), "M0 -4q3 4 0 6q-3 -2 0 -6Z", "", { class: "garden__drop" }).style.animationDelay = -i * 0.3 + "s";
    });
  }
  function shadow(parent, radius) { oval(parent, 0, 1, radius, 3, "#0b1a2a", { opacity: 0.35 }); }

  function drawRover(g) {
    shadow(g, 32);
    box(g, -20, -46, 24, 24, 5, "url(#garden-tank)", { stroke: LIGHT, "stroke-width": 1.6 });
    shape(g, "M-18 -36q6 -3 10 0t10 0V-26q0 3 -3 3H-15q-3 0 -3 -3Z", "#2f86bb", { opacity: 0.75 });
    box(g, -13, -50, 10, 4, 1.5, SHADE);
    box(g, -28, -24, 56, 13, 5, "url(#garden-shell)");
    box(g, -22, -20, 20, 4, 2, BLUE);
    line(g, "M12 -24V-44L27 -52", SHADE, 4);
    dot(g, 12, -44, 3.2, DARK);
    dot(g, 12, -24, 3.2, DARK);
    shape(g, "M25 -56L34 -55L33 -47L25 -49Z", DARK);
    box(g, 17, -34, 14, 11, 3.5, DARK);
    dot(g, 26, -28.5, 2.6, AMBER);
    [-20, 0, 20].forEach(function (x) { wheel(g, x, -7, 8); });
    water(g, "M33 -50Q52 -52 58 -8", [[47, -41], [55, -26], [59, -10], [62, -16]]);
  }

  function drawHumanoid(g) {
    shadow(g, 17);
    line(g, "M-5 -32L-8 -17L-7 -3", SHADE, 7);
    line(g, "M5 -32L9 -17L7 -3", LIGHT, 7);
    box(g, -13, -4, 12, 5, 2.2, DARK);
    box(g, 2, -4, 13, 5, 2.2, DARK);
    dot(g, 8.6, -17, 2.4, BLUE);
    dot(g, -7.6, -17, 2.4, BLUE);
    line(g, "M-7 -55L-14 -43L-4 -37", SHADE, 5);
    shape(g, "M-11 -60Q0 -65 11 -60L8 -34Q0 -31 -8 -34Z", "url(#garden-shell)");
    dot(g, 1, -50, 3.3, BLUE);
    box(g, -3, -67, 6, 6, 2, SHADE);
    var head = group(at(g, 0, -66), "garden__nod");
    box(head, -9, -16, 19, 17, 7, "url(#garden-shell)");
    box(head, -2, -12, 12, 8, 4, DARK);
    dot(head, 2, -8, 1.4, LENS);
    dot(head, 7, -8, 1.4, LENS);
    line(head, "M0 -16V-21", SHADE, 1.6);
    dot(head, 0, -22, 1.8, AMBER);
    line(g, "M9 -56L16 -46L27 -46", LIGHT, 5.2);
    line(g, "M24 -43Q31 -54 38 -43", "#3f93c6", 2.4);
    shape(g, "M22 -43H40L38 -28H24Z", BLUE);
    shape(g, "M39 -34L52 -44L54 -41L39 -29Z", BLUE);
    shape(g, "M50 -47L57 -42L54 -38Z", "#3f93c6");
    water(g, "M55 -41Q66 -38 68 -8", [[60, -34], [66, -22], [70, -10], [62, -18]]);
  }

  function drawHexapod(g, watering) {
    shadow(g, 34);
    line(group(g, "garden__step"), "M-14 -20L-26 -30L-30 0M0 -20L-8 -32L-7 0M14 -20L24 -31L22 0", SHADE, 3.6);
    box(g, -23, -27, 46, 12, 6, "url(#garden-shell)");
    box(g, -14, -23, 18, 3.6, 1.8, BLUE);
    var near = group(g, "garden__step garden__step--near");
    line(near, "M-16 -18L-34 -27L-40 0M2 -18L8 -31L10 0M17 -18L32 -28L36 0", LIGHT, 4);
    [[-34, -27], [8, -31], [32, -28]].forEach(function (p) { dot(near, p[0], p[1], 2.6, DARK); });
    box(g, 17, -33, 14, 11, 4, DARK);
    dot(g, 26.5, -27.5, 2.6, LENS);
    if (watering) {
      box(g, -16, -42, 24, 15, 6, "url(#garden-tank)", { stroke: LIGHT, "stroke-width": 1.4 });
      line(g, "M4 -40Q14 -52 26 -47", SHADE, 3);
      shape(g, "M24 -51L33 -47L27 -42Z", DARK);
      water(g, "M30 -46Q48 -48 53 -8", [[44, -38], [51, -24], [55, -10], [46, -22]]);
    }
  }

  // A cat facing right, standing on y = 0. Legs swing from the hip.
  function drawCat(g, coat) {
    function leg(x, y, far, phase) {
      var swing = group(at(g, x, y), "garden__leg");
      swing.style.animationDelay = "calc(var(--stride) * " + phase + ")";
      var color = far ? coat.far : coat.fur;
      line(swing, "M0 0L" + (x < 0 ? "-2 6L0 12" : "1 6L0 12"), color, 5);
      line(swing, "M0 12.4H2.4", far ? coat.farPaw : coat.paw, 4);
    }
    leg(-11, -14, true, -0.35);
    leg(12, -14, true, -0.85);
    var tail = group(at(g, -17, -22), "garden__tail");
    line(tail, "M0 0C-12 0 -11 -13 -20 -16", coat.fur, 4.6);
    line(tail, "M-7.6 -3.4L-9.9 -6.4M-12 -9.5L-13.4 -12.6", coat.stripe, 4.6, { "stroke-linecap": "butt" });
    dot(tail, -20, -16, 2.3, coat.stripe);
    var body = group(g, "garden__body");
    shape(body, "M-19 -20C-19 -28 -10 -28 0 -26.5C8 -27.5 18 -29 19 -20C19 -12 12 -11 0 -12C-10 -10.5 -19 -11 -19 -20Z", coat.fur);
    shape(body, "M10 -12.3C17 -12 19.4 -15 19 -21C14 -20 11 -17 10 -12.3Z", coat.chest);
    line(body, "M-12 -26.4L-11 -20.5M-6 -26.4L-5.4 -20.5M0 -25.8V-20.5M6 -26L5.6 -21", coat.stripe, 2.2);
    var head = group(at(g, 21, -28), "garden__head");
    shape(head, "M-8 -4L-7 -13.5L-1 -8.4ZM2 -8.4L8 -13L8.6 -3.4Z", coat.fur);
    shape(head, "M-6.2 -6.6L-5.8 -11L-2.8 -8.2ZM4 -8.2L7 -10.6L7.2 -6Z", "#f0a7a0");
    oval(head, 0, -1, 9.4, 8.2, coat.fur);
    line(head, "M-2 -8.6L-1.4 -5.6M1.4 -8.8V-5.6M4.6 -8.2L4 -5.6", coat.stripe, 1.5);
    oval(head, 3.6, 2.4, 5, 3.6, coat.chest);
    oval(head, -1.4, -1.6, 1.5, 1.9, "#2a2430");
    oval(head, 6, -1.6, 1.4, 1.9, "#2a2430");
    dot(head, -0.9, -2.3, 0.55, "#fff");
    dot(head, 6.4, -2.3, 0.55, "#fff");
    shape(head, "M2.8 0.8H5.2L4 2.2Z", "#d9746c");
    line(head, "M0 2.6L-7 1.6M0 3.8L-6.6 4.8M7.6 2.6L13 1.6M7.6 3.8L12.6 5", coat.whisker, 0.6);
    leg(-14, -14, false, 0);
    leg(14, -14, false, -0.5);
  }

  function drawGround(root, width, ground, height) {
    shape(root, "M0 " + ground + "Q190 " + (ground - 8) + " 380 " + ground + "T" + width + " " + (ground - 2) + "V" + height + "H0Z", "", { class: "garden__ground" });
    for (var i = 0; i < 80; i++) {
      var h = 5 + vary(i + 400) * 9;
      line(root, "M" + (vary(i + 300) * width).toFixed(1) + " " + (ground + 2) + "q" + (vary(i + 500) * 6 - 3).toFixed(1) + " " + (-h / 2).toFixed(1) +
        " " + (vary(i + 600) * 8 - 4).toFixed(1) + " " + (-h).toFixed(1), "", 1.3, { class: "garden__grass" });
    }
  }

  function drawBack(root, width, ground, height) {
    gradients(root);
    drawSky(root, width);
    drawWall(root, ground);
    drawRoof(root);

    drawHexapod(group(at(root, 500, 146), "garden__creep"), false);
    drawHybrid(group(at(root, 668, 112, 0.9), "garden__drive"));

    var patrol = group(root, "garden__patrol");
    ["night", "day"].forEach(function (time) {
      shape(patrol, "M315 57L300 124L196 168L168 118Z", "url(#garden-beam-" + time + ")", { class: "garden__" + time });
    });
    drawHybrid(add(at(patrol, 352, 42, -1.2, 1.2), "g", { transform: "rotate(-6)" }));

    drawGround(root, width, ground, height);
  }

  function drawFront(root, ground, cheeseUrl) {
    drawRover(at(root, 150, ground + 4, 0.92));
    drawHumanoid(at(root, 440, ground + 4, 0.98));
    drawHexapod(at(root, 606, ground + 4, -0.88, 0.88), true);

    var stray = group(at(root, 0, ground + 8, 1.05), "garden__cat garden__cat--stray");
    drawCat(stray, {
      fur: "#8e97a8", far: "#6c7587", stripe: "#5a6274", chest: "#f4f5f8", paw: "#f4f5f8", farPaw: "#cfd5de", whisker: "#dfe4ec"
    });

    var link = add(root, "a", {
      href: cheeseUrl, class: "garden__cheese", "aria-label": "Cheese, my orange cat, walking on the roof. Open the photo album."
    });
    // The site's smooth-scroll plugin reads these from every link, and SVG links lack them.
    link.hash = "";
    link.hostname = window.location.hostname;
    link.pathname = cheeseUrl;
    var cheese = group(at(link, 0, EAVE - 3, 1.2), "garden__cat garden__cat--cheese");
    box(cheese, -42, -46, 80, 48, 8, "transparent", { class: "garden__cheese-target" });
    drawCat(cheese, {
      fur: "#f3be6b", far: "#d59a4c", stripe: "#d98f3f", chest: "#fdebcb", paw: "#fdebcb", farPaw: "#e8cfa2", whisker: "#fff6e4"
    });
  }

  return { drawBack: drawBack, drawFront: drawFront };
})();
