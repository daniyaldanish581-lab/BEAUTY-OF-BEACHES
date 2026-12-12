document.addEventListener("DOMContentLoaded", () => {
  const filters = document.querySelectorAll(".beach-list-filter");
  const cards = document.querySelectorAll(".beach-list-card");

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const zone = filter.dataset.zone;

      filters.forEach((button) => {
        const selected = button === filter;
        button.classList.toggle("beach-list-filter-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });

      cards.forEach((card) => {
        card.hidden = zone !== "all" && card.dataset.beachZone !== zone;
      });
    });
  });
});
