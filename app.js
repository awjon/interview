document.getElementById("link-cloud").href = LINKS.cloud;
document.getElementById("link-cyber").href = LINKS.cyber;
document.getElementById("link-resume").href = LINKS.resume;

const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
const $ = (id) => document.getElementById(id);
const sorted = [...QUESTIONS].sort((a, b) => a.keyword.localeCompare(b.keyword));

sorted.forEach((q) => {
  const btn = document.createElement("button");
  btn.className = "tile";
  const story = STORIES[q.story];
  btn.innerHTML = `<span class="kw"></span><span class="sub"></span>`;
  btn.querySelector(".kw").textContent = q.keyword;
  btn.querySelector(".sub").textContent = story ? story.title : "no story yet";
  if (!story) btn.classList.add("empty");
  btn.addEventListener("click", () => open(q, q.story));
  grid.appendChild(btn);
});

function fillList(id, items) {
  const ul = $(id);
  ul.innerHTML = "";
  (items || []).forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    ul.appendChild(li);
  });
}

// Show question q using story `key` (the main story, or its backup).
function open(q, key) {
  const story = STORIES[key] || { title: "Add a story in stories.js", principles: [] };
  const isBackup = key !== q.story;
  $("m-question").textContent = q.question;
  $("m-cat").textContent = (isBackup ? "BACKUP STORY · " : "") +
    [story.num, story.category].filter(Boolean).join(" · ");
  $("m-title").textContent = story.title;
  $("m-principles").textContent = story.principles.join(" · ");
  $("m-angle").textContent = !isBackup && q.angle ? q.angle : "";
  fillList("m-s", story.s);
  fillList("m-t", story.t);
  fillList("m-a", story.a);
  fillList("m-r", story.r);

  const btn = $("m-backup");
  const otherKey = isBackup ? q.story : q.backup;
  if (otherKey && STORIES[otherKey]) {
    btn.hidden = false;
    btn.textContent = (isBackup ? "← Back to main story: " : "Backup story → ") + STORIES[otherKey].title;
    btn.onclick = () => open(q, otherKey);
  } else {
    btn.hidden = true;
  }
  modal.hidden = false;
  $("close").focus();
}

function close() { modal.hidden = true; }

$("close").addEventListener("click", close);
modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

// Type a letter or two to jump to a matching tile; Esc closes; B toggles backup story.
let typed = "", typedTimer;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return close();
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  if (!modal.hidden) {
    if (e.key.toLowerCase() === "b" && !$("m-backup").hidden) $("m-backup").click();
    return;
  }
  typed += e.key.toLowerCase();
  clearTimeout(typedTimer);
  typedTimer = setTimeout(() => (typed = ""), 800);
  const hit = [...grid.children].find((t) => t.querySelector(".kw").textContent.toLowerCase().startsWith(typed));
  if (hit) hit.focus();
});
