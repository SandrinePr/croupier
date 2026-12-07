// Praktijkgenerators: chips plaatsen (opleidingsnotatie) en buiten-betalingsvolgorde.
import { parseBet, formatBet, promptLabel, toSpotId, SIXLINES } from "./notation.js";
import { outsidePaymentOrder, describeNumber } from "./outsideOrder.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];

function Q(cat, extra) {
  return { cat, q: "", a: 0, noEq: true, hint: "", key: extra.t, ...extra };
}

const STREETS = Array.from({ length: 12 }, (_, i) => {
  const a = i * 3 + 1; return parseBet(`${a}/${a + 2}`);
});
const CORNERS = [];
for (let n = 1; n <= 32; n++) {
  if ((n - 1) % 3 === 2) continue;
  CORNERS.push(parseBet(`${n}/${n + 4}`));
}
const SPLITS = [];
for (let n = 1; n <= 36; n++) {
  if ((n - 1) % 3 !== 2) SPLITS.push(parseBet(`${n}/${n + 1}`));
  if (n + 3 <= 36) SPLITS.push(parseBet(`${n}/${n + 3}`));
}
const SIXES = SIXLINES.map(s => parseBet(`${s[0]}/${s[5]}`));

function randomInsideBet(filter) {
  const pools = {
    straight: () => parseBet(String(ri(1, 36))),
    split: () => pick(SPLITS),
    street: () => pick(STREETS),
    corner: () => pick(CORNERS),
    sixline: () => pick(SIXES),
    topline: () => parseBet("topline")
  };
  const types = filter && filter.length ? filter : Object.keys(pools);
  const type = pick(types);
  return pools[type]();
}

/** 2.1 Chips plaatsen with training notation. */
export function placeItem(d, typeFilter) {
  const filters = [
    ["straight"],
    ["split", "street", "corner", "sixline", "topline"],
    ["straight", "split", "street", "corner", "sixline", "topline"]
  ];
  const bet = randomInsideBet(typeFilter || filters[d] || filters[2]);
  const id = toSpotId(bet);
  return Q("plaatsen", {
    t: `Plaats ${formatBet(bet)}`,
    q: `Plaats: ${promptLabel(bet)}`,
    steps: [{ kind: "tap", name: "plek", a: id }],
    answerText: promptLabel(bet),
    hint: `${promptLabel(bet)} → tik op de juiste positie. ${bet.type === "corner" && formatBet(bet) === "2/6" ? "Let op: 2/6 is een corner." : ""}`
  });
}

/** 2.2 Outside payment order. */
export function buitenOrdeItem(d) {
  // Prefer numbers 1-36; include 0/00 rarely on hard
  let n;
  if (d >= 2 && R() < 0.08) n = pick(["0", "00"]);
  else n = ri(1, 36);
  const order = outsidePaymentOrder(n);
  const info = describeNumber(n);
  if (!order.length) {
    return Q("buitenorde", {
      t: `Nummer ${n} — geen buiten`,
      q: `Nummer ${n} valt. Welke buitenweddenschappen win je?`,
      steps: [{ kind: "choice", name: "geen", choices: ["Geen (0/00)", "Kolom + kleur", "Alleen manque"], a: 0 }],
      answerText: "Geen (0/00)",
      hint: "Op 0 en 00 winnen geen kolom, dozijn, kleur, odd/even of manque/passe."
    });
  }
  return Q("buitenorde", {
    t: `Nummer ${n} buitenvolgorde`,
    q: `Nummer ${n} valt. Tik de winnende buitenweddenschappen in de juiste betalingsvolgorde.`,
    steps: [{
      kind: "orderTap",
      name: "volgorde",
      label: `Nummer ${n} valt — betalingsvolgorde buiten`,
      winning: order.map(o => ({ id: o.id, label: o.short || o.label, tapId: o.tapId })),
      distractors: distractorsFor(order)
    }],
    answerText: order.map(o => o.short || o.label).join(" → "),
    hint: `Volgorde: ${order.map(o => o.short || o.label).join(" → ")}. Vast: kolom → passe → oneven → 3e dozijn → zwart → rood → 2e dozijn → even → manque → 1e dozijn (alleen winnende).`,
    meta: info
  });
}

function distractorsFor(order) {
  const all = [
    { id: "col34", label: "Kolom 34" }, { id: "col35", label: "Kolom 35" }, { id: "col36", label: "Kolom 36" },
    { id: "passe", label: "Passe" }, { id: "manque", label: "Manque" },
    { id: "odd", label: "Oneven" }, { id: "even", label: "Even" },
    { id: "rood", label: "Rood" }, { id: "zwart", label: "Zwart" },
    { id: "dozen1", label: "Eerste dozijn" }, { id: "dozen2", label: "Tweede dozijn" }, { id: "dozen3", label: "Derde dozijn" }
  ];
  const win = new Set(order.map(o => o.id));
  return all.filter(x => !win.has(x.id));
}

/** Opening: tap the date number on the table. */
export function openingTapItem() {
  const day = ri(1, 31);
  const n = day; // 1-31 all exist on American table
  return Q("theorie", {
    t: `Opening: tik ${n}`,
    q: `Vandaag is de ${day}e. Tik het nummer waarin je de kogel legt.`,
    chapter: "h1",
    steps: [{ kind: "tap", name: "nummer", a: `straight:${n}` }],
    answerText: String(n),
    hint: "De kogel gaat in het nummer van de datum.",
    fk: "open-tap-" + day
  });
}
