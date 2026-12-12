document.addEventListener("DOMContentLoaded", function () {
  const search = document.getElementById("sitemap-search-input");
  const cards = Array.from(document.querySelectorAll(".sitemap-link-card"));
  const filters = Array.from(document.querySelectorAll(".sitemap-filter"));
  const groups = Array.from(document.querySelectorAll(".sitemap-group"));
  const count = document.getElementById("sitemap-result-count");
  const emptyState = document.getElementById("sitemap-empty");

  if (!search || !count || !emptyState) {
    return;
  }

  let activeCategory = "all";

  function render() {
    const query = search.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach(function (card) {
      const categoryMatches = activeCategory === "all" || card.dataset.sitemapCategory === activeCategory;
      const textMatches = !query || card.textContent.toLowerCase().includes(query);
      const visible = categoryMatches && textMatches;
      card.hidden = !visible;
      if (visible) {
        visibleCount += 1;
      }
    });

    groups.forEach(function (group) {
      group.hidden = !group.querySelector(".sitemap-link-card:not([hidden])");
    });

    count.textContent = visibleCount + (visibleCount === 1 ? " page found" : " pages found");
    emptyState.hidden = visibleCount !== 0;
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      activeCategory = button.dataset.sitemapCategory || "all";
      filters.forEach(function (filter) {
        const selected = filter === button;
        filter.classList.toggle("sitemap-filter-active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      render();
    });
  });

  search.addEventListener("input", render);
  render();
});
