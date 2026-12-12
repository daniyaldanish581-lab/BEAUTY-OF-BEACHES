document.addEventListener("DOMContentLoaded", function () {
  const modal = document.getElementById("beachSearchModal");
  const input = document.getElementById("beach-search-input");
  const clearButton = document.querySelector(".beach-search-clear-button");
  const emptyClearButton = document.querySelector(".beach-search-empty-clear");
  const filterButtons = Array.from(document.querySelectorAll("[data-beach-search-zone]"));
  const count = document.getElementById("beach-search-count");
  const results = document.getElementById("beach-search-results");
  const emptyState = document.getElementById("beach-search-empty");

  if (!modal || !input || !clearButton || !emptyClearButton || !count || !results || !emptyState) {
    return;
  }

  function normalize(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function readBeachCards() {
    return Array.from(document.querySelectorAll("#all-beaches .beach-list-card"))
      .map(function (card) {
        const nameElement = card.querySelector("h3");
        const badgeElement = card.querySelector(".beach-list-badge");
        const detailLink = card.querySelector(".beach-list-link");
        const image = card.querySelector("img");
        const name = nameElement ? nameElement.textContent.trim() : "";
        const badge = badgeElement ? badgeElement.textContent.trim() : "";
        const zone = card.getAttribute("data-beach-zone") || "";
        const href = detailLink ? detailLink.getAttribute("href") : "";
        const filename = href ? href.split(/[?#]/)[0].split("/").pop() : "";
        const slugMatch = /^beach-(.+)\.html$/i.exec(filename);

        if (!name || !badge || !zone || !href || !image || !slugMatch) {
          return null;
        }

        return {
          name: name,
          badge: badge,
          zone: zone,
          href: href,
          slug: slugMatch[1],
          imageSrc: image.getAttribute("src") || "",
          imageAlt: image.getAttribute("alt") || name
        };
      })
      .filter(Boolean);
  }

  const beaches = readBeachCards();
  let activeZone = "all";

  function appendHighlightedName(container, name, query) {
    const normalizedName = normalize(name);
    const matchStart = normalizedName.indexOf(query);

    if (!query || matchStart < 0) {
      container.textContent = name;
      return;
    }

    const sourceStarts = [];
    const sourceEnds = [];
    let sourceOffset = 0;

    for (const character of name) {
      const normalizedCharacter = normalize(character);
      for (let index = 0; index < normalizedCharacter.length; index += 1) {
        sourceStarts.push(sourceOffset);
        sourceEnds.push(sourceOffset + character.length);
      }
      sourceOffset += character.length;
    }

    const start = sourceStarts[matchStart];
    const end = sourceEnds[matchStart + query.length - 1];

    if (start === undefined || end === undefined) {
      container.textContent = name;
      return;
    }

    container.append(document.createTextNode(name.slice(0, start)));
    const mark = document.createElement("mark");
    mark.textContent = name.slice(start, end);
    container.append(mark, document.createTextNode(name.slice(end)));
  }

  function createResult(beach, query) {
    const item = document.createElement("div");
    item.className = "beach-search-result";
    item.setAttribute("role", "listitem");

    const detailsLink = document.createElement("a");
    detailsLink.className = "beach-search-result-link";
    detailsLink.href = beach.href;
    detailsLink.setAttribute("aria-label", "View " + beach.name + " details");

    const image = document.createElement("img");
    image.className = "beach-search-thumbnail";
    image.src = beach.imageSrc;
    image.alt = beach.imageAlt;
    image.loading = "lazy";

    const copy = document.createElement("span");
    copy.className = "beach-search-result-copy";

    const name = document.createElement("span");
    name.className = "beach-search-result-name";
    appendHighlightedName(name, beach.name, query);

    const badge = document.createElement("span");
    badge.className = "beach-search-result-badge";
    badge.textContent = beach.badge;

    copy.append(name, badge);
    detailsLink.append(image, copy);

    const bookLink = document.createElement("a");
    bookLink.className = "beach-search-book";
    bookLink.href = "booking.html?beach=" + encodeURIComponent(beach.slug) + "&from=index.html";
    bookLink.textContent = "Book";
    bookLink.setAttribute("aria-label", "Book " + beach.name);

    item.append(detailsLink, bookLink);
    return item;
  }

  function updateFilters() {
    filterButtons.forEach(function (button) {
      const selected = normalize(button.dataset.beachSearchZone) === normalize(activeZone);
      button.classList.toggle("beach-search-chip-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderResults() {
    const query = normalize(input.value.trim());
    const matches = beaches.filter(function (beach) {
      const zoneMatches = activeZone === "all" || normalize(beach.zone) === normalize(activeZone);
      const searchText = normalize(beach.name + " " + beach.badge + " " + beach.zone);
      return zoneMatches && (!query || searchText.includes(query));
    });

    results.replaceChildren();
    matches.forEach(function (beach) {
      results.append(createResult(beach, query));
    });

    const noun = matches.length === 1 ? "beach" : "beaches";
    count.textContent = matches.length + " " + noun + " found";
    results.hidden = matches.length === 0;
    emptyState.hidden = matches.length !== 0;
    clearButton.hidden = input.value.length === 0;
  }

  function clearSearch() {
    input.value = "";
    activeZone = "all";
    updateFilters();
    renderResults();
    input.focus();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeZone = button.dataset.beachSearchZone || "all";
      updateFilters();
      renderResults();
    });
  });

  input.addEventListener("input", renderResults);
  clearButton.addEventListener("click", clearSearch);
  emptyClearButton.addEventListener("click", clearSearch);

  input.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const resultLinks = results.querySelectorAll(".beach-search-result-link");
      if (!resultLinks.length) {
        return;
      }
      event.preventDefault();
      const target = event.key === "ArrowDown" ? resultLinks[0] : resultLinks[resultLinks.length - 1];
      target.focus();
    } else if (event.key === "Enter") {
      const firstResult = results.querySelector(".beach-search-result-link");
      if (firstResult) {
        event.preventDefault();
        firstResult.click();
      }
    }
  });

  modal.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    const currentItem = event.target.closest(".beach-search-result");
    if (!currentItem) {
      return;
    }

    const resultLinks = Array.from(results.querySelectorAll(".beach-search-result-link"));
    if (!resultLinks.length) {
      return;
    }

    const currentLink = currentItem.querySelector(".beach-search-result-link");
    const currentIndex = resultLinks.indexOf(currentLink);
    if (currentIndex < 0) {
      return;
    }

    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (currentIndex + step + resultLinks.length) % resultLinks.length;
    resultLinks[nextIndex].focus();
  });

  modal.addEventListener("shown.bs.modal", function () {
    input.focus();
  });

  updateFilters();
  renderResults();
});
