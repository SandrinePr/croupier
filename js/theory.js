// Centrale theorievraagbank per opleidingshoofdstuk.
import {
  INSIDE_BETS, OUTSIDE_BETS, RED, BLACK, COLUMNS, columnOf, colorOf, colorLabel,
  formatInsidePayout, RIEN_SITUATIONS, RIEN_STEPS_AFTER_CALL, HAND_WASH, PHRASES, DOZENS
} from "./curriculum.js";
import { D } from "./store.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function Q(cat, q, extra = {}) {
  const t = extra.t || q;
  return { cat, q, t, a: extra.a ?? 0, hint: extra.hint || "", key: (extra.key || (cat + ":" + t)), chapter: extra.chapter, fk: extra.fk, noEq: true, ...extra };
}

const payoutStyle = () => (D.settings && D.settings.payoutStyle) || "odds";

/* ---------- 1.1 Kansbenamingen ---------- */
function kansItems() {
  const style = payoutStyle();
  const items = [];
  INSIDE_BETS.forEach(b => {
    items.push(Q("theorie", `Wat is de winstuitkering van ${b.name}?`, {
      chapter: "h1", fk: "kans-odds-" + b.id, t: `Uitkering ${b.name}`,
      steps: [{ kind: "text", name: "uitkering", label: `Wat is de winstuitkering van ${b.name}?`,
        criteria: { type: "any", exact: formatInsidePayout(b, style), aliases: [formatInsidePayout(b, style), `${b.odds}:1`, `×${b.odds + 1}`, String(b.odds)] } }],
      answerText: formatInsidePayout(b, style),
      hint: `${b.name} dekt ${b.count} getal${b.count === 1 ? "" : "len"}. Nettowinst ${b.odds}:1; totale teruggave ×${b.odds + 1}.`
    }));
    items.push(Q("theorie", `Hoeveel getallen dekt ${b.name}?`, {
      chapter: "h1", fk: "kans-count-" + b.id, t: `Aantal ${b.name}`,
      steps: [{ kind: "num", name: "aantal", a: b.count, unit: "getallen" }],
      answerText: String(b.count)
    }));
    items.push(Q("theorie", `Welke kansbenaming hoort bij uitkering ${formatInsidePayout(b, style)}?`, {
      chapter: "h1", fk: "kans-name-" + b.id, t: `Naam bij ${formatInsidePayout(b, style)}`,
      steps: [{ kind: "choice", name: "naam", choices: shuffle(INSIDE_BETS.map(x => x.name)), a: -1 }],
      answerText: b.name, hint: `${b.name}: ${b.count} getallen, ${b.odds}:1`
    }));
  });
  // Fix choice indices after shuffle
  items.filter(q => q.steps?.[0]?.kind === "choice" && q.answerText).forEach(q => {
    q.steps[0].a = q.steps[0].choices.indexOf(q.answerText);
  });
  OUTSIDE_BETS.forEach(b => {
    items.push(Q("theorie", `Totale teruggave bij ${b.name}?`, {
      chapter: "h1", fk: "out-" + b.id, t: `Teruggave ${b.name}`,
      steps: [{ kind: "text", name: "teruggave", label: `Wat is de totale teruggave inclusief inzet bij ${b.name}?`,
        criteria: { type: "any", exact: `×${b.total}`, aliases: [`×${b.total}`, `x${b.total}`, String(b.total), `${b.total}x`] } }],
      answerText: `×${b.total}`, hint: `${b.name} (${b.nums}): totale teruggave ×${b.total}.`
    }));
  });
  items.push(Q("theorie", "Noem alle nummerkansen (straight up t/m sixline).", {
    chapter: "h1", fk: "kans-all", t: "Alle nummerkansen opschrijven",
    steps: [{ kind: "text", name: "lijst", label: "Schrijf alle nummerkansen op (namen).",
      criteria: { type: "list", orderMatters: false, items: INSIDE_BETS.map(b => ({ label: b.name, any: b.aliases.concat([b.name]) })) } }],
    answerText: INSIDE_BETS.map(b => b.name).join(", "),
    hint: INSIDE_BETS.map(b => `${b.name} (${b.count} → ${b.odds}:1)`).join("<br>")
  }));
  items.push(Q("theorie", "Uit welke nummers bestaat de Topline?", {
    chapter: "h1", fk: "topline-nums", t: "Topline-nummers",
    steps: [{ kind: "text", name: "nums", label: "Uit welke nummers bestaat de Topline?",
      criteria: { type: "checklist", points: [
        { id: "0", label: "0", any: ["0"] },
        { id: "00", label: "00", any: ["00"] },
        { id: "1", label: "1", any: ["1"] },
        { id: "2", label: "2", any: ["2"] },
        { id: "3", label: "3", any: ["3"] }
      ] } }],
    answerText: "0, 00, 1, 2 en 3", hint: "Topline = 0, 00, 1, 2 en 3. Uitkering 6:1."
  }));
  return items;
}

/* ---------- 1.2 Tafelopening ---------- */
function openingItems() {
  const items = [];
  for (let d = 1; d <= 31; d++) {
    const n = d <= 36 ? d : d; // date day → number; days 1-31 map to numbers (31 exists)
    if (n > 36) continue;
    items.push(Q("theorie", `Bij tafelopening op de ${d}e van de maand: in welk nummer leg je de kogel?`, {
      chapter: "h1", fk: "open-" + d, t: `Opening dag ${d}`,
      steps: [
        { kind: "num", name: "nummer", label: `Op de ${d}e: in welk nummer leg je de kogel?`, a: n }
      ],
      answerText: String(n),
      hint: "Bij tafelopening gaat de kogel in het nummer van de datum van die dag."
    }));
  }
  items.push(Q("theorie", "Waar leg je de kogel bij tafelopening?", {
    chapter: "h1", fk: "open-rule", t: "Regel tafelopening",
    steps: [{ kind: "text", name: "regel", label: "Waar leg je de kogel bij tafelopening?",
      criteria: { type: "checklist", points: [
        { id: "datum", label: "nummer van de datum", any: ["datum", "dag van de maand", "datum van de betreffende dag"] },
        { id: "nummer", label: "in dat nummer", any: ["nummer", "kogel"] }
      ] } }],
    answerText: "In het nummer dat overeenkomt met de datum van die dag.",
    hint: "Voorbeeld: op 19 december in nummer 19."
  }));
  return items;
}

/* ---------- 1.3 Kleuren & kolommen ---------- */
function kleurKolomItems() {
  const items = [];
  for (let n = 1; n <= 36; n++) {
    const c = colorOf(n), col = columnOf(n);
    items.push(Q("theorie", `Welke kleur heeft nummer ${n}?`, {
      chapter: "h1", fk: "k" + n, t: `Kleur ${n}`,
      steps: [{ kind: "choice", name: "kleur", choices: ["Rood", "Zwart", "Groen"], a: c === "rood" ? 0 : c === "zwart" ? 1 : 2, style: "colors" }],
      answerText: colorLabel(c)
    }));
    items.push(Q("theorie", `In welke kolom ligt nummer ${n}?`, {
      chapter: "h1", fk: "col-" + n, t: `Kolom ${n}`,
      steps: [{ kind: "choice", name: "kolom", choices: ["Kolom 34", "Kolom 35", "Kolom 36"], a: [34, 35, 36].indexOf(col) }],
      answerText: `Kolom ${col}`, hint: `Eerste kolom eindigt op 34, tweede op 35, derde op 36.`
    }));
  }
  items.push(Q("theorie", "Welke kleur hebben 0 en 00?", {
    chapter: "h1", fk: "k0", t: "Kleur 0/00",
    steps: [{ kind: "choice", name: "kleur", choices: ["Rood", "Zwart", "Groen"], a: 2, style: "colors" }],
    answerText: "Groen"
  }));
  items.push(Q("theorie", "Schrijf alle rode nummers op.", {
    chapter: "h1", fk: "red-all", t: "Alle rode nummers",
    steps: [{ kind: "text", name: "rood", label: "Noem alle rode nummers (1–36).",
      criteria: { type: "list", orderMatters: false, items: [...RED].map(n => String(n)) } }],
    answerText: [...RED].join(", ")
  }));
  items.push(Q("theorie", "Schrijf alle zwarte nummers op.", {
    chapter: "h1", fk: "black-all", t: "Alle zwarte nummers",
    steps: [{ kind: "text", name: "zwart", label: "Noem alle zwarte nummers (1–36).",
      criteria: { type: "list", orderMatters: false, items: [...BLACK].map(n => String(n)) } }],
    answerText: [...BLACK].join(", ")
  }));
  return items;
}

/* ---------- 3.1–3.2 Rien ne va ---------- */
function rienItems() {
  const items = [];
  items.push(Q("theorie", "Wanneer roep je niets speelt? Noem alle zeven situaties.", {
    chapter: "h3", fk: "rien-7", t: "Zeven situaties Rien ne va",
    steps: [{ kind: "text", name: "zeven", label: "Noem de zeven situaties waarin je niets speelt roept.",
      criteria: { type: "list", orderMatters: false, items: [
        { label: "Voorwerp in cilinder", any: ["voorwerp", "valt"] },
        { label: "Geen zeven draairondes", any: ["zeven", "draairondes", "7"] },
        { label: "Kogel uit cilinder", any: ["uit de cilinder", "geraakt"] },
        { label: "Zelfde draairichting", any: ["zelfde", "draairichting"] },
        { label: "Cilinder stil", any: ["stil"] },
        { label: "Snelheid beïnvloed", any: ["snelheid", "beinvloed", "beïnvloed"] },
        { label: "THZ/chef/pitboss", any: ["thz", "chef", "pitboss", "pit boss"] }
      ] } }],
    answerText: RIEN_SITUATIONS.join(" "),
    hint: RIEN_SITUATIONS.map((s, i) => `${i + 1}. ${s}`).join("<br>")
  }));
  items.push(Q("theorie", "Wat roep je eerst bij Rien ne va?", {
    chapter: "h3", fk: "rien-roep", t: "Roep Niets speelt",
    steps: [{ kind: "text", name: "roep", label: "Wat roep je eerst?",
      criteria: { type: "phrase", exact: "Niets speelt.", aliases: ["niets speelt", "rien ne va"] } }],
    answerText: "Niets speelt."
  }));
  items.push(Q("theorie", "Zet de handelingen na “Niets speelt” in de juiste volgorde.", {
    chapter: "h3", fk: "rien-volgorde", t: "Handelingen Rien ne va",
    steps: [{ kind: "text", name: "stappen", label: "Beschrijf de vier stappen na het roepen van Niets speelt, in volgorde.",
      criteria: { type: "checklist", orderMatters: true, points: [
        { id: "1", label: "Kogel terug in voorgaand nummer", any: ["kogel", "voorgaande", "terug"] },
        { id: "2", label: "Oorzaak verhelpen", any: ["oorzaak", "verhelpen"] },
        { id: "3", label: "Cilinder oorspronkelijke draairichting", any: ["draairichting", "cilinder"] },
        { id: "4", label: "Alles speelt na één ronde", any: ["alles speelt", "draaironde"] }
      ] } }],
    answerText: RIEN_STEPS_AFTER_CALL.join(" → "),
    hint: RIEN_STEPS_AFTER_CALL.map((s, i) => `${i + 1}. ${s}`).join("<br>")
  }));
  RIEN_SITUATIONS.forEach((s, i) => {
    items.push(Q("theorie", `Is dit een situatie voor niets speelt? ${s}`, {
      chapter: "h3", fk: "rien-yn-" + i, t: `Rien situatie ${i + 1}`,
      steps: [{ kind: "choice", name: "ja", choices: ["Ja, niets speelt", "Nee, gewoon doorspelen"], a: 0 }],
      answerText: "Ja, niets speelt", hint: s
    }));
  });
  items.push(Q("theorie", "De kogel heeft acht draairondes gemaakt. Roep je niets speelt?", {
    chapter: "h3", fk: "rien-false-8", t: "Geen rien bij 8 rondes",
    steps: [{ kind: "choice", name: "nee", choices: ["Ja, niets speelt", "Nee"], a: 1 }],
    answerText: "Nee", hint: "Niets speelt bij minder dan zeven draairondes, niet bij meer."
  }));
  return items;
}

/* ---------- 5.2 / 5.3 Procedures ---------- */
function procedureItems() {
  const items = [];
  items.push(Q("theorie", "Wat roep je wanneer een chip op de grond valt?", {
    chapter: "h5", fk: "stukje", t: "Stukje gevallen",
    steps: [{ kind: "text", name: "roep", label: "Wat roep je wanneer een chip op de grond valt?",
      criteria: { type: "phrase", exact: PHRASES.stukje.exact, aliases: PHRASES.stukje.aliases } }],
    answerText: PHRASES.stukje.exact
  }));
  items.push(Q("theorie", "Noem alle twaalf momenten waarop je je handen moet wassen.", {
    chapter: "h5", fk: "handen-12", t: "Twaalf handen wassen",
    steps: [{ kind: "text", name: "12", label: "Noem alle twaalf momenten (volgorde maakt niet uit).",
      criteria: { type: "list", orderMatters: false, items: [
        { label: "Na cashbox", any: ["cashbox", "cashgeld", "wegstoppen"] },
        { label: "Na overhandigen chips", any: ["overhandigen", "wissel", "betaling"] },
        { label: "Na tray/cashblok", any: ["tray", "cashblok", "ordenen"] },
        { label: "Na tableau maken", any: ["tableau"] },
        { label: "Voor openen gewonnen kansen", any: ["openen", "gewonnen"] },
        { label: "Voor sluiten winnend nummer", any: ["sluiten", "winnende"] },
        { label: "Voor verlaten tafel", any: ["verlaten", "speeltafel"] },
        { label: "Voor aannemen cash/chips", any: ["aannemen"] },
        { label: "Voor/na oprapen chip", any: ["oprapen", "grond", "gevallen"] },
        { label: "Voor iets uit zak", any: ["zak"] },
        { label: "Voor burenprint", any: ["burenprint"] },
        { label: "Voor dolly", any: ["dolly"] }
      ] } }],
    answerText: HAND_WASH.join(" "),
    hint: HAND_WASH.map((s, i) => `${i + 1}. ${s}`).join("<br>")
  }));
  HAND_WASH.forEach((s, i) => {
    const before = /voor /i.test(s);
    items.push(Q("theorie", `Handen wassen: ${s} — voor of na?`, {
      chapter: "h5", fk: "hand-timing-" + i, t: `Handen timing ${i + 1}`,
      steps: [{ kind: "choice", name: "timing", label: s.replace(/^Voor |^Na /i, "… "), choices: ["Voor de handeling", "Na de handeling", "Voor én na"], a: /voor en na/i.test(s) ? 2 : before ? 0 : 1 }],
      answerText: /voor en na/i.test(s) ? "Voor én na" : before ? "Voor de handeling" : "Na de handeling",
      hint: s
    }));
  });
  return items;
}

/* ---------- 6.1 / 6.2 Fouten ---------- */
function foutItems() {
  const items = [];
  items.push(Q("theorie", "Wat meld je bij gefabriceerde stukken op een winnende kans?", {
    chapter: "h6", fk: "fabriceren", t: "Gefabriceerd en gecorrigeerd",
    steps: [{ kind: "text", name: "melding", label: "Welke melding doe je bij de chef/pitboss/toezichthouder?",
      criteria: { type: "phrase", exact: PHRASES.gefabriceerd.exact, aliases: PHRASES.gefabriceerd.aliases } }],
    answerText: PHRASES.gefabriceerd.exact
  }));
  const colors = ["rood", "blauw", "geel", "groen", "zwart", "wit"];
  const bets = ["straight up 17", "split 8/11", "corner 2/6", "street 1/3", "sixline 1/6"];
  for (let i = 0; i < 12; i++) {
    const col = pick(colors), val = pick([1, 2, 5, 10, 25]), bet = pick(bets), num = ri(1, 36);
    items.push(Q("theorie", `Je haalde per ongeluk ${val} ${col} weg van ${bet} (nummer ${num} won). Formuleer de melding.`, {
      chapter: "h6", fk: "verschoven-" + i, t: `Verschoven ${col} ${val}`,
      steps: [{ kind: "text", name: "melding", label: `Chip: ${val}× ${col} op ${bet}. Wat zeg je na terugplaatsen (met toestemming)?`,
        criteria: { type: "checklist", points: [
          { id: "waarde", label: "waarde", any: [String(val), "waarde"] },
          { id: "kleur", label: "kleur", any: [col] },
          { id: "positie", label: "positie/kans", any: bet.split(/[\s/]+/).concat(["positie", bet]) },
          { id: "verschoven", label: "verschoven", any: ["verschoven"] },
          { id: "terug", label: "teruggeplaatst", any: ["teruggeplaatst", "terug geplaatst"] }
        ] } }],
      answerText: `${val} ${col} ${bet} verschoven en teruggeplaatst`,
      hint: "Benoem waarde, kleur en oorspronkelijke positie, gevolgd door “verschoven en teruggeplaatst”. Eerst melden en toestemming afwachten."
    }));
  }
  items.push(Q("theorie", "Wat is de juiste volgorde als je per ongeluk een winnende chip weghaalt?", {
    chapter: "h6", fk: "verschoven-stappen", t: "Stappen verschoven chip",
    steps: [{ kind: "text", name: "stappen", label: "Beschrijf de stappen in volgorde.",
      criteria: { type: "checklist", orderMatters: true, points: [
        { id: "1", label: "Melden bij toezichthouder", any: ["melden", "toezichthouder"] },
        { id: "2", label: "Benoemen waar en welke kleur", any: ["benoem", "kleur", "waar"] },
        { id: "3", label: "Toestemming afwachten", any: ["toestemming", "wachten"] },
        { id: "4", label: "Chip terugplaatsen", any: ["terugplaatsen", "terug plaatsen"] },
        { id: "5", label: "Verschoven en teruggeplaatst", any: ["verschoven", "teruggeplaatst"] }
      ] } }],
    answerText: "Melden → benoemen → toestemming → terugplaatsen → “verschoven en teruggeplaatst”."
  }));
  return items;
}

const BANK = {
  kansbenamingen: kansItems,
  opening: openingItems,
  kleuren: kleurKolomItems,
  rien: rienItems,
  procedures: () => [...procedureItems(), ...foutItems().filter(q => q.chapter === "h5")],
  fouten: foutItems,
  handen: () => procedureItems().filter(q => q.fk?.startsWith("hand") || q.fk === "handen-12"),
  stukje: () => procedureItems().filter(q => q.fk === "stukje"),
  all: null
};

export function allTheoryItems() {
  // Geen lange cache: payoutStyle-instelling moet meteen doorwerken.
  return [
    ...kansItems(),
    ...openingItems(),
    ...kleurKolomItems(),
    ...rienItems(),
    ...procedureItems(),
    ...foutItems()
  ];
}

export function theoryItems(chapters) {
  const all = allTheoryItems();
  if (!chapters || !chapters.length) return all;
  const set = new Set(chapters);
  return all.filter(q => set.has(q.chapter));
}

export function theoryGen(chapters) {
  const pool = theoryItems(chapters);
  return () => pick(pool);
}

export const THEORY_CHAPTER_FILTERS = [
  { id: "h1", name: "H1 Basiskennis" },
  { id: "h3", name: "H3 Rien ne va" },
  { id: "h5", name: "H5 Procedures" },
  { id: "h6", name: "H6 Fouten" }
];
