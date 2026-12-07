// Streets: tips en oefeningen.
import { parseBet, formatBet, promptLabel, toSpotId } from "./notation.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];

const STREETS = Array.from({ length: 12 }, (_, i) => {
  const a = i * 3 + 1;
  return [a, a + 1, a + 2];
});

export const STREET_TIPS = [
  "Street = 3 nummers op één rij (transversale pleine). Uitkering 11:1.",
  "Notatie: eerste/laatste, bijvoorbeeld 1/3, 4/6, 7/9.",
  "Rekentruc: chips × 11 = chips × 10 + chips.",
  "Op het tableau ligt de street op de lijn aan de korte kant van de drie nummers."
];

function Q(extra) {
  return { cat: "tipsStreet", q: "", a: 0, noEq: true, hint: "", key: extra.t, ...extra };
}

export function genStreet(d) {
  const r = R();
  if (r < 0.2) {
    const tip = STREET_TIPS[Math.min(d, STREET_TIPS.length - 1)] || pick(STREET_TIPS);
    return Q({
      t: "Street-tip", steps: [{ kind: "choice", name: "ok", label: tip, choices: ["Begrepen, volgende"], a: 0 }],
      answerText: "Begrepen", hint: tip
    });
  }
  if (r < 0.55) {
    const nums = pick(STREETS);
    const bet = parseBet(`${nums[0]}/${nums[2]}`);
    return Q({
      t: `Plaats ${formatBet(bet)}`, q: `Plaats street ${formatBet(bet)}.`,
      steps: [{ kind: "tap", name: "plek", a: toSpotId(bet) }],
      answerText: promptLabel(bet),
      hint: `Street ${formatBet(bet)} = ${nums.join(", ")}. Uitkering 11:1.`
    });
  }
  const chips = ri(1, d === 0 ? 5 : d === 1 ? 12 : 20);
  const pay = chips * 11;
  return Q({
    t: `Street ×${chips}`, q: `${chips} chips op een street. Hoeveel stukken?`,
    steps: [{ kind: "num", name: "pay", a: pay, unit: "stukken" }],
    answerText: String(pay),
    hint: `${chips} × 10 + ${chips} = ${chips * 10} + ${chips} = ${pay}.`
  });
}
