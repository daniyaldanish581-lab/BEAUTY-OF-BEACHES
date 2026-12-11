document.addEventListener("DOMContentLoaded", function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll(".photo-card"));
  var filterButtons = document.querySelectorAll(".filter-button");
  var visibleCount = document.getElementById("visibleCount");
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = lightbox.querySelector(".lightbox-image");
  var lightboxTitle = lightbox.querySelector(".lightbox-title");
  var lightboxLocation = lightbox.querySelector(".lightbox-location");
  var closeButton = lightbox.querySelector(".lightbox-close");
  var currentIndex = 0;
  var previouslyFocused;

  function getVisibleCards() {
    return cards.filter(function (card) {
      return !card.hidden;
    });
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var selectedFilter = button.dataset.filter;

      filterButtons.forEach(function (filterButton) {
        var isSelected = filterButton === button;
        filterButton.classList.toggle("is-active", isSelected);
        filterButton.setAttribute("aria-pressed", String(isSelected));
      });

      cards.forEach(function (card) {
        card.hidden = selectedFilter !== "all" && card.dataset.category !== selectedFilter;
      });
      visibleCount.textContent = String(getVisibleCards().length);
    });
  });

  function showPhoto(index) {
    var visibleCards = getVisibleCards();
    currentIndex = (index + visibleCards.length) % visibleCards.length;
    var card = visibleCards[currentIndex];
    var image = card.querySelector("img");

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxTitle.textContent = card.dataset.title;
    lightboxLocation.textContent = card.dataset.location;
  }

  function openLightbox(card) {
    var visibleCards = getVisibleCards();
    previouslyFocused = document.activeElement;
    showPhoto(visibleCards.indexOf(card));
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    closeButton.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    lightboxImage.removeAttribute("src");
    if (previouslyFocused) {
      previouslyFocused.focus();
    }
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      openLightbox(card);
    });
  });

  lightbox.querySelector(".lightbox-previous").addEventListener("click", function () {
    showPhoto(currentIndex - 1);
  });
  lightbox.querySelector(".lightbox-next").addEventListener("click", function () {
    showPhoto(currentIndex + 1);
  });
  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      showPhoto(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showPhoto(currentIndex + 1);
    } else if (event.key === "Tab") {
      var focusable = Array.prototype.slice.call(lightbox.querySelectorAll("button"));
      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
});