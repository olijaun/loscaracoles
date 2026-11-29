export function localePath(path, lang) {
  const germanPath = path.replace(/^\/es(?=\/)/, "");
  return lang === "es" ? `/es${germanPath}` : germanPath;
}

export function eventText(data, field, lang) {
  if (lang !== "es") return data[field];
  return data[`${field}Es`] || data[field];
}
