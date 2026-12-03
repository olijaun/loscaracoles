for (const embed of document.querySelectorAll("[data-event-embed]")) {
  const button = embed.querySelector("button");
  const notice = embed.querySelector("[data-embed-notice]");
  const template = embed.querySelector("template");

  button.hidden = false;
  notice.hidden = false;

  button.addEventListener("click", () => {
    const frame = template.content.firstElementChild.cloneNode(true);
    embed.replaceChildren(frame);
    frame.focus();
  });
}
