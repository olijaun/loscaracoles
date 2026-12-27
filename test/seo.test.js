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
  title: "Konzert", musicEvent: true, artistRefs: ["src/_data/artists/antonio-rey.json"], eventArtists: [{ name: "Antonio Rey" }],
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
  assert.deepEqual(concert.performer, [{ "@type": "Person", name: "Antonio Rey" }]);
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
    url: "/events/" + name + "/", data: { artistRefs: i ? event.artistRefs : ["Other"] },
  }));
  assert.deepEqual(relatedConcerts(items, event.artistRefs, event.page.url), [items[1]]);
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

test("related concerts prioritise the headliner, shared artists and recency", () => {
  const concert = (year, ...artistRefs) => ({
    url: "/" + year, sortKey: String(year), data: { artistRefs },
  });
  const items = [
    concert(2025, "B"), concert(2014, "A"), concert(2023, "A"),
    concert(2019, "B", "C"), concert(2010, "A", "C"), concert(2026, "A", "B", "C"),
  ];
  const links = principal => relatedConcerts(items, ["A", "B", "C"], "/2026", principal)
    .map(item => item.url);
  assert.deepEqual(links("A"), ["/2010", "/2023", "/2014", "/2019"]);
  assert.deepEqual(links(), ["/2019", "/2010", "/2025", "/2023"]);
});

test("only performers with an official website get a URL", () => {
  const website = "https://example.org/artist/";
  const [concert] = nodes({ ...event, eventArtists: [
    { name: "First", website }, { name: "Second", website: "" },
  ] });
  assert.deepEqual(concert.performer, [
    { "@type": "Person", name: "First", url: website },
    { "@type": "Person", name: "Second" },
  ]);
});

test("localized SEO titles keep archive pagination and avoid duplicate branding", () => {
  const data = { lang: "es", seo: {}, labels: {}, page: { url: "/es/archiv/seite/2/" },
    pagination: { pageNumber: 1 }, title: "Archivo", seoTitle: "Archivo de flamenco en Berna" };
  assert.equal(pageMetadata(data, root).title, "Archivo de flamenco en Berna · Página 2 · Los Caracoles");
  const club = { ...data, page: { url: "/es/verein/" }, seoTitle: "Peña Flamenca Los Caracoles · Flamenco en Berna" };
  assert.equal(pageMetadata(club, root).title, club.seoTitle);
});
