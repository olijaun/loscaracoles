import { basename, extname } from "node:path";
import { resolveEventArtists } from "../../lib/artists.js";
import { resolveEventLocation } from "../../lib/venues.js";

export default {
  layout: "event.liquid",
  tags: ["concert"],
  section: "concerts",
  eleventyComputed: {
    eventLocation: resolveEventLocation,
    eventArtists: resolveEventArtists,
  },
  permalink: ({ page }) => `/events/${basename(page.inputPath, extname(page.inputPath))}/index.html`,
};
