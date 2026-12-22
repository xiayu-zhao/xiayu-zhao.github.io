/* Draws the research garden from the JSON in _includes/research-garden.html.
   Plants come from _data/garden.yml and flowers from _publications.
   A paper with two keys in `garden` grows between those two plants, which must be neighbours.
   The house, robots and cats are in garden-scene.js. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var WIDTH = 1000;
  var HEIGHT = 580;
  var GROUND = 500;
  var FIRST_PLANT = 107;
  var PLANT_STEP = 194;
  // Heights above the ground: two rows of side flowers, the top of each plant,
  // and the flower between two plant tops.
  var ROWS = [92, 172];
  var TIP = 226;
  var BETWEEN_TIPS = 240;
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

  function plantX(index) { return FIRST_PLANT + index * PLANT_STEP; }

  // Gives every paper a place. Papers arrive oldest first, so newer ones go higher.
  // Room: 5 papers on one plant, and up to 3 shared between two neighbours.
  function placePapers(plants, papers) {
    var places = [];
    var taken = {}; // "gap,row,side" for flowers that sit beside a plant
    function sharedAfter(index) {
      return papers.filter(function (paper) { return paper.plants.length === 2 && paper.plants[0] === index; });
    }
    function place(paper, x, height) { places.push({ paper: paper, x: x, height: height }); }

    plants.forEach(function (plant, index) {
      var own = papers.filter(function (paper) { return paper.plants.length === 1 && paper.plants[0] === index; });
      var x = plantX(index);
      if (own.length) place(own.pop(), x, TIP);
      // Fill the side with fewer shared flowers first.
      var side = sharedAfter(index - 1).length <= sharedAfter(index).length ? -1 : 1;
      if (index === plants.length - 1) side = 1;
      if (index === 0) side = -1;
      var spots = own.length > 2 ? [[0, side], [0, -side], [1, side], [1, -side]] : [[0, side], [1, side]];
      own.forEach(function (paper, i) {
        if (!spots[i]) return noRoom(paper);
        place(paper, x + spots[i][1] * 45, ROWS[spots[i][0]]);
        taken[[spots[i][1] < 0 ? index - 1 : index, spots[i][0], spots[i][1]]] = true;
      });
    });

    plants.forEach(function (plant, index) {
      var spots = [];
      ROWS.forEach(function (height, row) {
        var left = taken[[index, row, 1]]; // a flower of this plant
        var right = taken[[index, row, -1]]; // a flower of the next plant
        if (!left || !right) spots.push([left ? 122 : right ? 72 : 97, height]);
      });
      spots.push([97, BETWEEN_TIPS]);
      sharedAfter(index).forEach(function (paper, i) {
        if (!spots[i]) return noRoom(paper);
        place(paper, plantX(index) + spots[i][0], spots[i][1]);
      });
    });
    return places.sort(function (a, b) { return a.x - b.x || a.height - b.height; });
  }

  function noRoom(paper) { console.warn("The research garden has no room for: " + paper.title); }

  function drawBranch(parent, x, place) {
    var side = place.x > x ? 1 : -1;
    var y = GROUND - place.height;
    var d;
    if (place.height === BETWEEN_TIPS) {
      // Rise close to the stem, to stay above the names in the row below.
      d = "M" + x + " " + (y + 58) + "C" + (x + side * 2) + " " + (y + 18) + " " + (x + side * 28) + " " + (y + 11) + " " + place.x + " " + (y + 5);
    } else {
      d = "M" + x + " " + (y + 28) + "Q" + (place.x - side * 6) + " " + (y + 24) + " " + place.x + " " + y;
    }
    svg("path", { d: d, pathLength: 1, class: "garden__stem garden__stem--branch" }, parent);
  }

  function drawFlower(parent, plants, place, index) {
    var paper = place.paper;
    var large = paper.category === "manuscripts";
    var at = svg("g", { transform: "translate(" + place.x + " " + (GROUND - place.height) + ")" }, parent);
    var flower = svg("g", {
      class: "garden__flower", role: "button", tabindex: "-1", "aria-pressed": "false",
      "aria-label": paper.title + ". " + (TYPES[paper.category] || "Paper") + ", " + paper.year + ". " + areaNames(plants) + "."
    }, at);
    setPetalColor(flower, plants[0]);
    flower.style.setProperty("--delay", (0.5 + place.height / 300 + place.x / 1600).toFixed(2) + "s");
    svg("circle", { r: 24, class: "garden__hit" }, flower);
    svg("circle", { r: large ? 28 : 21, class: "garden__ring" }, flower);
    var sway = svg("g", { class: "garden__sway" }, svg("g", { class: "garden__bloom" }, flower));
    sway.style.animationDelay = (-vary(index + 50) * 6).toFixed(2) + "s";
    if (plants.length === 2) drawSharedBloom(sway, plants, large);
    else drawBloom(sway, plants[0], paper.category);
    svg("title", {}, flower).textContent = paper.title + " (" + paper.year + ")";
    return flower;
  }

  function areaNames(plants) { return plants.map(function (plant) { return plant.label; }).join(" + "); }

  function setPetalColor(node, plant) {
    node.style.setProperty("--night-petal", plant.color);
    node.style.setProperty("--day-petal", plant.day_color || plant.color);
  }

  // The left half has the petals of the left plant, and the right half those of the right plant.
  function drawSharedBloom(parent, plants, large) {
    var radius = large ? 23 : 16.5;
    plants.forEach(function (plant, side) {
      var shape = PETALS[plant.petal] || PETALS.round;
      var count = Math.max(2, Math.round(shape.count / 2));
      var half = svg("g", {}, parent);
      setPetalColor(half, plant);
      for (var i = 0; i < count; i++) {
        svg("path", {
          d: shape.d, class: "garden__petal",
          transform: "rotate(" + ((side ? 0 : 180) + (i + 0.5) * 180 / count).toFixed(1) + ") scale(" + radius + ")"
        }, half);
      }
    });
    svg("circle", { r: (radius * 0.27).toFixed(1), fill: "#fff4cf", stroke: "#b98a3a", "stroke-width": 0.8 }, parent);
  }

  function drawPlants(root, data) {
    var stems = svg("g", {}, root);
    var blooms = svg("g", {}, root);
    var names = svg("g", {}, root); // above the flowers, so no name is covered
    data.plants.forEach(function (plant, index) {
      var x = plantX(index);
      var years = data.papers.filter(function (paper) { return paper.plants.indexOf(index) > -1; }).map(function (paper) { return paper.year; });
      if (!years.length) return;
      svg("path", { d: "M" + x + " " + (GROUND + 3) + "V" + (GROUND - TIP), pathLength: 1, class: "garden__stem" }, stems);
      drawLeaf(stems, x, GROUND - 30, index % 2 ? 1 : -1, 14);
      drawLabel(names, plant.label, "since " + years.sort()[0], x);
    });
    return placePapers(data.plants, data.papers).map(function (place, i) {
      var paper = place.paper;
      var plants = paper.plants.map(function (index) { return data.plants[index]; });
      paper.plants.forEach(function (index) {
        if (plantX(index) !== place.x) drawBranch(stems, plantX(index), place);
      });
      drawName(names, paper.label || "", place.x, GROUND - place.height, paper.category === "manuscripts" ? 23 : 16);
      return { node: drawFlower(blooms, plants, place, i), paper: paper, plants: plants };
    });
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
    panel.style.setProperty("--flower", item.plants[0].color);
    html("p", "garden__meta", areaNames(item.plants) + " · " + (TYPES[paper.category] || "Paper") + " · " + paper.year, panel);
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
      pause.textContent = paused ? "Play" : "Pause";
      pause.setAttribute("aria-label", pause.textContent + " motion");
    });
    garden.querySelector(".garden__controls").hidden = false;
  }

  function build(garden) {
    var data = JSON.parse(garden.querySelector(".garden__data").textContent);
    var panel = garden.querySelector(".garden__panel");
    // `garden` is one plant key or a list of two; turn it into plant positions, left to right.
    data.papers = data.papers.filter(function (paper) {
      paper.plants = [].concat(paper.garden).map(function (key) {
        return data.plants.findIndex(function (plant) { return plant.key === key; });
      }).sort();
      var valid = paper.plants[0] >= 0 && (paper.plants.length === 1 || (paper.plants.length === 2 && paper.plants[1] === paper.plants[0] + 1));
      if (!valid) console.warn("Check the garden key of: " + paper.title);
      return valid;
    });
    if (!data.papers.length) return;
    var root = svg("svg", {
      viewBox: "0 0 " + WIDTH + " " + HEIGHT, role: "group",
      "aria-label": "Papers by research area. Use the arrow keys to move between flowers and Enter to open one."
    });
    window.GardenScene.drawBack(root, WIDTH, GROUND, HEIGHT);
    var flowers = drawPlants(root, data);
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
