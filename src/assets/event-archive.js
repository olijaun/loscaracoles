const archive = document.querySelector("[data-event-archive]");
const list = archive?.querySelector(".event-list");
const next = archive?.querySelector('a[rel="next"]');

if (list && next && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.unobserve(next);
      loadNextPage();
    }
  }, { rootMargin: "300px 0px" });

  async function loadNextPage() {
    try {
      const response = await fetch(next.href);
      if (!response.ok) return;
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const cards = page.querySelectorAll("[data-event-archive] .event-list > li");
      if (!cards.length) return;

      list.append(...cards);
      const following = page.querySelector('[data-event-archive] a[rel="next"]');
      if (following) {
        next.href = new URL(following.getAttribute("href"), response.url);
        observer.observe(next);
      } else {
        const navigation = next.closest("nav");
        next.remove();
        if (!navigation.querySelector("a")) navigation.remove();
      }
    } catch {
      // The normal next-page link remains available if loading fails.
    }
  }

  observer.observe(next);
}
