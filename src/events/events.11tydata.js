import { basename, extname } from "node:path";
import { resolveEventLocation } from "../../lib/venues.js";

export default {
  layout: "event.liquid",
  tags: ["concert"],
  section: "concerts",
  eleventyComputed: { eventLocation: resolveEventLocation },
  permalink: ({ page }) => `/events/${basename(page.inputPath, extname(page.inputPath))}/index.html`,
};
