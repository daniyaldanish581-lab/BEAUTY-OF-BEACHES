document.querySelectorAll(".beach-gallery-item").forEach((item) => {
  const image = item.querySelector("img");
  if (!image) return;

  item.addEventListener("click", () => {
    const lightbox = document.getElementById("beachLightbox");
    const lightboxImage = document.getElementById("beachLightboxImage");
    const caption = document.getElementById("beachLightboxCaption");
    const closeButton = document.getElementById("beachLightboxClose");

    if (!lightbox || !lightboxImage || !caption || !closeButton) return;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    caption.textContent = item.querySelector(".beach-gallery-caption")?.textContent || image.alt;
    lightbox.hidden = false;
    document.body.classList.add("beach-lightbox-open");
    closeButton.focus();
  });
});

const lightbox = document.getElementById("beachLightbox");
const lightboxCloseButton = document.getElementById("beachLightboxClose");

if (lightbox && lightboxCloseButton) {
  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove("beach-lightbox-open");
  };

  lightboxCloseButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) closeLightbox();
  });
}

document.querySelectorAll(".beach-download-doc").forEach((button) => {
  button.addEventListener("click", () => {
    const details = document.getElementById("beach-details");
    if (!details) return;

    const textDetails = details.cloneNode(true);
    textDetails.querySelectorAll(".beach-download-actions, .beach-book-section, .beach-other-section, .beach-lightbox").forEach((element) => element.remove());
    const escapeHtml = (text) => text.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
    const documentHtml = "<!doctype html><html><head><meta charset=\"utf-8\"><title>" +
      escapeHtml(document.title) +
      "</title></head><body><pre>" +
      escapeHtml(textDetails.innerText.trim()) +
      "</pre></body></html>";
    const blob = new Blob([documentHtml], { type: "application/msword;charset=utf-8" });
    const downloadLink = document.createElement("a");
    const pageName = window.location.pathname.split("/").pop().replace(/\.html$/i, "");

    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = (pageName || "beach-details") + ".doc";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadLink.href), 1000);
  });
});

document.querySelectorAll(".beach-save-pdf").forEach((button) => {
  button.addEventListener("click", () => window.print());
});
