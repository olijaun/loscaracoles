export function localePath(path, lang) {
  const germanPath = path.replace(/^\/es(?=\/)/, "");
  return lang === "es" ? `/es${germanPath}` : germanPath;
}

export function localizedText(value, lang) {
  if (value && typeof value === "object") {
    return value[lang] || value.de;
  }
  return value;
}

export function eventText(data, field, lang) {
  if (lang === "es" && data[`${field}Es`]) return data[`${field}Es`];
  return localizedText(data[field], lang);
}

export function hasSpanishEvent(description, lastDate, today, recap) {
  return Boolean(description?.es?.trim() && (lastDate >= today || recap?.photos?.length));
}

export function organizerLabel(organizer, externalLabel) {
  return organizer === "Fremdveranstaltung" ? externalLabel : organizer;
}
