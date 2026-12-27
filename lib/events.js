function dateISO(value) {
  if (!(value instanceof Date)) return value;
  return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : undefined;
}

function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
}

export function eventDates(eventDate, endDate) {
  const first = dateISO(eventDate);
  return { first, last: dateISO(endDate) || first };
}

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const dateOptions = {
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
};
const dateFormats = {
  de: new Intl.DateTimeFormat("de-CH", dateOptions),
  es: new Intl.DateTimeFormat("es-ES", { ...dateOptions, month: "long" }),
};

export function formatEventDate(value, lang = "de") {
  const date = typeof value === "string" ? new Date(value + "T00:00:00Z") : value;
  return (dateFormats[lang] || dateFormats.de).format(date);
}

function normalizeEvent(item) {
  const { eventDate, eventTime, endDate, endTime, ticketUrl } = item.data;
  const { first, last } = eventDates(eventDate, endDate);

  if (!isCalendarDate(first)) {
    throw new Error(`${item.inputPath}: eventDate must be a valid YYYY-MM-DD date`);
  }
  if ((endDate && !isCalendarDate(dateISO(endDate))) || last < first) {
    throw new Error(`${item.inputPath}: endDate must be a valid date on or after eventDate`);
  }
  for (const [field, value] of Object.entries({ eventTime, endTime })) {
    if (value && !timePattern.test(value)) {
      throw new Error(`${item.inputPath}: ${field} must be in HH:MM format`);
    }
  }
  if (ticketUrl && !/^https?:\/\//i.test(ticketUrl)) {
    throw new Error(`${item.inputPath}: ticketUrl must start with https:// or http://`);
  }

  return {
    url: item.url,
    data: item.data,
    inputPath: item.inputPath,
    eventDate: first,
    lastDate: last,
    sortKey: `${first}T${eventTime || "00:00"}`,
  };
}

export function sortEvents(items) {
  return items.map(normalizeEvent).sort(
    (a, b) => a.sortKey.localeCompare(b.sortKey) || a.inputPath.localeCompare(b.inputPath),
  );
}

export function relatedConcerts(concerts, artistRefs, currentUrl, principalArtistRef) {
  if (!artistRefs?.length) return [];
  const performers = new Set(artistRefs);
  const matches = [];
  for (const concert of concerts) {
    if (concert.url === currentUrl || !concert.data.artistRefs?.length) continue;
    const credits = new Set(concert.data.artistRefs);
    let shared = 0;
    for (const ref of credits) if (performers.has(ref)) shared++;
    if (shared) {
      matches.push({ concert, shared, principal: credits.has(principalArtistRef) });
    }
  }
  return matches.sort((a, b) =>
    Number(b.principal) - Number(a.principal) ||
    b.shared - a.shared ||
    b.concert.sortKey.localeCompare(a.concert.sortKey) ||
    a.concert.inputPath.localeCompare(b.concert.inputPath)
  ).slice(0, 4).map(match => match.concert);
}
