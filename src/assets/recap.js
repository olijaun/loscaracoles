const links = [...document.querySelectorAll(".recap-grid a")];
const dialog = document.querySelector(".recap dialog");
const image = dialog.querySelector("img");
const [previous, next, close] = dialog.querySelectorAll("button");
let index = 0;

function show(position) {
  index = (position + links.length) % links.length;
  image.src = links[index].href;
  image.alt = links[index].querySelector("img").alt;
  dialog.querySelector("span").textContent = `${index + 1} / ${links.length} · ${image.alt}`;
}

links.forEach((link, position) => {
  link.addEventListener("click", event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(position);
    dialog.showModal();
  });
});
previous.onclick = () => show(index - 1);
next.onclick = () => show(index + 1);
close.onclick = () => dialog.close();
dialog.onkeydown = event => {
  if (event.key === "ArrowLeft") previous.click();
  if (event.key === "ArrowRight") next.click();
};
let start;
image.ontouchstart = event => { start = event.touches[0]; };
image.ontouchend = event => {
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) show(index - Math.sign(dx));
};
