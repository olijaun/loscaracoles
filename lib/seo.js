import { localizedText, localePath } from "./localization.js";
import { eventDates } from "./events.js";

const club = "Peña Flamenca Los Caracoles";

function dateTime(date, time) {
  if (!time) return date;
  // Swiss venue time. Resolve the offset on the event date, including summer time.
  const local = `${date}T${time}:00`;
  const clock = new Intl.DateTimeFormat("en", { timeZone: "Europe/Zurich", timeZoneName: "longOffset" });
  const offset = instant => clock.formatToParts(instant).find(part => part.type === "timeZoneName").value.slice(3);
  const estimate = offset(new Date(local + "Z"));
  return local + offset(new Date(local + estimate));
}

function graph(data, meta) {
  const { page, seo, lang, labels, title, metadataLocation: place, entry, eventDate } = data;
  if (!seo.origin) return [];
  const absolute = path => new URL(path.replace(/^\//, ""), meta.root).href;
  const localized = path => absolute(localePath(path, lang));
  const url = absolute(page.url);
  const organization = { "@type": "Organization", "@id": meta.root + "#club", name: club,
    url: meta.root, logo: absolute("/assets/logo69.png") };
  const common = { url, name: title, description: meta.description, inLanguage: labels.htmlLang };
  if (page.url === "/" || page.url === "/es/") {
    return [organization, { "@type": "WebSite", name: "Los Caracoles", url: meta.root,
      inLanguage: ["de-CH", "es"], publisher: { "@id": organization["@id"] } }];
  }
  if (meta.archive) return [{ "@type": "CollectionPage", ...common, name: meta.title }];
  if (entry?.event?.data?.recap) {
    const { recap, photoCredit } = entry.event.data;
    return [{ "@type": "Article", ...common, headline: title, publisher: organization,
      mainEntityOfPage: url, about: { "@id": localized(entry.event.url) + "#event" },
      image: recap.photos.map(photo => ({ "@type": "ImageObject",
        contentUrl: absolute(photo.file + "-" + (photo.width || 2400) + ".webp"), caption: localizedText(photo.alt, lang),
        creditText: photoCredit })) }];
  }
  if (!eventDate) return [];
  const event = data.event?.data ?? data;
  const dates = eventDates(eventDate, data.endDate);
  const past = dates.last < data.buildDate;
  const parent = past ? "/archiv/" : "/events/";
  const breadcrumbs = { "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: past ? labels.archive : labels.events, item: localized(parent) },
    { "@type": "ListItem", position: 2, name: title, item: url },
  ] };
  if (!place?.venue || (!place.online && !place.address)) return [breadcrumbs];
  const schema = {
    "@type": event.musicEvent ? "MusicEvent" : "Event", "@id": url + "#event", ...common,
    startDate: dateTime(dates.first, event.eventTime),
    endDate: event.endTime || dates.last !== dates.first ? dateTime(dates.last, event.endTime) : undefined,
    eventAttendanceMode: place.online ? "https://schema.org/OnlineEventAttendanceMode" : undefined,
    location: place.online
      ? { "@type": "VirtualLocation", name: place.platform || place.venue }
      : { "@type": "Place", name: place.venue, address: place.address },
    organizer: event.organizer === "Los Caracoles" ? organization : undefined,
    image: event.image ? absolute(event.image) : undefined,
    performer: event.eventArtists?.length
      ? event.eventArtists.map(({ name, website }) => ({ "@type": "Person", name, url: website || undefined }))
      : undefined,
    offers: !past && event.ticketUrl ? { "@type": "Offer", url: event.ticketUrl,
      price: event.ticketPrice ?? undefined, priceCurrency: event.ticketPrice != null ? "CHF" : undefined,
      description: localizedText(event.admission, lang) } : undefined,
  };
  return [schema, breadcrumbs];
}

export function pageMetadata(data, root) {
  const { title, eventDate, lang, entry, page, pagination, labels } = data;
  const es = lang === "es";
  const archive = /^\/(es\/)?archiv\//.test(page.url);
  let heading = data.seoTitle || title;
  let description = data.description;
  if (eventDate) {
    const date = eventDates(eventDate).first.split("-").reverse().join(".");
    const subtitle = localizedText(data.subtitle, lang);
    const detail = subtitle && title.length + subtitle.length < 55 ? " – " + subtitle : "";
    heading = `${title}${detail} · ${date}`;
    // Older imports include truncated booking instructions as card summaries.
    const summary = data.legacyId ? undefined : localizedText(data.summary, lang);
    description = description || summary;
    if (description && data.metadataLocation?.venue) {
      description = `${date} · ${data.metadataLocation.venue} · ${description}`;
    }
    description ||= data.eventDescriptionFallback;
  } else if (archive) {
    const number = pagination.pageNumber + 1;
    const suffix = (es ? "Página " : "Seite ") + number;
    heading += " · " + suffix;
    description = suffix + " · " + description;
  } else if (entry?.event?.data?.recap) {
    const { event } = entry;
    const year = event.eventDate.slice(0, 4);
    heading = `${event.data.title} · ${es ? "Fotos y crónica" : "Bilder & Rückblick"}`;
    if (!event.data.title.includes(year)) heading += " " + year;
    description = localizedText(event.data.recap.description, lang) || localizedText(event.data.recap.intro, lang);
  }
  const pageTitle = data.seoTitle?.includes("Los Caracoles") ? heading : heading + " · Los Caracoles";
  const meta = { title: pageTitle, description: description || labels.siteDescription, archive, root };
  const nodes = graph(data, meta);
  if (nodes.length) {
    meta.json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replaceAll("<", "\\u003c");
  }
  return meta;
}
