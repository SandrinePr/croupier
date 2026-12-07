// Sixlines: tips, rekenmethodes en oefeningen.
import { SIXLINES, formatBet, parseBet, promptLabel, toSpotId } from "./notation.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];

export const SIX_TIPS = [
  "Sixline = 6 nummers = twee streets naast elkaar. Uitkering 5:1.",
  "Notatie: eerste/laatste nummer, alleen 1/6, 4/9, 7/12, 13/18, 16/21, 19/24, 22/27, 25/30, 28/33, 31/36.",
  "Rekentruc: chips × 5. Of: chips × 10 : 2.",
  "2/6 is géén sixline — dat is corner 2-3-5-6. Sixline begint altijd op 1, 4, 7, 13, 16, 19, 22, 25, 28 of 31.",
  "Bij betalingsvolgorde: sixlines eerst (goedkoopste dikke-lijn kans). A verst van de cilinder, B dichterbij."
];

function Q(extra) {
  return { cat: "tipsSix", q: "", a: 0, noEq: true, hint: "", key: extra.t, ...extra };
}

export function sixTipItem(d) {
  const tip = SIX_TIPS[d] || pick(SIX_TIPS);
  return Q({
    t: "Sixline-tip", q: tip, visual: "", 
    steps: [{ kind: "choice", name: "ok", label: tip, choices: ["Begrepen, volgende"], a: 0 }],
    answerText: "Begrepen", hint: tip
  });
}

export function sixPlaceItem(d) {
  const nums = pick(SIXLINES);
  const bet = parseBet(`${nums[0]}/${nums[5]}`);
  const id = toSpotId(bet);
  return Q({
    t: `Plaats ${formatBet(bet)}`, q: `Plaats een chip op sixline ${formatBet(bet)}.`,
    steps: [{ kind: "tap", name: "plek", a: id }],
    answerText: promptLabel(bet),
    hint: `Sixline ${formatBet(bet)} dekt ${nums.join(", ")}. Uitkering 5:1. ${SIX_TIPS[0]}`
  });
}

export function sixPayItem(d) {
  const chips = ri(1, d === 0 ? 5 : d === 1 ? 12 : 20);
  const colors = d >= 1 ? ri(1, Math.min(3, d + 1)) : 1;
  const stacks = Array.from({ length: colors }, () => ri(1, chips));
  const total = stacks.reduce((a, b) => a + b, 0) * 5;
  const label = stacks.length === 1
    ? `${stacks[0]} chips op een sixline. Hoeveel stukken uitbetalen?`
    : `Sixline met kleuren: ${stacks.join(" + ")} chips. Totaal uitbetalen (alle kleuren samen)?`;
  return Q({
    t: `Sixline ×${stacks.reduce((a, b) => a + b, 0)}`, q: label,
    steps: [{ kind: "num", name: "pay", a: total, unit: "stukken" }],
    answerText: String(total),
    hint: `${stacks.join(" + ")} = ${stacks.reduce((a, b) => a + b, 0)} × 5 = ${total}. Truc: ×10 en delen door 2.`
  });
}

export function genSix(d) {
  const r = R();
  if (r < 0.2) return sixTipItem(d);
  if (r < 0.55) return sixPlaceItem(d);
  return sixPayItem(d);
}
