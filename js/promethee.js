export function normalizeWeights(criteria) {
  const sum = criteria.reduce((acc, c) => acc + Number(c.weight || 0), 0);
  if (sum <= 0) return criteria.map(c => ({ ...c, wNorm: 0 }));
  return criteria.map(c => ({ ...c, wNorm: Number(c.weight || 0) / sum }));
}

export function preferenceUsual(aVal, bVal, type) {
  if (type === "benefit") return aVal > bVal ? 1 : 0;
  if (type === "cost") return aVal < bVal ? 1 : 0;
  return 0;
}

/**
 * @param {Array} alternatives [{id,name,description}]
 * @param {Array} criteria [{id,name,type,weight}]
 * @param {Object} ratings ratings[altId][critId] = number
 * @returns {Object} { pi, flows, ranking, criteriaW }
 */
export function runPromethee(alternatives, criteria, ratings) {
  const n = alternatives.length;
  if (n < 2) throw new Error("Minimal butuh 2 alternatif.");

  if (criteria.length < 1) throw new Error("Minimal butuh 1 kriteria.");

  const criteriaW = normalizeWeights(criteria);

  // pi[aId][bId]
  const pi = {};
  for (const a of alternatives) {
    pi[a.id] = {};
    for (const b of alternatives) pi[a.id][b.id] = 0;
  }

  // compute pi
  for (const a of alternatives) {
    for (const b of alternatives) {
      if (a.id === b.id) continue;
      let sum = 0;

      for (const c of criteriaW) {
        const aVal = Number(ratings?.[a.id]?.[c.id] ?? 0);
        const bVal = Number(ratings?.[b.id]?.[c.id] ?? 0);
        const p = preferenceUsual(aVal, bVal, c.type);
        sum += c.wNorm * p;
      }

      pi[a.id][b.id] = sum; // 0..1
    }
  }

  // flows
  const flows = {}; // flows[aId]={phiPlus,phiMinus,phi}
  for (const a of alternatives) {
    let out = 0, inn = 0;
    for (const b of alternatives) {
      if (a.id === b.id) continue;
      out += pi[a.id][b.id];
      inn += pi[b.id][a.id];
    }
    const denom = Math.max(1, n - 1);
    const phiPlus = out / denom;
    const phiMinus = inn / denom;
    const phi = phiPlus - phiMinus;
    flows[a.id] = { phiPlus, phiMinus, phi };
  }

  // ranking
  const ranking = [...alternatives].sort((x, y) => flows[y.id].phi - flows[x.id].phi);

  return { pi, flows, ranking, criteriaW };
}
