/* Draws the research garden from the JSON in _includes/research-garden.html.
   Plants come from _data/garden.yml and flowers from _publications.
   A paper with two keys in `garden` has two colors and grows between those two plants, or on
   one of them if it has `garden_stem`.
   On every plant, newer papers grow higher. Places are set by hand with `garden_spot`.
   The house, robots and cats are in garden-scene.js. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var WIDTH = 1000;
  var HEIGHT = 636;
  var GROUND = 556;
  var FIRST_PLANT = 107;
  var PLANT_STEP = 194;
  // Flower sizes. Journal papers are large; buds are papers where Xiayu is not the first author.
  var RADIUS = { journal: 27, other: 13.5, bud: 12 };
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

  function kind(paper) {
    if (!paper.first) return "bud";
    return paper.category === "manuscripts" ? "journal" : "other";
  }

  function drawBloom(parent, plant, large) {
    var shape = PETALS[plant.petal] || PETALS.round;
    var radius = large ? RADIUS.journal : RADIUS.other;
    function ring(scale, turn, opacity) {
      for (var i = 0; i < shape.count; i++) {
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

  // A bud shared by two plants has the color of the left plant on its left half, and so on.
  function drawBud(parent, plants) {
    var bud = svg("g", { transform: "scale(0.85)" }, parent);
    var halves = plants.length === 2 ? ["M0 9C-9 5 -9 -6 0 -15Z", "M0 9C9 5 9 -6 0 -15Z"] : ["M0 9C-9 5 -9 -6 0 -15C9 -6 9 5 0 9Z"];
    halves.forEach(function (d, i) {
      setPetalColor(svg("path", { d: d, class: "garden__petal garden__petal--bud" }, bud), plants[i]);
    });
    if (plants.length === 1) svg("path", { d: "M0 9C-3 3 -3 -6 0 -15C3 -6 3 3 0 9Z", fill: plants[0].center, opacity: 0.35 }, bud);
    svg("path", { d: "M0 12C-9 9 -10 1 -7 -3C-5 2 -2 4 0 5C2 4 5 2 7 -3C10 1 9 9 0 12Z", class: "garden__leaf" }, bud);
  }

  // Above each flower: the short paper name ("|" in garden_label starts a new line),
  // then the venue and year in grey.
  function drawName(parent, paper, place) {
    var bottom = GROUND - place.height - RADIUS[kind(paper)] - 5;
    var lines = (paper.label || "").split("|");
    function write(text, y, className) {
      svg("text", { x: place.x, y: y, class: className, "aria-hidden": "true" }, parent).textContent = text;
    }
    write(paper.venue || paper.year, bottom, "garden__name garden__name--venue");
    lines.forEach(function (line, i) { write(line, bottom - 13 - (lines.length - 1 - i) * 13, "garden__name"); });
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

  // `garden_spot` is [distance to the right of the paper's (left) plant, height above the ground].
  // A third number is optional: how far below the flower its branches leave the stems.
  // Papers arrive oldest first, so a paper that is not above the ones before it is out of order.
  function placePapers(plants, papers) {
    var tops = plants.map(function () { return 0; });
    return papers.map(function (paper) {
      var spot = paper.spot;
      var below = Math.max.apply(null, paper.stems.map(function (index) { return tops[index]; }));
      if (!spot) {
        console.warn("Set garden_spot for: " + paper.title);
        spot = [paper.stems.length === 2 ? PLANT_STEP / 2 : 50, below + 60];
      }
      if (spot[1] <= below) console.warn("This paper is newer than one above it in the garden: " + paper.title);
      paper.stems.forEach(function (index) { tops[index] = Math.max(tops[index], spot[1]); });
      return { paper: paper, x: plantX(paper.stems[0]) + spot[0], height: spot[1], drop: spot[2] };
    });
  }

  // How far below its flower a branch leaves the stem.
  function branchDrop(place) { return place.drop || RADIUS[kind(place.paper)] + 11; }

  function drawBranch(parent, x, place) {
    var side = place.x > x ? 1 : -1;
    var y = GROUND - place.height;
    var start = y + branchDrop(place);
    svg("path", {
      d: "M" + x + " " + (start + 6) + "C" + (x + side * 10) + " " + start + " " + (place.x - side * 4) + " " + (start + 3) + " " + place.x + " " + y,
      pathLength: 1, class: "garden__stem garden__stem--branch"
    }, parent);
  }

  function drawFlower(parent, plants, place, index) {
    var paper = place.paper;
    var radius = RADIUS[kind(paper)];
    var at = svg("g", { transform: "translate(" + place.x + " " + (GROUND - place.height) + ")" }, parent);
    var flower = svg("g", {
      class: "garden__flower", role: "button", tabindex: "-1", "aria-haspopup": "dialog",
      "aria-label": paper.title + ". " + (TYPES[paper.category] || "Paper") + (paper.first ? "" : " (co-author)") + ", " + (paper.venue || paper.year) + ". " + areaNames(plants) + "."
    }, at);
    setPetalColor(flower, plants[0]);
    flower.style.setProperty("--delay", (0.5 + place.height / 300 + place.x / 1600).toFixed(2) + "s");
    svg("circle", { r: Math.max(20, radius), class: "garden__hit" }, flower);
    svg("circle", { r: radius + 5, class: "garden__ring" }, flower);
    var sway = svg("g", { class: "garden__sway" }, svg("g", { class: "garden__bloom" }, flower));
    sway.style.animationDelay = (-vary(index + 50) * 6).toFixed(2) + "s";
    if (!paper.first) drawBud(sway, plants);
    else if (plants.length === 2) drawSharedBloom(sway, plants, radius);
    else drawBloom(sway, plants[0], kind(paper) === "journal");
    svg("title", {}, flower).textContent = paper.title + " (" + (paper.venue || paper.year) + ")";
    return flower;
  }

  function areaNames(plants) { return plants.map(function (plant) { return plant.label; }).join(" + "); }

  function setPetalColor(node, plant) {
    node.style.setProperty("--night-petal", plant.color);
    node.style.setProperty("--day-petal", plant.day_color || plant.color);
  }

  // The left half has the petals of the left plant, and the right half those of the right plant.
  function drawSharedBloom(parent, plants, radius) {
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
    var places = placePapers(data.plants, data.papers);
    data.plants.forEach(function (plant, index) {
      var x = plantX(index);
      var own = places.filter(function (place) { return place.paper.stems.indexOf(index) > -1; });
      if (!own.length) return;
      // The stem ends where its highest branch leaves, or at the flower on its tip.
      var top = Math.max.apply(null, own.map(function (place) {
        return place.height - (place.x === x ? 0 : branchDrop(place) + 5);
      }));
      svg("path", { d: "M" + x + " " + (GROUND + 3) + "V" + (GROUND - top), pathLength: 1, class: "garden__stem" }, stems);
      drawLeaf(stems, x, GROUND - 30, index % 2 ? 1 : -1, 14);
      drawLabel(names, plant.label, "since " + own[0].paper.year, x);
    });
    // Left to right, then bottom to top, which is also the order for the arrow keys.
    places.sort(function (a, b) { return a.paper.stems[0] - b.paper.stems[0] || a.height - b.height; });
    return places.map(function (place, i) {
      var paper = place.paper;
      var plants = paper.plants.map(function (index) { return data.plants[index]; });
      paper.stems.forEach(function (index) {
        if (plantX(index) !== place.x) drawBranch(stems, plantX(index), place);
      });
      drawName(names, paper, place);
      return { node: drawFlower(blooms, plants, place, i), paper: paper, plants: plants };
    });
  }

  // The card is the one from the Research page (_includes/paper-card.html).
  function showPaper(popup, card) {
    var body = popup.querySelector(".garden__popup-body");
    body.replaceChildren(document.importNode(card, true));
    popup.showModal();
    body.scrollTop = 0;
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
    var popup = garden.querySelector(".garden__popup");
    var cards = garden.querySelector(".garden__cards").content.querySelectorAll(".paper-card");
    data.papers.forEach(function (paper, i) { paper.card = cards[i]; });
    // Turn plant keys into plant positions, left to right: `plants` for the colors and `stems` for the branches.
    function positions(keys) {
      return [].concat(keys).map(function (key) {
        return data.plants.findIndex(function (plant) { return plant.key === key; });
      }).sort();
    }
    data.papers = data.papers.filter(function (paper) {
      paper.plants = positions(paper.garden);
      paper.stems = paper.stem ? positions(paper.stem) : paper.plants;
      var valid = paper.plants[0] >= 0 && paper.stems[0] >= 0 && paper.plants.length <= 2;
      if (!valid) console.warn("Check the garden key of: " + paper.title);
      return valid;
    });
    // Oldest first. Papers with the same date go by the year in the venue.
    data.papers.sort(function (a, b) {
      function venueYear(paper) { return ((paper.venue || "").match(/\d{4}$/) || [paper.year])[0]; }
      return a.date.localeCompare(b.date) || venueYear(a).localeCompare(venueYear(b));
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
      flowers.forEach(function (other) { other.node.classList.toggle("is-chosen", other === item); });
      showPaper(popup, item.paper.card);
    }
    popup.addEventListener("click", function (event) {
      // A click on the dialog itself, not on its content, is a click outside the card.
      if (event.target === popup || event.target.closest(".garden__close")) popup.close();
    });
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
