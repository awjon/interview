document.getElementById("link-cloud").href = LINKS.cloud;
document.getElementById("link-cyber").href = LINKS.cyber;
document.getElementById("link-resume").href = LINKS.resume;

const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
const sorted = [...STORIES].sort((a, b) => a.keyword.localeCompare(b.keyword));
const EMPTY = "— add this in stories.js —";

sorted.forEach((story) => {
  const btn = document.createElement("button");
  btn.className = "tile";
  btn.textContent = story.keyword;
  if (!story.situation && !story.action) btn.classList.add("empty");
  btn.addEventListener("click", () => open(story));
  grid.appendChild(btn);
});

function setText(id, value) {
  const el = document.getElementById(id);
  el.textContent = value || EMPTY;
  el.classList.toggle("missing", !value);
}

function open(story) {
  setText("m-keyword", story.keyword);
  setText("m-question", story.question);
  setText("m-s", story.situation);
  setText("m-t", story.task);
  setText("m-a", story.action);
  setText("m-r", story.result);
  const tags = document.getElementById("m-tags");
  tags.textContent = story.tags && story.tags.length ? "Also works for: " + story.tags.join(", ") : "";
  modal.hidden = false;
  document.getElementById("close").focus();
}

function close() { modal.hidden = true; }

document.getElementById("close").addEventListener("click", close);
modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

// Type a letter or two to jump to a matching tile; Esc closes the popup.
let typed = "", typedTimer;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return close();
  if (!modal.hidden || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  typed += e.key.toLowerCase();
  clearTimeout(typedTimer);
  typedTimer = setTimeout(() => (typed = ""), 800);
  const tiles = [...grid.children];
  const hit = tiles.find((t) => t.textContent.toLowerCase().startsWith(typed));
  if (hit) hit.focus();
});
