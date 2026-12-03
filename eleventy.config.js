import { EleventyRenderPlugin } from "@11ty/eleventy";
import { lookupAddress } from "./lib/address-map.js";
import { bernDate } from "./src/assets/concert-date.js";
import { eventDates, formatEventDate, sortEvents } from "./lib/events.js";
import { eventText, hasSpanishEvent, localizedText, localePath, organizerLabel } from "./lib/localization.js";
import { localizeEventLocation } from "./lib/venues.js";

export default function (config) {
  config.addPlugin(EleventyRenderPlugin);
  config.addLiquidFilter("lookupAddress", lookupAddress);
  config.addPassthroughCopy({ "src/assets": "assets", "src/media": "media" });
  config.addGlobalData("buildDate", () => bernDate());

  config.addCollection("concerts", (api) => sortEvents(api.getFilteredByTag("concert")));
  config.addCollection("spanishEvents", (api) => {
    const today = bernDate();
    return sortEvents(api.getFilteredByTag("concert")).filter(({ data, lastDate }) =>
      hasSpanishEvent(data.eventDescription, lastDate, today)
    );
  });

  config.addFilter("upcoming", (concerts, today) =>
    concerts.filter((concert) => concert.lastDate >= today)
  );
  config.addFilter("past", (concerts, today) =>
    concerts.filter((concert) => concert.lastDate < today).reverse()
  );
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
