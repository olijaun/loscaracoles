import { EleventyRenderPlugin } from "@11ty/eleventy";
import { pageMetadata } from "./lib/seo.js";
import { lookupAddress } from "./lib/address-map.js";
import { responsiveSources, imageDimensions, imageMetadata } from "./lib/image-dimensions.js";
import { bernDate } from "./src/assets/concert-date.js";
import { eventDates, formatEventDate, relatedConcerts, sortEvents } from "./lib/events.js";
import { eventText, hasSpanishEvent, localizedText, localePath, organizerLabel } from "./lib/localization.js";
import { localizeEventLocation } from "./lib/venues.js";

function pastEvents(events, today) {
  return events.filter((event) => event.lastDate < today).reverse();
}

export default function (config) {
  config.addPlugin(EleventyRenderPlugin);
  config.addLiquidFilter("pageMetadata", function (root) {
    return pageMetadata(this.context.getAll(), root);
  });
  config.addLiquidFilter("lookupAddress", lookupAddress);
  config.addLiquidFilter("imageDimensions", imageDimensions);
  config.addLiquidFilter("imageMetadata", imageMetadata);
  const responsiveCache = new Map();
  let output;
  config.on("eleventy.before", ({ directories }) => {
    responsiveCache.clear();
    output = directories.output;
  });
  config.addLiquidFilter("responsiveSources", (src) => {
    if (!responsiveCache.has(src)) responsiveCache.set(src, responsiveSources(src, output));
    return responsiveCache.get(src);
  });
  config.addPassthroughCopy({ "src/assets": "assets", "src/media": "media" });
  config.addGlobalData("buildDate", () => bernDate());

  config.addCollection("concerts", (api) => sortEvents(api.getFilteredByTag("concert")));
  config.addCollection("pastEvents", (api) =>
    pastEvents(sortEvents(api.getFilteredByTag("concert")), bernDate())
  );
  config.addCollection("recaps", (api) => {
    const today = bernDate();
    return pastEvents(sortEvents(api.getFilteredByTag("concert")), today)
      .filter(event => event.data.recap?.photos?.length)
      .flatMap(event => ["de", "es"].map(lang => ({ event, lang })));
  });
  config.addCollection("spanishEvents", (api) => {
    const today = bernDate();
    return sortEvents(api.getFilteredByTag("concert")).filter(({ data, lastDate }) =>
      hasSpanishEvent(data.eventDescription, lastDate, today, data.recap)
    );
  });

  config.addFilter("upcoming", (concerts, today) =>
    concerts.filter((concert) => concert.lastDate >= today)
  );
  config.addFilter("past", pastEvents);
  config.addFilter("recapParagraphs", text => text?.trim().split(/\r?\n\s*\r?\n/) ?? []);
  config.addFilter("relatedConcerts", relatedConcerts);
  config.addFilter("archiveSearchJson", (events) => JSON.stringify(events.map((event) => {
    const { data, eventDate, url } = event;
    const { venue, address } = localizeEventLocation(data.eventLocation) ?? {};
    return {
      url: url.replace(/^\//, ""),
      hasRecap: data.recap?.photos?.length ? true : undefined,
      date: eventDate,
      title: eventText(data, "title", "de"),
      venue,
      artistNames: data.eventArtists?.length
        ? data.eventArtists.flatMap(({ name, aliases }) => [name, ...(aliases ?? [])])
        : undefined,
      venueEs: data.eventLocation?.online ? data.eventLocation.names.es : undefined,
      address,
      summary: eventText(data, "summary", "de"),
      description: data.eventDescription?.de?.replace(/\]\(<?https?:[^)]+\)/gi, "]"),
    };
  })));
  config.addFilter("archiveYearIndex", (events, pageSize) => {
    const links = new Map();
    const starts = {};
    for (const [index, event] of events.entries()) {
      const year = event.eventDate.slice(0, 4);
      if (links.has(year)) continue;
      const id = `year-${year}`;
      links.set(year, { year, id, page: Math.floor(index / pageSize) });
      starts[event.url] = id;
    }
    return { links: [...links.values()], starts };
  });
  config.addFilter("concertDate", formatEventDate);
  config.addFilter("instagramPost", (url) => {
    const path = /^https:\/\/www\.instagram\.com\/((?:p|reel)\/[\w-]+)\/?$/.exec(url?.trim())?.[1];
    return path ? `https://www.instagram.com/${path}/` : "";
  });
  config.addFilter("eventDates", eventDates);
  config.addFilter("localePath", localePath);
  config.addFilter("eventText", eventText);
  config.addFilter("localizeEventLocation", localizeEventLocation);
  config.addFilter("organizerLabel", organizerLabel);
  config.addFilter("localizedText", localizedText);
  config.addFilter("hasSpanishEvent", hasSpanishEvent);

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: process.env.PAGES_BASE_PATH || "/",
    markdownTemplateEngine: false,
  };
}
