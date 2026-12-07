// Inhoud: onderwerpen met vraaggeneratoren en voorbeeldtoetsen.
import { colorOf, colorHint, COLORS, BETS, BET, randomBet, tableSVG } from "./roulette.js";
import { randomSpot, TYPE_NAMES } from "./blank.js";
import { makeRound, payoutSVG, betsAround, TYPE_NL, PAYS } from "./payout.js";
import { makePicture, pictureSVG, breakdown, PICTURES } from "./picture.js";
import { D } from "./store.js";
import { INSIDE_BETS, OUTSIDE_BETS, formatInsidePayout } from "./curriculum.js";
import { theoryItems } from "./theory.js";
import { placeItem, buitenOrdeItem, openingTapItem } from "./practice.js";

const R = Math.random;
export const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
export const pick = arr => arr[Math.floor(R() * arr.length)];
export const range = n => Array.from({ length: n }, (_, i) => i + 1);

export function fmt(n) {
  const r = Math.round(n * 1000) / 1000;
  return (r < 0 ? "−" : "") + String(Math.abs(r)).replace(".", ",");
}

export const DIFFS = ["Makkelijk", "Gemiddeld", "Moeilijk"];
export const TABLES = [5, 8, 11, 17, 35];
export const TBL = [
  { list: TABLES, mult: 10 },
  { list: TABLES, mult: 20 },
  { list: TABLES, mult: 20 }
];

function Q(cat, q, a, hint, extra = {}) {
  const t = extra.t || q;
  return { cat, q, t, a, hint: hint || "", key: cat + ":" + t, ...extra };
}

function tafelHint(t, m) {
  switch (t) {
    case 35: return `${m} × 30 + ${m} × 5 = ${m * 30} + ${m * 5}`;
    case 17: return `${m} × 20 − ${m} × 3 = ${m * 20} − ${m * 3}`;
    case 11: return `${m} × 10 + ${m} = ${m * 10} + ${m}`;
    case 8: return `drie keer verdubbelen: ${m * 2}, ${m * 4}, ${m * 8}`;
    case 5: return `${m} × 10 : 2 = ${m * 10} : 2`;
  }
  return "";
}

const tafelItem = (t, m) => Q("tafels", `${m} × ${t}`, t * m, tafelHint(t, m), { fk: `${t}x${m}` });

function tableItems(make) {
  return (d, tables) => {
    const T = TBL[d], own = (tables || []).filter(t => T.list.includes(t)), ts = own.length ? own : T.list;
    return ts.flatMap(t => range(T.mult).map(m => make(t, m)));
  };
}
function tableGen(make) {
  return (d, tables) => {
    const T = TBL[d];
    const own = (tables || []).filter(t => T.list.includes(t));
    return make(pick(own.length ? own : T.list), ri(1, T.mult));
  };
}

/* ---------- kleuren + kolommen ---------- */
const KLEUR_SETS = [range(12).map(String), range(24).map(String), ["0", "00", ...range(36).map(String)]];
function kleurItem(n) {
  const num = n === "0" || n === "00" ? n : +n, c = colorOf(num);
  return Q("kleuren", n, c, colorHint(num), {
    t: `Kleur van ${n}`, fk: "k" + n, noEq: true,
    choices: COLORS, ai: COLORS.findIndex(x => x.toLowerCase() === c), answerText: c, choiceStyle: "colors"
  });
}
function kolomItem(n) {
  if (n === "0" || n === "00") {
    return Q("kleuren", `Kolom van ${n}?`, 0, "0 en 00 liggen in geen kolom.", {
      t: `Kolom ${n}`, fk: "col-" + n, noEq: true,
      steps: [{ kind: "choice", name: "kolom", choices: ["Kolom 34", "Kolom 35", "Kolom 36", "Geen kolom"], a: 3 }],
      answerText: "Geen kolom"
    });
  }
  const col = ((n - 1) % 3 === 0) ? 34 : ((n - 1) % 3 === 1) ? 35 : 36;
  return Q("kleuren", `Kolom van ${n}?`, col, `Kolom ${col} eindigt op ${col}.`, {
    t: `Kolom ${n}`, fk: "coln-" + n, noEq: true,
    steps: [{ kind: "choice", name: "kolom", choices: ["Kolom 34", "Kolom 35", "Kolom 36"], a: [34, 35, 36].indexOf(col) }],
    answerText: `Kolom ${col}`
  });
}
function kleurKolomGen(d) {
  if (R() < 0.45) return kolomItem(ri(1, 36));
  return kleurItem(pick(KLEUR_SETS[d]));
}

/* ---------- inzetten ---------- */
const BET_NAMES = BETS.map(b => b.name);
function betItem(d) {
  const bet = randomBet(d), B = BET[bet.type];
  const style = (D.settings && D.settings.payoutStyle) || "odds";
  const payLabel = style === "totalReturn" ? `×${B.p + 1}` : `${B.p} tegen 1`;
  return Q("inzetten", "", B.p, `${B.name}${B.fr ? ` (${B.fr})` : ""} op ${bet.label}: ${B.p} tegen 1`, {
    t: `${B.name}: ${bet.label}`, visual: tableSVG(bet), noEq: true,
    steps: [
      { kind: "choice", name: "inzet", label: "Welke inzet ligt hier?", choices: BET_NAMES, a: BETS.indexOf(B) },
      { kind: "num", name: "uitbetaling", label: style === "totalReturn" ? "Totale teruggave (inclusief inzet)?" : "Wat is de nettowinst-uitbetaling?", unit: style === "totalReturn" ? "×" : "tegen 1", a: style === "totalReturn" ? B.p + 1 : B.p }
    ],
    answerText: `${B.name}, ${payLabel}`
  });
}

/* ---------- kansbenamingen ---------- */
function kansGen(d) {
  const style = (D.settings && D.settings.payoutStyle) || "odds";
  const roll = R();
  if (roll < 0.35 || d === 0) {
    const b = pick(INSIDE_BETS);
    return Q("kansbenamingen", `Uitkering ${b.name}?`, 0, `${b.name}: ${b.count} getallen, ${b.odds}:1`, {
      t: `Uitkering ${b.name}`, noEq: true, fk: "kans-ui-" + b.id,
      steps: [{ kind: "text", name: "uit", label: `Wat is de winstuitkering van ${b.name}?`,
        criteria: { type: "any", exact: formatInsidePayout(b, style), aliases: [formatInsidePayout(b, style), `${b.odds}:1`, `×${b.odds + 1}`, String(b.odds)] } }],
      answerText: formatInsidePayout(b, style)
    });
  }
  if (roll < 0.55) {
    const b = pick(INSIDE_BETS);
    return Q("kansbenamingen", `Hoeveel getallen dekt ${b.name}?`, b.count, `${b.name}: ${b.count}`, {
      t: `Aantal ${b.name}`, noEq: true, fk: "kans-n-" + b.id,
      steps: [{ kind: "num", name: "aantal", a: b.count, unit: "getallen" }],
      answerText: String(b.count)
    });
  }
  if (roll < 0.75) {
    const b = pick(OUTSIDE_BETS);
    return Q("kansbenamingen", `Totale teruggave bij ${b.name}?`, 0, `${b.name}: ×${b.total}`, {
      t: `Teruggave ${b.name}`, noEq: true, fk: "out-" + b.id,
      steps: [{ kind: "text", name: "ter", label: `Totale teruggave inclusief inzet bij ${b.name}?`,
        criteria: { type: "any", exact: `×${b.total}`, aliases: [`×${b.total}`, `x${b.total}`, String(b.total)] } }],
      answerText: `×${b.total}`
    });
  }
  const b = pick(INSIDE_BETS);
  const names = INSIDE_BETS.map(x => x.name);
  const choices = names.slice().sort(() => R() - 0.5);
  return Q("kansbenamingen", `Welke kans hoort bij ${formatInsidePayout(b, style)}?`, 0, `${b.name}: ${b.odds}:1`, {
    t: `Naam bij ${formatInsidePayout(b, style)}`, noEq: true, fk: "kans-name-" + b.id,
    steps: [{ kind: "choice", name: "naam", choices, a: choices.indexOf(b.name) }],
    answerText: b.name
  });
}

/* ---------- plaatsen ---------- */
function plekItem(d) {
  return placeItem(d);
}

/* ---------- uitbetalingsvolgorde nummers ---------- */
const VOLGORDE_UITLEG = "Eerst de dikke lijn, goedkoopste eerst: six lines, dan de street. Dan corners, splits en straight up. Binnen een groep: verst van de cilinder, dan verst van de dealer.";
function volgordeItem(d) {
  const rd = makeRound(d), pl = rd.players;
  const sorted = [...pl].sort((a, b) => a.order - b.order);
  return Q("volgorde", `Nummer ${rd.n} valt`, 0, VOLGORDE_UITLEG, {
    t: `Nummer ${rd.n} · ${pl.length} kleuren`, visual: payoutSVG(rd), noEq: true,
    steps: [{ kind: "form", name: "volgorde", label: `Nummer ${rd.n} valt`, parts: pl.length * 2,
      rows: pl.map(p => ({ name: p.name, color: p.color, ink: p.ink, order: p.order, pay: p.pay,
        detail: p.bets.map(b => `${b.count}× ${TYPE_NL[b.type].toLowerCase()} ${b.label} = ${b.count * PAYS[b.type]}`).join(", ") })) }],
    answerText: sorted.map(p => `${p.order}. ${p.name} ${p.pay}`).join(" · ")
  });
}

/* ---------- picture bets ---------- */
function picCombo(p) {
  return Object.entries(p.b).map(([t, c]) => `${c}× ${t}`).join(" + ");
}
function pictureItem(d) {
  const pic = makePicture(Math.min(d, 2));
  if (d >= 1 && R() < 0.4) {
    const p = pick(PICTURES);
    const others = PICTURES.filter(x => x.v !== p.v).sort(() => R() - 0.5).slice(0, 3);
    const opts = [p, ...others].sort(() => R() - 0.5);
    const choices = opts.map(picCombo);
    const correct = picCombo(p);
    return Q("pictures", `Welke combinatie hoort bij picture ${p.v}?`, p.v, `${correct} = ${p.v}`, {
      t: `Picture waarde ${p.v}`, noEq: true, fk: "pic-v-" + p.v,
      steps: [{ kind: "choice", name: "pic", label: `Welke chipcombinatie geeft uitbetaling ${p.v}?`, choices, a: choices.indexOf(correct) }],
      answerText: `${correct} = ${p.v}`
    });
  }
  return Q("pictures", "", pic.v, breakdown(pic), {
    t: `Picture: ${breakdown(pic)}`, visual: pictureSVG(pic), noEq: true, fk: "pic-" + pic.v,
    steps: [{ kind: "num", name: "uitbetaling", label: "Wat is de uitbetaling?", unit: "stukken", a: pic.v }],
    answerText: String(pic.v)
  });
}

/* ---------- grote uitbetaling ---------- */
const GROOT_MAX = [3, 5, 10];
const GROOT_COLORS = [
  { name: "Geel", color: "#f4c84a", ink: "#2b2100" },
  { name: "Blauw", color: "#1c7ed6", ink: "#fff" },
  { name: "Roze", color: "#e64980", ink: "#fff" },
  { name: "Wit", color: "#f8f9fa", ink: "#1d1f21" },
  { name: "Oranje", color: "#f08c00", ink: "#fff" },
  { name: "Turquoise", color: "#15aabf", ink: "#fff" }
];
function grootItem(d) {
  const n = ri(4, 36), max = GROOT_MAX[d] ?? 5;
  const players = [GROOT_COLORS[0]];
  const around = betsAround(n);
  const take = d === 0 ? around : around.filter(() => R() < 0.85);
  const bets = (take.length ? take : around).map(b => ({
    ...b, count: ri(1, max), player: 0
  }));

  const payFor = (list) => list.reduce((s, b) => s + b.count * PAYS[b.type], 0);
  const total = payFor(bets);
  const byType = ["six", "street", "corner", "split", "straight"].map(t => {
    const cs = bets.filter(b => b.type === t);
    if (!cs.length) return "";
    const sum = cs.reduce((a, b) => a + b.count, 0);
    return `${TYPE_NL[t]} ${sum}×${PAYS[t]}=${sum * PAYS[t]}`;
  }).filter(Boolean).join(", ");
  const hint = `${players[0].name}: ${byType} → ${total}`;

  return Q("groot", `Nummer ${n} valt`, total, hint, {
    t: `Nummer ${n}: grote uitbetaling`, visual: payoutSVG({ n, bets, players }), noEq: true,
    steps: [{ kind: "num", name: "uitbetaling", label: `Nummer ${n} valt. Hoeveel stukken?`, unit: "stukken", a: total }],
    answerText: String(total)
  });
}

/* ---------- theorie centraal ---------- */
function theorieGen(d, chapters) {
  const ch = chapters && chapters.length ? chapters : ["h1", "h3", "h5", "h6"];
  const pool = theoryItems(ch);
  let q = pick(pool);
  // Occasionally inject opening tap
  if (ch.includes("h1") && R() < 0.08) q = openingTapItem();
  return { ...q, cat: "theorie" };
}

/* ---------- CATS ---------- */
export const CATS = [
  {
    id: "theorie", name: "Theorie", sym: "☰", color: "#2f6fb0", defD: 1, wide: true,
    desc: "Tafelopening, Rien ne va, stukje gevallen, handen wassen, fabriceren en verschoven chips. Kansbenamingen en kleuren zitten in aparte modules.",
    dnames: ["H1", "H1+H3", "Alles"],
    levels: ["Tafelopening", "Opening + Rien ne va", "Alle theoriehoofdstukken"],
    gen: d => theorieGen(d, d === 0 ? ["h1"] : d === 1 ? ["h1", "h3"] : ["h1", "h3", "h5", "h6"]),
    items: d => theoryItems(d === 0 ? ["h1"] : d === 1 ? ["h1", "h3"] : ["h1", "h3", "h5", "h6"]).map(q => ({ ...q, cat: "theorie" }))
  },
  {
    id: "kansbenamingen", name: "Kansbenamingen", sym: "◎", color: "#b7791f", defD: 1,
    desc: "Kansbenamingen, aantal getallen en winstuitkeringen. Inclusief Topline.",
    dnames: ["Basis", "Gemengd", "Alles"],
    levels: ["Uitkeringen en aantallen", "Herkennen en invullen", "Alles inclusief opschrijven"],
    gen: d => kansGen(d)
  },
  {
    id: "tafels", name: "Uitbetalingstafels", sym: "×", color: "#1b7a4b", tables: true, defD: 1,
    desc: "De tafels van 5, 8, 11, 17 en 35. Zet hieronder de tafels aan die je wilt oefenen.",
    dnames: ["×10", "×20"],
    levels: ["Tot en met ×10", "Tot en met ×20"],
    items: tableItems(tafelItem), gen: tableGen(tafelItem)
  },
  {
    id: "kleuren", name: "Kleuren en kolommen", sym: "●", color: "#c62828", defD: 2,
    desc: "Kleur van elk nummer en kolom 34, 35 of 36.",
    dnames: ["1–12", "1–24", "Alles"],
    levels: ["Nummers 1 t/m 12", "Nummers 1 t/m 24", "Alle nummers, ook 0 en 00"],
    items: d => KLEUR_SETS[d].flatMap(n => {
      const out = [kleurItem(n)];
      if (n !== "0" && n !== "00") out.push(kolomItem(+n));
      return out;
    }),
    gen: d => kleurKolomGen(d)
  },
  {
    id: "inzetten", name: "Inzetten herkennen", sym: "◎", color: "#b7791f", defD: 2,
    desc: "Je ziet een chip op de Amerikaanse tafel. Kies welke inzet het is en vul de uitbetaling in.",
    dnames: ["Binnen", "Buiten", "Alles"],
    levels: ["Inside bets", "Outside bets", "Alle inzetten"],
    gen: d => betItem(d)
  },
  {
    id: "plaatsen", name: "Chips plaatsen", sym: "⌖", color: "#2f6fb0", defD: 2,
    desc: "Plaats chips op het tableau aan de hand van notatie zoals 19, 2/5, 1/3, 2/6, 1/6 of topline — zonder de kanssoort te noemen.",
    dnames: ["Nummers", "Combinaties", "Alles"],
    levels: ["Alleen nummers", "Combinaties (splits t/m topline)", "Alles door elkaar"],
    gen: d => plekItem(d)
  },
  {
    id: "buitenorde", name: "Betalingsvolgorde buiten", sym: "⇄", color: "#0b7285", defD: 1,
    desc: "Kolommen, dozijnen en enkelvoudige kansen in de vaste opleidingsvolgorde aanklikken.",
    dnames: ["Makkelijk", "Gemiddeld", "Moeilijk"],
    levels: ["Duidelijke nummers", "Meer afleiding", "Inclusief 0/00"],
    gen: d => buitenOrdeItem(d)
  },
  {
    id: "volgorde", name: "Betalingsvolgorde nummers", sym: "123", color: "#7048e8", defD: 1,
    desc: "Gekleurde chips rond het winnende nummer. Vul per kleur volgorde en stukken in.",
    dnames: ["2 kleuren", "3 kleuren", "3–5 kleuren"],
    levels: ["2 kleuren, 3 chips", "3 kleuren, 4–5 chips", "3–5 kleuren, 5–8 chips"],
    gen: d => volgordeItem(d)
  },
  {
    id: "pictures", name: "Picture bets", sym: "◉", color: "#c2255c", defD: 2,
    desc: "De 14 picture bets uit de opleiding. Herken het patroon en vul de uitbetaling in.",
    dnames: ["2 chips", "3 chips", "Alles"],
    levels: ["Pictures met 2 chips", "Pictures met 3 chips", "Alle 14 pictures"],
    gen: d => pictureItem(d)
  },
  {
    id: "groot", name: "Grote uitbetaling", sym: "Σ", color: "#e8590c", defD: 1,
    desc: "Chips van één kleur op alle inzetten rond het winnende nummer. Reken het totaal uit.",
    dnames: ["1–3 chips", "1–5 chips", "1–10 chips"],
    levels: ["1 tot 3 chips per positie", "1 tot 5 chips per positie", "1 tot 10 chips per positie"],
    gen: d => grootItem(d)
  },
  {
    id: "mix", name: "Alles door elkaar", sym: "?", color: "#c9a227", wide: true,
    desc: "Vragen uit alle onderwerpen door elkaar.",
    levels: ["Makkelijk", "Gemiddeld", "Moeilijk"],
    gen(d) { return CAT[pick(MIXABLE)].gen(d); }
  }
];
export const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
export const MIXABLE = CATS.filter(c => c.id !== "mix" && c.id !== "theorie").map(c => c.id);

export const PRESETS = [
  { name: "Alle tafels t/m ×20", parts: [{ cat: "tafels", d: 1, tables: TABLES.slice() }], count: 50, limit: 0 },
  { name: "Snelle tafels: 5 seconden", parts: [{ cat: "tafels", d: 1, tables: TABLES.slice() }], count: 25, limit: 5 },
  { name: "Theorie proeftoets", parts: [{ cat: "theorie", d: 2 }], count: 25, limit: 0 },
  { name: "Chips plaatsen + buitenvolgorde", parts: [{ cat: "plaatsen", d: 2 }, { cat: "buitenorde", d: 1 }], count: 20, limit: 0 },
  { name: "Alle kleuren en kolommen", parts: [{ cat: "kleuren", d: 2 }], count: 40, limit: 0 },
  { name: "Picture bets", parts: [{ cat: "pictures", d: 2 }], count: 14, limit: 0 }
];
