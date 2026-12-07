// Inhoudelijke antwoordcontrole: normalisatie, fuzzy match, checklist-scoring.

export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[''`´]/g, "")
    .replace(/[.,;:!?"""«»]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function lev(a, b) {
  a = normalize(a); b = normalize(b);
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + c);
    }
  }
  return dp[m][n];
}

export function fuzzyEqual(given, expected, maxDist) {
  const g = normalize(given), e = normalize(expected);
  if (!g || !e) return false;
  if (g === e) return true;
  const limit = maxDist != null ? maxDist : Math.max(1, Math.floor(e.length * 0.18));
  return lev(g, e) <= limit;
}

export function matchesAny(given, list, maxDist) {
  return (list || []).some(x => fuzzyEqual(given, x, maxDist));
}

/** Short phrase check (e.g. "Stukje gevallen"). */
export function checkPhrase(given, aliases, exact) {
  const ok = matchesAny(given, aliases || [exact], Math.max(2, Math.floor(normalize(exact || aliases[0]).length * 0.2)));
  return { ok, score: ok ? 1 : 0, max: 1, missing: ok ? [] : [exact || aliases[0]], feedback: ok ? "" : `Juiste formulering: ${exact || aliases[0]}` };
}

/**
 * Checklist: required content points (keywords or aliases per point).
 * points: [{ id, label, any: string[] }] — each point matches if any keyword/phrase appears.
 * orderMatters: if true, points must appear in order in the answer.
 */
export function checkChecklist(given, points, { orderMatters = false, partial = true } = {}) {
  const g = normalize(given);
  const found = [];
  const missing = [];
  let lastIdx = -1;
  let orderOk = true;

  for (const p of points) {
    const alts = (p.any || [p.label]).map(normalize);
    let hit = -1;
    for (const a of alts) {
      if (!a) continue;
      const i = g.indexOf(a);
      if (i >= 0) { hit = i; break; }
      // fuzzy token presence for short keys
      if (a.length <= 12 && g.split(" ").some(w => fuzzyEqual(w, a, 1))) { hit = g.indexOf(normalize(a[0])); break; }
    }
    // also accept if any alt is fuzzy-equal to a sentence fragment
    if (hit < 0) {
      for (const a of alts) {
        if (a.length >= 8 && (g.includes(a.slice(0, Math.min(8, a.length))) || fuzzyEqual(g, a, 3))) {
          hit = 0; break;
        }
      }
    }
    if (hit >= 0) {
      found.push(p);
      if (orderMatters && hit < lastIdx) orderOk = false;
      lastIdx = Math.max(lastIdx, hit);
    } else missing.push(p);
  }

  const score = found.length;
  const max = points.length;
  let ok = missing.length === 0 && (!orderMatters || orderOk);
  if (!partial) ok = ok && score === max;

  const feedbackParts = [];
  if (missing.length) feedbackParts.push("Ontbreekt: " + missing.map(p => p.label).join("; "));
  if (orderMatters && found.length === max && !orderOk) feedbackParts.push("De volgorde klopt niet.");

  return {
    ok,
    score: orderMatters && !orderOk && missing.length === 0 ? Math.max(0, score - 1) : score,
    max,
    found: found.map(p => p.id || p.label),
    missing: missing.map(p => p.label),
    feedback: feedbackParts.join(" ")
  };
}

/** Multi-line list: each expected item should appear (order free unless specified). */
export function checkListAnswer(given, expectedItems, { orderMatters = false } = {}) {
  const lines = String(given || "").split(/[\n;]+/).map(s => s.trim()).filter(Boolean);
  const points = expectedItems.map((item, i) => ({
    id: "i" + i,
    label: typeof item === "string" ? item : item.label,
    any: typeof item === "string" ? [item] : (item.any || [item.label])
  }));
  // Prefer matching against full text so numbering/bullets don't matter
  return checkChecklist(given, points, { orderMatters, partial: true });
}

export function checkOpen(given, criteria) {
  if (!criteria) return { ok: false, score: 0, max: 1, feedback: "" };
  if (criteria.type === "phrase") return checkPhrase(given, criteria.aliases, criteria.exact);
  if (criteria.type === "checklist") return checkChecklist(given, criteria.points, criteria);
  if (criteria.type === "list") return checkListAnswer(given, criteria.items, criteria);
  if (criteria.type === "any") {
    const ok = matchesAny(given, criteria.aliases || [criteria.exact]);
    return { ok, score: ok ? 1 : 0, max: 1, missing: ok ? [] : [criteria.exact], feedback: ok ? "" : `Antwoord: ${criteria.exact}` };
  }
  if (criteria.type === "number") {
    const n = parseFloat(String(given).replace(",", ".").replace("−", "-"));
    const ok = !Number.isNaN(n) && Math.abs(n - criteria.a) < 1e-6;
    return { ok, score: ok ? 1 : 0, max: 1, feedback: ok ? "" : `Het is ${criteria.a}` };
  }
  return checkPhrase(given, criteria.aliases || [criteria.exact], criteria.exact);
}
