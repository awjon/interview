// Renders a searchable glossary from window.TERMS = [[term, definition], ...]
(function () {
  const list = document.getElementById("terms");
  const search = document.getElementById("search");
  const terms = [...window.TERMS].sort((a, b) => a[0].localeCompare(b[0]));

  function render(filter) {
    const q = (filter || "").toLowerCase();
    list.innerHTML = "";
    terms
      .filter(([t, d]) => !q || t.toLowerCase().includes(q) || d.toLowerCase().includes(q))
      .forEach(([t, d]) => {
        const dt = document.createElement("dt");
        dt.textContent = t;
        const dd = document.createElement("dd");
        dd.textContent = d;
        list.append(dt, dd);
      });
  }
  search.addEventListener("input", () => render(search.value));
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== search) { e.preventDefault(); search.focus(); }
    if (e.key === "Escape") { search.value = ""; render(""); }
  });
  render("");
})();
