const form = document.querySelector("[data-archive-search]");
const query = form.elements.query;
const year = form.elements.year;
const status = document.querySelector("[data-archive-search-status]");
const results = document.querySelector("[data-archive-search-results]");
const list = results.querySelector("ul");
const more = results.querySelector("button");
const browse = document.querySelector("[data-archive-browse]");
const indexUrl = new URL(form.dataset.index, window.location.href);
const dateFormat = new Intl.DateTimeFormat(document.documentElement.lang, {
  dateStyle: "medium",
  timeZone: "UTC",
});
const batchSize = 24;
let index;
let matches = [];
let shown = 0;
let searchVersion = 0;

function normalize(value = "") {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss");
}

function loadIndex() {
  index ??= fetch(indexUrl).then(async (response) => {
    if (!response.ok) throw new Error("Could not load the archive index");
    const entries = await response.json();
    return entries.map((event) => {
      const title = normalize(event.title);
      if (event.venueEs && document.documentElement.lang.startsWith("es")) event.venue = event.venueEs;
      const place = normalize([event.venue, event.address].join(" "));
      const text = normalize([event.summary, event.description, ...(event.artistNames ?? [])].join(" "));
      return { ...event, searchTitle: title, searchPlace: place, searchText: `${title} ${place} ${text}` };
    });
  }).catch((error) => {
    index = undefined;
    throw error;
  });
  return index;
}

function rank(event, terms) {
  if (!terms.every((term) => event.searchText.includes(term))) return 0;
  return 1 + terms.reduce((score, term) =>
    score + (event.searchTitle.includes(term) ? 4 : event.searchPlace.includes(term) ? 2 : 0), 0);
}

function appendResults() {
  for (const event of matches.slice(shown, shown + batchSize)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = new URL(event.url, indexUrl);
    link.textContent = event.title;
    const details = document.createElement("span");
    details.className = "archive-search-meta";
    details.textContent = [dateFormat.format(new Date(event.date)), event.venue].filter(Boolean).join(" · ");
    item.append(link, details);
    if (event.hasRecap) {
      const spanish = document.documentElement.lang.startsWith("es");
      const recap = document.createElement("a");
      recap.href = new URL(`${spanish ? "es/" : ""}${event.url}rueckblick/`, indexUrl);
      recap.textContent = spanish ? "Fotos y crónica" : "Bilder & Rückblick";
      item.append(" · ", recap);
    }
    list.append(item);
    shown++;
  }
  more.hidden = shown >= matches.length;
}

async function search() {
  const version = ++searchVersion;
  const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const selectedYear = year.value;
  if (!terms.length && !selectedYear) {
    browse.hidden = false;
    results.hidden = status.hidden = true;
    status.textContent = "";
    return;
  }

  status.hidden = false;
  status.textContent = status.dataset.loading;
  try {
    const entries = await loadIndex();
    if (version !== searchVersion) return;
    matches = entries.filter((event) => !selectedYear || event.date.startsWith(selectedYear))
      .map((event) => ({ event, score: rank(event, terms) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ event }) => event);
    browse.hidden = true;
    list.replaceChildren();
    shown = 0;
    results.hidden = !matches.length;
    status.textContent = matches.length ? status.dataset.count.replace("{count}", matches.length) : status.dataset.empty;
    appendResults();
  } catch {
    if (version !== searchVersion) return;
    browse.hidden = false;
    results.hidden = true;
    status.textContent = status.dataset.error;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  search();
});
year.addEventListener("change", search);
query.addEventListener("input", () => {
  if (!query.value.trim()) search();
});
more.addEventListener("click", appendResults);
form.hidden = false;
