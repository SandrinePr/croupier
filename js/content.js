// Inhoud: onderwerpen met vraaggeneratoren en voorbeeldtoetsen.
import { colorOf, colorHint, COLORS, BETS, BET, randomBet, tableSVG } from "./roulette.js";
import { randomSpot, TYPE_NAMES } from "./blank.js";
import { makeRound, payoutSVG, betsAround, TYPE_NL, PAYS } from "./payout.js";
import { makePicture, pictureSVG, breakdown, PICTURES } from "./picture.js";
import { D } from "./store.js";
import { INSIDE_BETS, formatInsidePayout } from "./curriculum.js";
import { theoryItems, theoryGen, allTheoryItems } from "./theory.js";
import { placeItem, buitenOrdeItem, openingTapItem } from "./practice.js";
import { genSix } from "./tipsSix.js";
import { genStreet } from "./tipsStreet.js";
import { genCorner } from "./tipsCorner.js";
import { parseBet, formatBet, promptLabel } from "./notation.js";

const R = Math.random;
export const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
export const pick = arr => arr[Math.floor(R() * arr.length)];
export const range = n => Array.from({ length: n }, (_, i) => i + 1);

export function fmt(n) {
  const r = Math.round(n * 1000) / 1000;
  return (r < 0 ? "−" : "") + String(Math.abs(r)).replace(".", ",");
}

export const DIFFS = ["Makkelijk", "Gemiddeld", "Moeilijk"];
export const TABLES = [5, 6, 8, 11, 17, 35];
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
    case 6: return `${m} × 5 + ${m} = ${m * 5} + ${m}`;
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

/* ---------- kansbenamingen (theorie + tableau) ---------- */
function kansGen(d) {
  const pool = theoryItems(["h1"]).filter(q => q.fk && (q.fk.startsWith("kans") || q.fk === "topline-nums"));
  if (d === 0) return pick(pool.filter(q => /odds|count|name/.test(q.fk || "")));
  if (R() < 0.35) {
    const b = pick(INSIDE_BETS);
    const style = (D.settings && D.settings.payoutStyle) || "odds";
    return Q("kansbenamingen", `Uitkering ${b.name}?`, 0, `${b.name}: ${b.count} getallen, ${b.odds}:1`, {
      t: `Uitkering ${b.name}`, noEq: true, fk: "kans-ui-" + b.id,
      steps: [{ kind: "text", name: "uit", label: `Wat is de winstuitkering van ${b.name}?`,
        criteria: { type: "any", exact: formatInsidePayout(b, style), aliases: [formatInsidePayout(b, style), `${b.odds}:1`, `×${b.odds + 1}`, String(b.odds)] } }],
      answerText: formatInsidePayout(b, style)
    });
  }
  return pick(pool.length ? pool : theoryItems(["h1"]));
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
function picLabel(p) {
  return Object.entries(p.b).map(([t, c]) => `${c}× ${t}`).join(" + ") + ` = ${p.v}`;
}
function pictureItem(d) {
  const pic = makePicture(Math.min(d, 2));
  if (d >= 1 && R() < 0.4) {
    const p = pick(PICTURES);
    const others = PICTURES.filter(x => x.v !== p.v).sort(() => R() - 0.5).slice(0, 3);
    const opts = [p, ...others].sort(() => R() - 0.5);
    const choices = opts.map(picLabel);
    return Q("pictures", `Welke picture bet is ${p.v}?`, p.v, picLabel(p), {
      t: `Picture waarde ${p.v}`, noEq: true, fk: "pic-v-" + p.v,
      steps: [{ kind: "choice", name: "pic", label: `Welke combinatie hoort bij uitbetaling ${p.v}?`, choices, a: choices.indexOf(picLabel(p)) }],
      answerText: picLabel(p)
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
  const nColors = d === 0 ? 1 : d === 1 ? ri(1, 3) : ri(2, 5);
  const players = GROOT_COLORS.slice(0, nColors).map(c => ({ ...c }));
  const around = betsAround(n);
  const take = d === 0 ? around : around.filter(() => R() < 0.85);
  const bets = (take.length ? take : around).map(b => ({
    ...b, count: ri(1, max), player: ri(0, players.length - 1)
  }));
  // Ensure each color has at least one bet
  players.forEach((_, i) => { if (!bets.some(b => b.player === i)) bets[ri(0, bets.length - 1)].player = i; });

  const payFor = (list) => list.reduce((s, b) => s + b.count * PAYS[b.type], 0);
  const total = payFor(bets);
  const lines = players.map((pl, i) => {
    const mine = bets.filter(b => b.player === i);
    const byType = ["six", "street", "corner", "split", "straight"].map(t => {
      const cs = mine.filter(b => b.type === t);
      if (!cs.length) return "";
      const sum = cs.reduce((a, b) => a + b.count, 0);
      return `${TYPE_NL[t]} ${sum}×${PAYS[t]}=${sum * PAYS[t]}`;
    }).filter(Boolean).join(", ");
    return `${pl.name}: ${byType} → ${payFor(mine)}`;
  });

  if (nColors > 1 && R() < 0.45) {
    const pi = ri(0, players.length - 1);
    const mine = bets.filter(b => b.player === pi);
    const pay = payFor(mine);
    return Q("groot", `Nummer ${n}: ${players[pi].name}`, pay, lines.join("<br>") + `<br>Totaal alle kleuren: ${total}`, {
      t: `Nummer ${n}: uitbetaling ${players[pi].name}`, visual: payoutSVG({ n, bets, players }), noEq: true,
      steps: [{ kind: "num", name: "uitbetaling", label: `Nummer ${n} valt. Hoeveel stukken voor ${players[pi].name}?`, unit: "stukken", a: pay }],
      answerText: String(pay)
    });
  }
  return Q("groot", `Nummer ${n} valt`, total, lines.join("<br>") + `<br>Totaal: ${total}`, {
    t: `Nummer ${n}: grote uitbetaling`, visual: payoutSVG({ n, bets, players }), noEq: true,
    steps: [{ kind: "num", name: "uitbetaling", label: `Nummer ${n} valt. Hoeveel stukken${nColors > 1 ? " in totaal" : ""}?`, unit: "stukken", a: total }],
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
    desc: "Alle theorie: kansbenamingen, opening, kleuren, Rien ne va, handen wassen, meldingen. Kies hoofdstukken of alles door elkaar.",
    dnames: ["H1", "H1+H3", "Alles"],
    levels: ["Hoofdstuk 1", "Hoofdstuk 1 en 3", "Alle theoriehoofdstukken"],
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
    desc: "De tafels van 5, 6, 8, 11, 17 en 35. Zet hieronder de tafels aan die je wilt oefenen.",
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
    desc: "Plaats chips op het tableau. Gebruikt opleidingsnotatie zoals 1/3, 2/6 (corner) en 1/6 (sixline).",
    dnames: ["Nummers", "Combinaties", "Alles"],
    levels: ["Straight ups", "Split, street, corner, sixline, topline", "Alles door elkaar"],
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
    id: "tipsSix", name: "Sixlines", sym: "6", color: "#2b8a3e", defD: 1,
    desc: "Tips, chipplaatsing, uitkering 5:1 en rekentrucs voor sixlines.",
    dnames: ["Tips", "Oefenen", "Rekenen"],
    levels: ["Uitleg en herkennen", "Plaatsen en rekenen", "Moeilijkere stacks"],
    gen: d => genSix(d)
  },
  {
    id: "tipsStreet", name: "Streets", sym: "3", color: "#5c7cfa", defD: 1,
    desc: "Tips en oefeningen voor streets (11:1).",
    dnames: ["Tips", "Oefenen", "Rekenen"],
    levels: ["Uitleg", "Plaatsen en rekenen", "Moeilijker"],
    gen: d => genStreet(d)
  },
  {
    id: "tipsCorner", name: "Corners", sym: "4", color: "#e67700", defD: 1,
    desc: "Tips, notatie (2/6 = corner) en oefeningen voor corners (8:1).",
    dnames: ["Tips", "Oefenen", "Rekenen"],
    levels: ["Uitleg", "Plaatsen en valkuilen", "Moeilijker"],
    gen: d => genCorner(d)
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
    desc: "Chips op alle inzetten rond het winnende nummer. Reken het totaal uit.",
    dnames: ["1–3 chips", "1–5 chips", "1–10 chips"],
    levels: ["1 tot 3 chips", "1 tot 5 chips", "1 tot 10 chips"],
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
  { name: "Snelle tafels: 5 seconden", parts: [{ cat: "tafels", d: 1, tables: [5, 8, 11, 17, 35] }], count: 25, limit: 5 },
  { name: "Theorie proeftoets", parts: [{ cat: "theorie", d: 2 }], count: 25, limit: 0 },
  { name: "Chips plaatsen + buitenvolgorde", parts: [{ cat: "plaatsen", d: 2 }, { cat: "buitenorde", d: 1 }], count: 20, limit: 0 },
  { name: "Alle kleuren en kolommen", parts: [{ cat: "kleuren", d: 2 }], count: 40, limit: 0 },
  { name: "Picture bets", parts: [{ cat: "pictures", d: 2 }], count: 14, limit: 0 }
];
