// Centrale theorievraagbank: alleen theorie die niet al in aparte oefenmodules zit.
// (Kansbenamingen / kleuren-kolommen zitten in eigen modules.)
import {
  RIEN_SITUATIONS, RIEN_STEPS_AFTER_CALL, HAND_WASH, PHRASES
} from "./curriculum.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];

function Q(cat, q, extra = {}) {
  const t = extra.t || q;
  return { cat, q, t, a: extra.a ?? 0, hint: extra.hint || "", key: (extra.key || (cat + ":" + t)), chapter: extra.chapter, fk: extra.fk, noEq: true, ...extra };
}

/* ---------- 1.2 Tafelopening ---------- */
function openingItems() {
  const items = [];
  for (let d = 1; d <= 31; d++) {
    items.push(Q("theorie", `Bij tafelopening op de ${d}e van de maand: in welk nummer leg je de kogel?`, {
      chapter: "h1", fk: "open-" + d, t: `Opening dag ${d}`,
      steps: [{ kind: "num", name: "nummer", label: `Op de ${d}e: in welk nummer leg je de kogel?`, a: d }],
      answerText: String(d),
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
  items.push(Q("theorie", "Op 19 december: waar leg je de kogel?", {
    chapter: "h1", fk: "open-ex-19", t: "Voorbeeld 19 december",
    steps: [{ kind: "choice", name: "ex", choices: ["Nummer 19", "Nummer 12", "Nummer 0", "Willekeurig nummer"], a: 0 }],
    answerText: "Nummer 19",
    hint: "De kogel gaat in het nummer van de datum."
  }));
  items.push(Q("theorie", "Klopt dit? Bij tafelopening mag je de kogel in een willekeurig nummer leggen.", {
    chapter: "h1", fk: "open-tf", t: "Opening waar/niet waar",
    steps: [{ kind: "choice", name: "tf", choices: ["Waar", "Niet waar"], a: 1 }],
    answerText: "Niet waar",
    hint: "Altijd het nummer van de datum van die dag."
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
  items.push(Q("theorie", "Wat zeg je nadat de kogel opnieuw is gegeven na Rien ne va?", {
    chapter: "h3", fk: "rien-alles", t: "Alles speelt",
    steps: [{ kind: "text", name: "roep", label: "Wat zeg je dan?",
      criteria: { type: "phrase", exact: "Alles speelt.", aliases: ["alles speelt"] } }],
    answerText: "Alles speelt."
  }));
  RIEN_SITUATIONS.forEach((s, i) => {
    items.push(Q("theorie", `Is dit een situatie voor niets speelt? ${s}`, {
      chapter: "h3", fk: "rien-yn-" + i, t: `Rien situatie ${i + 1}`,
      steps: [{ kind: "choice", name: "ja", choices: ["Ja, niets speelt", "Nee, gewoon doorspelen"], a: 0 }],
      answerText: "Ja, niets speelt", hint: s
    }));
  });
  const falseSituations = [
    { q: "De kogel heeft acht draairondes gemaakt. Roep je niets speelt?", a: 1, hint: "Niets speelt bij minder dan zeven draairondes, niet bij meer.", fk: "rien-false-8" },
    { q: "Een gast hoest aan de tafel. Roep je niets speelt?", a: 1, hint: "Alleen de zeven vaste situaties (of THZ/chef/pitboss).", fk: "rien-false-hoest" },
    { q: "De kogel en de cilinder draaien tegengesteld. Roep je niets speelt?", a: 1, hint: "Niets speelt als ze dezelfde kant op draaien.", fk: "rien-false-tegen" },
    { q: "Er valt een voorwerp in de cilinder tijdens het draaien. Roep je niets speelt?", a: 0, hint: "Ja — voorwerp in de cilinder is situatie 1.", fk: "rien-true-voorwerp" }
  ];
  falseSituations.forEach(s => {
    items.push(Q("theorie", s.q, {
      chapter: "h3", fk: s.fk, t: s.fk,
      steps: [{ kind: "choice", name: "nee", choices: ["Ja, niets speelt", "Nee"], a: s.a }],
      answerText: s.a === 0 ? "Ja, niets speelt" : "Nee", hint: s.hint
    }));
  });
  items.push(Q("theorie", "Vul in: Je roept eerst “____”. Daarna leg je de kogel terug in het ____ nummer.", {
    chapter: "h3", fk: "rien-fill", t: "Invullen Rien",
    steps: [{ kind: "text", name: "fill", label: "Vul de ontbrekende woorden in (beide).",
      criteria: { type: "checklist", points: [
        { id: "roep", label: "Niets speelt", any: ["niets speelt"] },
        { id: "nummer", label: "voorgaand nummer", any: ["voorgaand", "voorgaande", "vorig"] }
      ] } }],
    answerText: "Niets speelt · voorgaande nummer",
    hint: "Eerst “Niets speelt.” Daarna kogel terug in het voorgaande nummer."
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
  items.push(Q("theorie", "Een chip valt van het tableau op de grond. Wat doe je eerst?", {
    chapter: "h5", fk: "stukje-sit", t: "Situatie stukje gevallen",
    steps: [{ kind: "choice", name: "act", choices: [
      "“Stukje gevallen.” roepen",
      "Direct oprapen zonder te melden",
      "Negeren tot de ronde klaar is",
      "Alleen de gast waarschuwen"
    ], a: 0 }],
    answerText: "“Stukje gevallen.” roepen",
    hint: "Eerst hardop: “Stukje gevallen.”"
  }));
  items.push(Q("theorie", "Klopt dit? Bij een chip op de grond zeg je “Stukje gevallen.”", {
    chapter: "h5", fk: "stukje-tf", t: "Stukje waar/niet waar",
    steps: [{ kind: "choice", name: "tf", choices: ["Waar", "Niet waar"], a: 0 }],
    answerText: "Waar"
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
  const ynHands = [
    { q: "Moet je je handen wassen vóór het plaatsen van de dolly?", a: 0, fk: "hand-yn-dolly" },
    { q: "Moet je je handen wassen ná het ordenen van de tray/cashblok?", a: 0, fk: "hand-yn-tray" },
    { q: "Moet je je handen wassen ná het plaatsen van de dolly?", a: 1, fk: "hand-yn-dolly-na", hint: "Voor het plaatsen van de dolly, niet erna." },
    { q: "Bij een gevallen chip was je voor én na oprapen (na akkoord toezichthouder).", a: 0, fk: "hand-yn-grond" }
  ];
  ynHands.forEach(s => {
    items.push(Q("theorie", s.q, {
      chapter: "h5", fk: s.fk, t: s.fk,
      steps: [{ kind: "choice", name: "yn", choices: ["Ja", "Nee"], a: s.a }],
      answerText: s.a === 0 ? "Ja" : "Nee",
      hint: s.hint || ""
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
  items.push(Q("theorie", "Er worden stukken op een winnende kans gefabriceerd. Wat zeg je?", {
    chapter: "h6", fk: "fabriceren-mc", t: "Fabriceren meerkeuze",
    steps: [{ kind: "choice", name: "m", choices: [
      "Gefabriceerd en gecorrigeerd.",
      "Verschoven en teruggeplaatst.",
      "Stukje gevallen.",
      "Niets speelt."
    ], a: 0 }],
    answerText: "Gefabriceerd en gecorrigeerd."
  }));
  items.push(Q("theorie", "Klopt dit? Bij fabriceren meld je eerst bij de chef/pitboss/toezichthouder.", {
    chapter: "h6", fk: "fabriceren-tf", t: "Fabriceren waar/niet waar",
    steps: [{ kind: "choice", name: "tf", choices: ["Waar", "Niet waar"], a: 0 }],
    answerText: "Waar"
  }));
  const colors = ["rood", "blauw", "geel", "groen", "zwart", "wit"];
  const bets = ["straight up 17", "split 8/11", "corner 2/6", "street 1/3", "sixline 1/6", "topline"];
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
  items.push(Q("theorie", "Je hebt per ongeluk een winnende chip weggehaald. Mag je die meteen terugleggen?", {
    chapter: "h6", fk: "verschoven-toestemming", t: "Toestemming eerst",
    steps: [{ kind: "choice", name: "mag", choices: [
      "Nee, eerst melden en toestemming afwachten",
      "Ja, als je het daarna meldt",
      "Alleen als de gast het gezien heeft",
      "Ja, altijd"
    ], a: 0 }],
    answerText: "Nee, eerst melden en toestemming afwachten"
  }));
  return items;
}

export function allTheoryItems() {
  return [
    ...openingItems(),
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
  { id: "h1", name: "H1 Tafelopening" },
  { id: "h3", name: "H3 Rien ne va" },
  { id: "h5", name: "H5 Procedures" },
  { id: "h6", name: "H6 Fouten" }
];
