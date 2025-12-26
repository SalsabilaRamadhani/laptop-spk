const STORAGE_KEY = "LAPTOP_DSS_PROMETHEE_V1";

function defaultState() {
  return {
    criteria: [],      // {id, name, type, weight}
    alternatives: [],  // {id, name, description}
    ratings: {}        // ratings[altId][critId] = number
  };
}

export function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultState();
  try {
    const parsed = JSON.parse(raw);
    return {
      criteria: Array.isArray(parsed.criteria) ? parsed.criteria : [],
      alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
      ratings: parsed.ratings && typeof parsed.ratings === "object" ? parsed.ratings : {}
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
}

// Helpers
export function newId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

// Criteria CRUD
export function addCriteria(name, type, weight) {
  const state = loadState();
  const id = newId("c");
  state.criteria.push({ id, name, type, weight: Number(weight) });
  saveState(state);
  return id;
}

export function updateCriteria(id, patch) {
  const state = loadState();
  const idx = state.criteria.findIndex(c => c.id === id);
  if (idx === -1) return false;
  state.criteria[idx] = { ...state.criteria[idx], ...patch };
  saveState(state);
  return true;
}

export function deleteCriteria(id) {
  const state = loadState();
  state.criteria = state.criteria.filter(c => c.id !== id);

  // hapus rating kolom kriteria ini
  for (const altId of Object.keys(state.ratings)) {
    if (state.ratings[altId] && state.ratings[altId][id] !== undefined) {
      delete state.ratings[altId][id];
    }
  }

  saveState(state);
}

// Alternatives CRUD
export function addAlternative(name, description) {
  const state = loadState();
  const id = newId("a");
  state.alternatives.push({ id, name, description });
  saveState(state);
  return id;
}

export function updateAlternative(id, patch) {
  const state = loadState();
  const idx = state.alternatives.findIndex(a => a.id === id);
  if (idx === -1) return false;
  state.alternatives[idx] = { ...state.alternatives[idx], ...patch };
  saveState(state);
  return true;
}

export function deleteAlternative(id) {
  const state = loadState();
  state.alternatives = state.alternatives.filter(a => a.id !== id);
  // hapus baris rating alternatif ini
  if (state.ratings[id]) delete state.ratings[id];
  saveState(state);
}

// Ratings CRUD (matrix)
export function setRating(altId, critId, value) {
  const state = loadState();
  if (!state.ratings[altId]) state.ratings[altId] = {};
  if (value === "" || value === null || value === undefined) {
    delete state.ratings[altId][critId];
  } else {
    state.ratings[altId][critId] = Number(value);
  }
  saveState(state);
}

export function getRating(altId, critId) {
  const state = loadState();
  return state.ratings?.[altId]?.[critId];
}

export function clearRatings() {
  const state = loadState();
  state.ratings = {};
  saveState(state);
}
