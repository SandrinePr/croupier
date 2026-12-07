// Corners: tips, volgorde A–D en oefeningen.
import { parseBet, formatBet, promptLabel, toSpotId } from "./notation.js";

const R = Math.random;
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];

const CORNERS = [];
for (let n = 1; n <= 32; n++) {
  if ((n - 1) % 3 === 2) continue;
  CORNERS.push([n, n + 1, n + 3, n + 4]);
}

export const CORNER_TIPS = [
  "Corner = 4 nummers (carré). Uitkering 8:1.",
  "Verkorte notatie: diagonaal eerste/laatste, bijvoorbeeld 2/6 = 2, 3, 5, 6. Let op: 2/6 is géén sixline.",
  "Rekentruc: chips × 8 = drie keer verdubbelen (×2 ×2 ×2).",
  "Betalingsvolgorde binnen corners: A verst cilinder + verst croupier, B verst cilinder + dichtst croupier, C dichtst cilinder + verst croupier, D dichtst cilinder + dichtst croupier."
];

function Q(extra) {
  return { cat: "tipsCorner", q: "", a: 0, noEq: true, hint: "", key: extra.t, ...extra };
}

export function genCorner(d) {
  const r = R();
  if (r < 0.2) {
    const tip = CORNER_TIPS[Math.min(d, CORNER_TIPS.length - 1)] || pick(CORNER_TIPS);
    return Q({
      t: "Corner-tip", steps: [{ kind: "choice", name: "ok", label: tip, choices: ["Begrepen, volgende"], a: 0 }],
      answerText: "Begrepen", hint: tip
    });
  }
  if (r < 0.5) {
    const nums = pick(CORNERS);
    const bet = parseBet(`${nums[0]}/${nums[3]}`);
    return Q({
      t: `Plaats ${formatBet(bet)}`, q: `Plaats corner ${formatBet(bet)}.`,
      steps: [{ kind: "tap", name: "plek", a: toSpotId(bet) }],
      answerText: promptLabel(bet),
      hint: `Corner ${formatBet(bet)} = ${nums.join(", ")}. Uitkering 8:1.`
    });
  }
  if (r < 0.7) {
    // Distinguish 2/6 corner vs sixline trap
    return Q({
      t: "2/6 is…", q: "Is 2/6 een sixline of een corner?",
      steps: [{ kind: "choice", name: "type", choices: ["Sixline", "Corner", "Street", "Split"], a: 1 }],
      answerText: "Corner",
      hint: "2/6 = corner 2-3-5-6. Sixlines zijn alleen 1/6, 4/9, 7/12, …"
    });
  }
  const chips = ri(1, d === 0 ? 5 : d === 1 ? 12 : 20);
  const pay = chips * 8;
  return Q({
    t: `Corner ×${chips}`, q: `${chips} chips op een corner. Hoeveel stukken?`,
    steps: [{ kind: "num", name: "pay", a: pay, unit: "stukken" }],
    answerText: String(pay),
    hint: `Drie keer verdubbelen: ${chips} → ${chips * 2} → ${chips * 4} → ${pay}.`
  });
}
