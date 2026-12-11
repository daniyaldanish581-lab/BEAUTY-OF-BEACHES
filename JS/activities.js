(function () {
  var filters = document.querySelectorAll(".experience-filter");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".experience-card"));
  var count = document.getElementById("experienceCount");

  function applyFilter(filter) {
    var visibleCount = 0;

    cards.forEach(function (card) {
      var isVisible = filter === "all" || card.dataset.category === filter;
      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    count.textContent = visibleCount + (visibleCount === 1 ? " experience" : " experiences");
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      filters.forEach(function (filterButton) {
        var isActive = filterButton === button;
        filterButton.classList.toggle("is-active", isActive);
        filterButton.setAttribute("aria-pressed", String(isActive));
      });

      applyFilter(button.dataset.filter);
    });
  });
})();