// Fill "Latest" with the newest blog posts and hub items.
// A hub that can't be read keeps its link, at the end of the list.
const FEEDS = {
  paper: "https://papers.mitchelloharawild.com/latest.json",
  talk: "https://slides.mitchelloharawild.com/latest.json",
  package: "https://pkg.mitchelloharawild.com/latest.json"
};
const SHOWN = 6;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function row(kind, item) {
  const url = new URL(item.href);
  if (url.protocol !== "https:") throw new Error(`unexpected link: ${item.href}`);
  const [, month, day] = item.date.match(/^\d{4}-(\d{2})-(\d{2})$/);
  const li = document.querySelector(".latest-list li:has([data-date])").cloneNode(true);
  const entry = li.querySelector(".latest-item");
  entry.dataset.kind = kind;
  entry.dataset.date = item.date;
  li.querySelector("a").href = url.href;
  li.querySelector(".latest-title").textContent = item.title;
  li.querySelector(".latest-subtitle").textContent = item.subtitle;
  li.querySelector(".latest-date").textContent = `${+day} ${MONTHS[month - 1]}`;
  return li;
}

async function update() {
  const block = document.querySelector(".latest-list");
  const list = block.querySelector("ul");
  const kinds = Object.keys(FEEDS);
  const results = await Promise.allSettled(kinds.map(async (kind) => {
    const response = await fetch(FEEDS[kind], { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error(`${response.status}`);
    const { items } = await response.json();
    if (!items.length) throw new Error("no items");
    return items.map((item) => row(kind, item));
  }));
  const down = kinds.filter((kind, i) => results[i].status === "rejected")
    .map((kind) => list.querySelector(`[data-kind="${kind}"]:not([data-date])`).closest("li"));
  const date = (li) => li.querySelector("[data-date]").dataset.date;
  const items = [...list.querySelectorAll("li:has([data-date])"), ...results.flatMap((result) => result.value ?? [])]
    .sort((a, b) => date(b).localeCompare(date(a)));
  list.replaceChildren(...items.slice(0, SHOWN - down.length), ...down);
  block.classList.add("loaded");
}

update();

// Browsers without scroll-driven animations: show the navbar name once the heading has gone
if (!CSS.supports("animation-timeline: scroll()")) {
  const header = document.getElementById("quarto-header");
  new IntersectionObserver(([entry]) => header.classList.toggle("name-hidden", entry.isIntersecting))
    .observe(document.querySelector(".hero h1"));
}
