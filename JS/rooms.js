const stayFilters = document.getElementById("stayFilters");

if (stayFilters) {
  const filterButtons = Array.from(stayFilters.querySelectorAll("[data-stay-filter]"));
  const stayCards = Array.from(document.querySelectorAll(".stay-card[data-stay-category]"));
  const stayCount = document.getElementById("stayCount");

  if (filterButtons.length && stayCards.length && stayCount) {
    const showStays = (filter) => {
      let visibleCount = 0;

      stayCards.forEach((card) => {
        const isVisible = filter === "all" || card.dataset.stayCategory === filter;
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
      });

      filterButtons.forEach((button) => {
        const isActive = button.dataset.stayFilter === filter;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      stayCount.textContent = `${visibleCount} ${visibleCount === 1 ? "stay" : "stays"} to explore`;
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => showStays(button.dataset.stayFilter));
    });

    stayFilters.hidden = false;
  }
}