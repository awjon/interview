// ---------- helpers & saved state ----------
const $ = (id) => document.getElementById(id);
const TOUCH = matchMedia("(hover: none)").matches;
const hint = (k) => (TOUCH ? "" : ` (${k})`); // keyboard hints only where there's a keyboard
const KEY = "icc.session.v1";
const blank = () => ({ company: "", role: "", interviewer: "", notes: "", told: [], asked: [], callStart: null });
let state = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

const fmt = (ms) => {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0");
};

$("link-cloud").href = LINKS.cloud;
$("link-cyber").href = LINKS.cyber;
$("link-resume").href = LINKS.resume;

// ---------- grid ----------
const grid = $("grid");
const modal = $("modal");
const sorted = [...QUESTIONS].sort((a, b) => a.keyword.localeCompare(b.keyword));
const tiles = sorted.map((q) => {
  const btn = document.createElement("button");
  btn.className = "tile";
  btn.innerHTML = `<span class="badge">✓ told</span><span class="kw"></span><span class="sub"></span>`;
  btn.querySelector(".kw").textContent = q.keyword;
  const story = STORIES[q.story];
  btn.querySelector(".sub").textContent = story ? story.title : "no story yet";
  if (!story) btn.classList.add("empty");
  btn.addEventListener("click", () => openQuestion(q));
  grid.appendChild(btn);
  return { q, btn };
});

function refreshTold() {
  tiles.forEach(({ q, btn }) => btn.classList.toggle("told", state.told.includes(q.story)));
  const n = state.told.length;
  $("told-count").textContent = n ? `${n} stor${n === 1 ? "y" : "ies"} told` : "";
}

// ---------- impact strip ----------
Object.entries(STORIES).filter(([, s]) => s.impact).forEach(([key, s]) => {
  const chip = document.createElement("button");
  chip.className = "chip";
  chip.textContent = s.impact;
  chip.title = s.title;
  chip.addEventListener("click", () => openStory(key));
  $("impact").appendChild(chip);
});

// ---------- popup ----------
let current = null; // { q, key, practice, revealed }
let timerStart = 0, timerId = null;

function fillList(id, items) {
  const ul = $(id);
  ul.innerHTML = "";
  (items || []).forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    ul.appendChild(li);
  });
}

// Open a question. If its main story is already told and the backup isn't, lead with a warning.
function openQuestion(q, practice = false) {
  render({ q, key: q.story, practice, revealed: !practice });
  startTimer();
  showModal(modal);
}

// Open a story on its own (from an impact chip).
function openStory(key) {
  const q = QUESTIONS.find((x) => x.story === key) || { question: "", story: key };
  render({ q: { ...q, angle: "", backup: "" }, key, practice: false, revealed: true, standalone: true });
  startTimer();
  showModal(modal);
}

function render(c) {
  current = c;
  const { q, key } = c;
  const story = STORIES[key] || { title: "Add a story in stories.js", principles: [] };
  const isBackup = key !== q.story;
  $("m-question").textContent = c.standalone ? "" : q.question;
  $("m-practice").hidden = c.revealed;
  $("m-body").hidden = !c.revealed;

  $("m-cat").textContent = (isBackup ? "BACKUP STORY · " : "") + [story.num, story.category].filter(Boolean).join(" · ");
  $("m-title").textContent = story.title;
  $("m-principles").textContent = (story.principles || []).join(" · ");
  $("m-angle").textContent = !isBackup && q.angle ? q.angle : "";
  ["s", "t", "a", "r"].forEach((k) => fillList("m-" + k, story[k]));

  const told = state.told.includes(key);
  const warn = $("m-warn");
  const backupFree = q.backup && STORIES[q.backup] && !state.told.includes(q.backup);
  warn.hidden = !(told && !isBackup && !c.practice);
  warn.textContent = backupFree
    ? `You already told this story in this interview. ${TOUCH ? "Swipe or tap below for the backup." : "Consider the backup (B)."}`
    : "You already told this story in this interview.";

  const tb = $("m-told");
  tb.hidden = !STORIES[key];
  tb.textContent = told ? "✓ Told" + hint("T to undo") : "Mark as told" + hint("T");
  tb.classList.toggle("on", told);

  const btn = $("m-backup");
  const otherKey = isBackup ? q.story : q.backup;
  if (otherKey && STORIES[otherKey]) {
    btn.hidden = false;
    const otherTold = state.told.includes(otherKey) ? " (told)" : "";
    btn.textContent = (isBackup ? "← Main story: " : "Backup → ") + STORIES[otherKey].title + otherTold;
    btn.classList.toggle("suggest", !isBackup && told && backupFree);
  } else {
    btn.hidden = true;
  }
}

$("m-backup").addEventListener("click", () => {
  const { q, key } = current;
  render({ ...current, key: key === q.story ? q.backup : q.story });
});

function toggleTold() {
  if (!current || !current.revealed || !STORIES[current.key]) return;
  const k = current.key;
  state.told = state.told.includes(k) ? state.told.filter((x) => x !== k) : [...state.told, k];
  save();
  refreshTold();
  render(current);
}
$("m-told").addEventListener("click", toggleTold);

function startTimer() {
  timerStart = Date.now();
  clearInterval(timerId);
  const el = $("m-timer");
  const tick = () => {
    const ms = Date.now() - timerStart;
    el.textContent = fmt(ms);
    el.className = "timer" + (ms > 150000 ? " over" : ms > 90000 ? " warn" : "");
  };
  tick();
  timerId = setInterval(tick, 500);
}

function showModal(m) {
  if (document.activeElement) document.activeElement.blur(); // so shortcuts reach the popup
  m.hidden = false;
  const focusable = m.querySelector(".close");
  if (focusable) focusable.focus();
}
function closeModals() {
  modal.hidden = true;
  $("help").hidden = true;
  clearInterval(timerId);
  current = null;
}
$("close").addEventListener("click", closeModals);
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
[modal, $("help")].forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));

// ---------- practice mode ----------
let practiceDeck = [];
function nextPractice() {
  if (!practiceDeck.length) practiceDeck = [...QUESTIONS].sort(() => Math.random() - 0.5);
  openQuestion(practiceDeck.pop(), true);
}
$("btn-practice").addEventListener("click", nextPractice);
$("m-next").addEventListener("click", nextPractice);
$("m-reveal").addEventListener("click", () => render({ ...current, revealed: true }));

// ---------- search ----------
const search = $("search");
const haystack = (q) => {
  const s = STORIES[q.story] || {};
  return [q.keyword, q.question, q.aliases, s.title, (s.principles || []).join(" "),
    ...["s", "t", "a", "r"].flatMap((k) => s[k] || [])].join(" ").toLowerCase();
};
tiles.forEach((t) => (t.text = haystack(t.q)));

function applySearch() {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  let first = null;
  tiles.forEach((t) => {
    // keyword/alias hits rank first; story-text hits still count
    const hit = words.every((w) => t.text.includes(w));
    t.btn.classList.toggle("dim", words.length > 0 && !hit);
    t.btn.classList.toggle("match", words.length > 0 && hit);
    if (hit && words.length) {
      const strong = words.every((w) => (t.q.keyword + " " + (t.q.aliases || "")).toLowerCase().includes(w));
      if (!first || (strong && !first.strong)) first = { t, strong };
    }
  });
  return first && first.t;
}
search.addEventListener("input", applySearch);
search.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); const hit = applySearch(); if (hit) openQuestion(hit.q); }
  if (e.key === "Escape") { search.value = ""; applySearch(); search.blur(); e.stopPropagation(); }
});

// ---------- interview bar ----------
[["s-company", "company"], ["s-role", "role"], ["s-interviewer", "interviewer"]].forEach(([id, k]) => {
  $(id).value = state[k];
  $(id).addEventListener("input", (e) => { state[k] = e.target.value; save(); updateTitle(); });
});
function updateTitle() {
  document.title = state.company ? `${state.company} · Interview Command Center` : "Interview Command Center";
}

const clockBtn = $("clock-btn");
function tickClock() {
  $("clock-time").textContent = state.callStart ? fmt(Date.now() - state.callStart) : "0:00";
  clockBtn.textContent = state.callStart ? "■ End call" : "▶ Start call";
  clockBtn.classList.toggle("live", !!state.callStart);
}
clockBtn.addEventListener("click", () => {
  state.callStart = state.callStart ? null : Date.now();
  save();
  tickClock();
});
setInterval(tickClock, 1000);

$("btn-reset").addEventListener("click", () => {
  if (!confirm("Start a new interview? This clears the company fields, told stories, checked questions, notes and the call clock.")) return;
  state = blank();
  save();
  location.reload();
});

// ---------- side panel ----------
document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => showTab(tab.dataset.tab)));
function showTab(name) {
  setView(name);
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".tabpane").forEach((p) => (p.hidden = p.id !== "tab-" + name));
}

const notes = $("notes");
notes.value = state.notes;
notes.addEventListener("input", () => { state.notes = notes.value; save(); });
$("stamp").addEventListener("click", () => {
  const now = new Date();
  const label = state.callStart ? fmt(Date.now() - state.callStart) : now.toTimeString().slice(0, 5);
  const prefix = notes.value && !notes.value.endsWith("\n") ? "\n" : "";
  notes.value += `${prefix}[${label}] `;
  notes.focus();
  notes.setSelectionRange(notes.value.length, notes.value.length);
  state.notes = notes.value; save();
});

ASK_THEM.forEach((text, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<label><input type="checkbox"> <span></span></label>`;
  li.querySelector("span").textContent = text;
  const box = li.querySelector("input");
  box.checked = state.asked.includes(i);
  li.classList.toggle("done", box.checked);
  box.addEventListener("change", () => {
    state.asked = box.checked ? [...state.asked, i] : state.asked.filter((x) => x !== i);
    li.classList.toggle("done", box.checked);
    save();
  });
  $("ask-list").appendChild(li);
});

QUICK.forEach(({ title, points }) => {
  const d = document.createElement("details");
  d.innerHTML = "<summary></summary><ul></ul>";
  d.querySelector("summary").textContent = title;
  points.forEach((p) => {
    const li = document.createElement("li");
    li.textContent = p;
    d.querySelector("ul").appendChild(li);
  });
  $("quick-list").appendChild(d);
});

// ---------- phone layout ----------
// On narrow screens the side panel becomes full-screen views picked from a bottom tab bar.
function setView(view) {
  document.body.dataset.view = view;
  document.querySelectorAll(".mobilenav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
}
document.querySelectorAll(".mobilenav button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.view === "stories") setView("stories"); else showTab(b.dataset.view);
  window.scrollTo(0, 0);
}));
setView("stories");

// Interview details fold away on phones; the toggle shows the company once it's filled in.
const sessionbar = $("sessionbar"), detailsToggle = $("details-toggle");
function updateDetailsLabel() {
  const open = sessionbar.classList.contains("open");
  const label = [state.company, state.role].filter(Boolean).join(" · ") || "Add interview details";
  detailsToggle.textContent = label + (open ? " ▴" : " ▾");
  detailsToggle.setAttribute("aria-expanded", open);
}
detailsToggle.addEventListener("click", () => { sessionbar.classList.toggle("open"); updateDetailsLabel(); });
["s-company", "s-role"].forEach((id) => $(id).addEventListener("input", updateDetailsLabel));
updateDetailsLabel();

// Touch devices have no keyboard shortcuts, so drop the key hints.
if (TOUCH) {
  document.body.classList.add("touch");
  search.placeholder = "🔍 Search questions or stories";
  $("m-reveal").textContent = "Reveal story";
  $("m-next").textContent = "Next question";
}

// Swipe left/right on an open story to switch between main and backup.
let touchX = null;
modal.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
modal.addEventListener("touchend", (e) => {
  if (touchX === null || !current || !current.revealed) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) > 80 && !$("m-backup").hidden) $("m-backup").click();
});

// Offline support once the app is served from a web address (not when opened as a file).
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}

// ---------- keyboard ----------
document.addEventListener("keydown", (e) => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (e.key === "Escape") {
    if (typing) return document.activeElement.blur();
    if (!modal.hidden || !$("help").hidden) return closeModals();
    search.value = ""; applySearch(); return;
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();

  if (!modal.hidden && current) {
    if (!current.revealed && (k === " " || k === "enter")) { e.preventDefault(); return $("m-reveal").click(); }
    if (current.practice && k === "r") return nextPractice();
    if (k === "b" && !$("m-backup").hidden && current.revealed) return $("m-backup").click();
    if (k === "t") return toggleTold();
    return;
  }
  if (k === "/") { e.preventDefault(); search.focus(); search.select(); }
  else if (k === "?") { showModal($("help")); }
  else if (k === "p") { nextPractice(); }
  else if (k === "n") { e.preventDefault(); showTab("notes"); notes.focus(); }
});

refreshTold();
tickClock();
updateTitle();
