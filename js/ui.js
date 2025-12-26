import { loadState, resetState } from "./storage.js";

export function bindResetButton(btnId = "btnReset") {
  const btn = document.getElementById(btnId);
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (confirm("Reset semua data (criteria, alternatives, ratings)?")) {
      resetState();
      location.reload();
    }
  });
}

export function fillNavCounts() {
  const s = loadState();
  const c = document.getElementById("countCriteria");
  const a = document.getElementById("countAlt");
  const r = document.getElementById("countRatings");
  if (c) c.textContent = s.criteria.length;
  if (a) a.textContent = s.alternatives.length;

  // hitung sel rating terisi
  let filled = 0;
  for (const altId of Object.keys(s.ratings || {})) {
    filled += Object.keys(s.ratings[altId] || {}).length;
  }
  if (r) r.textContent = filled;
}
