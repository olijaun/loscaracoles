const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      observer.unobserve(entry.target);
      if (!reducedMotion.matches && !entry.target.matches(":focus-within, :target")) {
        entry.target.animate(
          [{ opacity: 0.12 }, { opacity: 1 }],
          { duration: 680, easing: "ease-out" },
        );
      }
    }
  });

  for (const section of document.querySelectorAll("#inhalt > section:not(.hero)")) {
    if (section.getBoundingClientRect().top >= window.innerHeight) {
      observer.observe(section);
    }
  }
}
