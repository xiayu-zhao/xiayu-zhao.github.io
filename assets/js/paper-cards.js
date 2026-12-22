/* Slides each paper card in when it scrolls into view (_includes/paper-cards.html).
   A card resets once it is below the window again, so it also plays after scrolling back up.
   Without JavaScript, or with reduced motion, every card is simply visible. */
(function () {
  "use strict";
  var list = document.querySelector(".paper-cards");
  if (!list || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Watch the slot, which does not move, rather than the card inside it.
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && entry.boundingClientRect.top < entry.rootBounds.bottom - 60) entry.target.classList.add("is-shown");
      else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) entry.target.classList.remove("is-shown");
      else if (!entry.isIntersecting) entry.target.classList.add("is-shown"); // already scrolled past
    });
  }, { threshold: [0, 0.1, 0.2, 0.3] });
  list.classList.add("paper-cards--animated");
  list.querySelectorAll(".paper-slot").forEach(function (slot) { observer.observe(slot); });
})();
