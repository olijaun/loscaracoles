import assert from "node:assert/strict";
import test from "node:test";
import { pageMetadata } from "../lib/seo.js";
import { resolveEventLocation, localizeEventLocation } from "../lib/venues.js";
import { relatedConcerts } from "../lib/events.js";

const root = "https://example.org/preview/";
const event = {
  page: { url: "/events/artist/" }, seo: { origin: "https://example.org" },
  lang: "de", labels: { htmlLang: "de-CH", archive: "Archiv", events: "Programm" },
  eventDate: "2026-12-13", eventTime: "19:00", buildDate: "2026-12-01",
  title: "Konzert", musicEvent: true, artists: ["Antonio Rey"],
  metadataLocation: { venue: "PROGR", address: "Waisenhausplatz 30, 3011 Bern" },
  summary: { de: "Live </script>", es: "En vivo" },
  ticketUrl: "https://example.org/tickets", ticketPrice: 40,
};
const nodes = data => JSON.parse(pageMetadata(data, root).json)["@graph"];

test("concert metadata uses Swiss offsets, safe JSON and prefixed URLs", () => {
  const meta = pageMetadata(event, root);
  assert.ok(!meta.json.includes("</script>"));
  const [concert, crumbs] = nodes(event);
  assert.equal(concert["@type"], "MusicEvent");
  assert.equal(concert.startDate, "2026-12-13T19:00:00+01:00");
  assert.equal(concert.url, root + "events/artist/");
  assert.equal(concert.offers.price, 40);
  assert.equal(crumbs.itemListElement[0].item, root + "events/");
  const [past] = nodes({ ...event, eventDate: "2026-06-03" });
  assert.equal(past.startDate, "2026-06-03T19:00:00+02:00");
  assert.equal(past.offers, undefined);
  assert.deepEqual(nodes({ ...event, metadataLocation: {} }).map(n => n["@type"]), ["BreadcrumbList"]);
});

test("related concerts require shared artists and exclude the current event", () => {
  const items = ["other", "older", "artist"].map((name, i) => ({
    url: "/events/" + name + "/", data: { artists: i ? event.artists : ["Other"] },
  }));
  assert.deepEqual(relatedConcerts(items, event.artists, event.page.url), [items[1]]);
});

test("online events ignore physical locations and support an optional platform", () => {
  const location = resolveEventLocation({
    online: true, platform: " Jitsi ", venueRef: "unused", address: "Bern",
    directions: { de: "Bus" },
  });
  const de = localizeEventLocation(location);
  assert.equal(de.venue, "Online über Jitsi");
  assert.equal(localizeEventLocation(location, "es").venue, "En línea a través de Jitsi");
  assert.equal(de.address, undefined);
  assert.equal(de.directions, undefined);
  const [online] = nodes({ ...event, metadataLocation: de });
  assert.equal(online.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  assert.deepEqual(online.location, { "@type": "VirtualLocation", name: "Jitsi" });
  const generic = resolveEventLocation({ online: true });
  assert.equal(localizeEventLocation(generic).venue, "Online");
  assert.equal(localizeEventLocation(generic, "es").venue, "En línea");
});
