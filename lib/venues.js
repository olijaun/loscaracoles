function savedVenue(data) {
  const id = /^src\/_data\/venues\/([a-z0-9-]+)\.json$/i.exec(data.venueRef)?.[1];
  const venue = id && data.venues?.[id];
  if (!venue || typeof venue !== "object") {
    throw new Error(`${data.page.inputPath}: unknown venue reference "${data.venueRef}"`);
  }
  return venue;
}

export function resolveEventLocation(data) {
  const saved = data.venueRef ? savedVenue(data) : null;
  const { address, latitude, longitude } = saved ?? data;
  const venue = saved ? saved.name : data.venue;
  return {
    address,
    latitude,
    longitude,
    names: {
      de: data.venueLabel?.de || venue,
      es: data.venueLabel?.es || saved?.nameEs || venue,
    },
    directions: {
      de: data.directions?.de?.trim() || saved?.directions?.de?.trim() || "",
      es: data.directions?.es?.trim() || saved?.directions?.es?.trim() || "",
    },
  };
}

export function localizeEventLocation(location, lang = "de") {
  if (!location) return null;
  const { address, latitude, longitude, names, directions } = location;
  return { address, latitude, longitude, venue: names[lang], directions: directions[lang] };
}
