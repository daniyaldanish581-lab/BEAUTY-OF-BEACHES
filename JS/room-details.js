document.querySelectorAll(".room-gallery").forEach((gallery) => {
  const mainImage = gallery.querySelector(".room-gallery-main");
  const thumbnails = Array.from(gallery.querySelectorAll(".room-gallery-thumb"));

  if (!mainImage || !thumbnails.length) return;

  thumbnails.forEach((thumbnail) => {
    thumbnail.addEventListener("click", () => {
      const image = thumbnail.querySelector("img");
      if (!image) return;

      mainImage.src = image.currentSrc || image.src;
      mainImage.alt = image.alt;

      thumbnails.forEach((item) => {
        item.setAttribute("aria-pressed", String(item === thumbnail));
      });
    });
  });
});
