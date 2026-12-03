const body = document.querySelector("[data-event-photo-label]");

for (const image of body.querySelectorAll("img[src]")) {
  if (image.closest("a")) continue;
  const source = new URL(image.src, document.baseURI);
  if (!["http:", "https:"].includes(source.protocol)) continue;

  const link = document.createElement("a");
  link.className = "concert-image-link";
  link.href = source;
  if (!image.alt.trim()) link.setAttribute("aria-label", body.dataset.eventPhotoLabel);
  const photo = image.closest("picture") ?? image;
  photo.before(link);
  link.append(photo);
}
