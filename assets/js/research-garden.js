/* Draws the research garden from the JSON in _includes/research-garden.html.
   Plants come from _data/garden.yml and flowers from _publications.
   The house, robots and cats are in garden-scene.js. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var PLANT_WIDTH = 152;
  var GROUND = 634;
  var HEIGHT = 716;
  var STEP = 52;
  var TYPES = {
    manuscripts: "Journal article",
    conferences: "Conference paper",
    books: "Book chapter",
    preprints: "Preprint"
  };
  // Petal outlines point up from the flower centre, for a flower of radius 1.
  var PETALS = {
    daisy: { count: 13, d: "M0 -.2C.17 -.45 .17 -.95 0 -1C-.17 -.95 -.17 -.45 0 -.2Z", core: 0.3 },
    round: { count: 5, d: "M0 -.1C.5 -.35 .56 -.98 0 -1C-.56 -.98 -.5 -.35 0 -.1Z", core: 0.2 },
    star: { count: 6, d: "M0 -.1C.36 -.4 .26 -.72 0 -1.05C-.26 -.72 -.36 -.4 0 -.1Z", core: 0.2 },
    cosmos: { count: 8, d: "M0 -.12C.3 -.45 .36 -.9 .2 -1L0 -.9L-.2 -1C-.36 -.9 -.3 -.45 0 -.12Z", core: 0.22 },
    poppy: { count: 4, d: "M0 0C.6 -.2 .85 -.85 .3 -.97Q0 -1.04 -.3 -.97C-.85 -.85 -.6 -.2 0 0Z", core: 0.24 }
  };

  function svg(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    if (parent) parent.appendChild(node);
    return node;
  }

  function html(name, className, text, parent) {
    var node = document.createElement(name);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  // Repeatable variation, so the garden looks the same on every visit.
  function vary(seed) {
    var x = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function drawLeaf(parent, x, y, side, size) {
    svg("path", {
      d: "M0 0C" + size * 0.3 + " " + -size * 0.55 + " " + size * 0.85 + " " + -size * 0.5 + " " + size + " " + -size * 0.25 +
        "C" + size * 0.7 + " " + size * 0.12 + " " + size * 0.3 + " " + size * 0.15 + " 0 0Z",
      transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + side + " 1)",
      class: "garden__leaf"
    }, parent);
  }

  function drawBloom(parent, plant, category) {
    var shape = PETALS[plant.petal] || PETALS.round;
    var large = category === "manuscripts";
    var radius = large ? 23 : 15.5;
    var i;
    if (category === "preprints") {
      svg("path", { d: "M0 9C-9 5 -9 -6 0 -15C9 -6 9 5 0 9Z", class: "garden__petal" }, parent);
      svg("path", { d: "M0 9C-3 3 -3 -6 0 -15C3 -6 3 3 0 9Z", fill: plant.center, opacity: 0.35 }, parent);
      svg("path", { d: "M0 12C-9 9 -10 1 -7 -3C-5 2 -2 4 0 5C2 4 5 2 7 -3C10 1 9 9 0 12Z", class: "garden__leaf" }, parent);
      return;
    }
    function ring(scale, turn, opacity) {
      for (i = 0; i < shape.count; i++) {
        svg("path", {
          d: shape.d, opacity: opacity, class: "garden__petal",
          transform: "rotate(" + (turn + i * 360 / shape.count).toFixed(1) + ") scale(" + (radius * scale).toFixed(2) + ")"
        }, parent);
      }
    }
    if (large) ring(1, 180 / shape.count, 0.6);
    ring(large ? 0.8 : 1, 0, 1);
    svg("circle", { r: (radius * shape.core * (large ? 0.9 : 1)).toFixed(1), fill: plant.center }, parent);
  }

  // Short paper name above its flower. "|" in garden_label starts a new line.
  function drawName(parent, text, x, y, radius) {
    var lines = text.split("|");
    lines.forEach(function (line, i) {
      svg("text", {
        x: x.toFixed(1), y: (y - radius - 6 - (lines.length - 1 - i) * 13).toFixed(1), class: "garden__name", "aria-hidden": "true"
      }, parent).textContent = line;
    });
  }

  function drawLabel(parent, text, since, x) {
    var words = text.split(" ");
    var lines = [""];
    words.forEach(function (word) {
      var last = lines.length - 1;
      if (lines[last] && (lines[last] + " " + word).length > 15) lines.push(word);
      else lines[last] = (lines[last] + " " + word).trim();
    });
    var node = svg("text", { x: x, y: GROUND + 28, class: "garden__label" }, parent);
    lines.forEach(function (line, i) {
      svg("tspan", { x: x, dy: i ? 17 : 0 }, node).textContent = line;
    });
    svg("tspan", { x: x, dy: 17, class: "garden__since" }, node).textContent = since;
  }

  function drawPlant(root, plant, papers, index, flowers) {
    var x = PLANT_WIDTH * (index + 0.5);
    var group = svg("g", { class: "garden__plant" }, root);
    group.style.setProperty("--night-petal", plant.color);
    group.style.setProperty("--day-petal", plant.day_color || plant.color);
    var stems = svg("g", {}, group);
    var names = svg("g", {});
    var last = papers.length - 1;
    var base = GROUND - 98 - vary(index + 7) * 14;
    var tipY = base - last * STEP;
    var lean = (vary(index + 21) - 0.5) * 10;

    // The main stem is a quadratic curve; branches start from points on it.
    var bendX = x - lean;
    var tipX = x + lean;
    function onStem(t) {
      var u = 1 - t;
      return {
        x: u * u * x + 2 * u * t * bendX + t * t * tipX,
        y: u * u * GROUND + 2 * u * t * (GROUND + tipY) / 2 + t * t * tipY
      };
    }
    svg("path", {
      d: "M" + x + " " + (GROUND + 3) + "Q" + bendX + " " + (GROUND + tipY) / 2 + " " + tipX + " " + tipY,
      pathLength: 1, class: "garden__stem"
    }, stems);

    papers.forEach(function (paper, i) {
      var side = i % 2 ? 1 : -1; // same on every plant, so neighbours do not collide
      var y = base - i * STEP;
      var fx = tipX;
      if (i < last) {
        var from = onStem((GROUND - (y + 30)) / (GROUND - tipY));
        fx = from.x + side * (37 + vary(index * 10 + i) * 5);
        svg("path", {
          d: "M" + from.x.toFixed(1) + " " + from.y.toFixed(1) + "Q" + (fx - side * 4).toFixed(1) + " " + (from.y - 4).toFixed(1) +
            " " + fx.toFixed(1) + " " + y.toFixed(1),
          pathLength: 1, class: "garden__stem garden__stem--branch"
        }, stems);
        drawLeaf(stems, from.x, from.y + 14, -side, 13 + vary(index + i * 3) * 5);
      }
      var place = svg("g", { transform: "translate(" + fx.toFixed(1) + " " + y.toFixed(1) + ")" }, group);
      var flower = svg("g", {
        class: "garden__flower", role: "button", tabindex: "-1", "aria-pressed": "false",
        "aria-label": paper.title + ". " + (TYPES[paper.category] || "Paper") + ", " + paper.year + ". " + plant.label + "."
      }, place);
      flower.style.setProperty("--delay", (0.5 + i * 0.13 + index * 0.08).toFixed(2) + "s");
      svg("circle", { r: 24, class: "garden__hit" }, flower);
      svg("circle", { r: paper.category === "manuscripts" ? 28 : 21, class: "garden__ring" }, flower);
      var bloom = svg("g", { class: "garden__bloom" }, flower);
      var sway = svg("g", { class: "garden__sway" }, bloom);
      sway.style.animationDelay = (-vary(index * 9 + i + 50) * 6).toFixed(2) + "s";
      drawBloom(sway, plant, paper.category);
      drawName(names, paper.label || "", fx, y, paper.category === "manuscripts" ? 23 : 16);
      svg("title", {}, flower).textContent = paper.title + " (" + paper.year + ")";
      flowers.push({ node: flower, paper: paper, plant: plant });
    });
    group.appendChild(names); // above the flowers, so no name is covered
    drawLabel(group, plant.label, "since " + papers[0].year, x);
  }

  function addAuthors(parent, authors) {
    var me = authors.indexOf("Xiayu Zhao");
    var shown = authors.length > 8 ? authors.slice(0, Math.max(5, me + 1)) : authors;
    shown.forEach(function (name, i) {
      if (i) parent.appendChild(document.createTextNode(", "));
      if (i === me) html("strong", "", name, parent);
      else parent.appendChild(document.createTextNode(name));
    });
    if (shown.length < authors.length) parent.appendChild(document.createTextNode(", et al."));
  }

  function showPaper(panel, item) {
    var paper = item.paper;
    panel.textContent = "";
    panel.hidden = false;
    panel.style.setProperty("--flower", item.plant.color);
    html("p", "garden__meta", item.plant.label + " · " + (TYPES[paper.category] || "Paper") + " · " + paper.year, panel);
    html("p", "garden__title", paper.title, panel);
    addAuthors(html("p", "garden__authors", "", panel), paper.authors || []);
    html("p", "garden__venue", paper.venue + (paper.note ? " (" + paper.note + ")" : ""), panel);
    html("p", "garden__summary", paper.summary, panel);
    var links = html("p", "publication-links", "", panel);
    if (paper.paper) {
      html("a", "", paper.paper.indexOf("scholar.google") > -1 ? "Google Scholar" : "Paper", links).href = paper.paper;
    }
    html("a", "", "Citation", links).href = paper.page;
  }

  function remember(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (error) { /* storage can be blocked; the choice then lasts for this page only */ }
    return null;
  }

  function addControls(garden) {
    var night = garden.querySelector("[data-set-time=night]");
    var day = garden.querySelector("[data-set-time=day]");
    var pause = garden.querySelector(".garden__pause");
    function setTime(time) {
      garden.dataset.time = time;
      night.setAttribute("aria-pressed", String(time === "night"));
      day.setAttribute("aria-pressed", String(time === "day"));
    }
    setTime(remember("garden-time") === "day" ? "day" : "night");
    [night, day].forEach(function (button) {
      button.addEventListener("click", function () {
        setTime(button.dataset.setTime);
        remember("garden-time", button.dataset.setTime);
      });
    });
    pause.hidden = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pause.addEventListener("click", function () {
      var paused = garden.classList.toggle("garden--paused");
      pause.textContent = paused ? "Play motion" : "Pause motion";
    });
    garden.querySelector(".garden__controls").hidden = false;
  }

  function build(garden) {
    var data = JSON.parse(garden.querySelector(".garden__data").textContent);
    var panel = garden.querySelector(".garden__panel");
    var width = PLANT_WIDTH * data.plants.length;
    var flowers = [];
    var root = svg("svg", {
      viewBox: "0 0 " + width + " " + HEIGHT, role: "group",
      "aria-label": "Papers by research area. Use the arrow keys to move between flowers and Enter to open one."
    });
    window.GardenScene.drawBack(root, width, GROUND, HEIGHT);
    data.plants.forEach(function (plant, i) {
      var papers = data.papers.filter(function (paper) { return paper.garden === plant.key; });
      if (papers.length) drawPlant(root, plant, papers, i, flowers);
    });
    if (!flowers.length) return;
    window.GardenScene.drawFront(root, GROUND, garden.dataset.cheese);
    addControls(garden);

    function select(item) {
      flowers.forEach(function (other) { other.node.setAttribute("aria-pressed", String(other === item)); });
      showPaper(panel, item);
    }
    // One tab stop for the garden; arrow keys move between flowers.
    function focus(index) {
      var next = (index + flowers.length) % flowers.length;
      flowers.forEach(function (item, i) { item.node.setAttribute("tabindex", i === next ? "0" : "-1"); });
      flowers[next].node.focus();
    }
    flowers[0].node.setAttribute("tabindex", "0");
    flowers.forEach(function (item, i) {
      item.node.addEventListener("click", function () { focus(i); select(item); });
      item.node.addEventListener("keydown", function (event) {
        var step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (step) focus(i + step);
        else if (event.key === "Enter" || event.key === " ") select(item);
        else return;
        event.preventDefault();
      });
    });

    garden.querySelector(".garden__scene").appendChild(root);
    garden.querySelector(".garden__key").hidden = false;

    // Stop the animation while the garden is off screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        garden.classList.toggle("garden--offscreen", !entries[entries.length - 1].isIntersecting);
      }).observe(garden);
    }

    // Grow the plants the first time the garden scrolls into view.
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("garden--seed");
      new IntersectionObserver(function (entries, observer) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        root.classList.add("garden--grow");
        observer.disconnect();
      }, { threshold: 0.15 }).observe(garden);
    }
  }

  document.querySelectorAll(".garden").forEach(build);
})();
