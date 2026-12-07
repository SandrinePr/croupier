// Betalingsvolgorde buitenweddenschappen (opleiding).
// Vaste volgorde; alleen winnende kansen blijven over.
import { RED, BLACK, COLUMNS, columnOf, columnLabel, DOZENS, colorOf } from "./curriculum.js";

/**
 * Vaste betalingsvolgorde:
 * 1 kolommen, 2 passe/hoge nummers, 3 oneven, 4 derde dozijn, 5 zwart,
 * 6 rood, 7 tweede dozijn, 8 even, 9 manque/lage nummers, 10 eerste dozijn
 */
export const OUTSIDE_SEQUENCE = [
  { id: "column", kind: "column" },
  { id: "passe", kind: "lowhigh", key: "passe", label: "Passe", match: n => +n >= 19 && +n <= 36 },
  { id: "odd", kind: "evenodd", key: "odd", label: "Oneven", match: n => +n >= 1 && +n <= 36 && +n % 2 === 1 },
  { id: "dozen3", kind: "dozen", key: 3, label: "Derde dozijn", match: n => +n >= 25 && +n <= 36 },
  { id: "zwart", kind: "color", key: "zwart", label: "Zwart", match: n => BLACK.has(+n) },
  { id: "rood", kind: "color", key: "rood", label: "Rood", match: n => RED.has(+n) },
  { id: "dozen2", kind: "dozen", key: 2, label: "Tweede dozijn", match: n => +n >= 13 && +n <= 24 },
  { id: "even", kind: "evenodd", key: "even", label: "Even", match: n => +n >= 1 && +n <= 36 && +n % 2 === 0 },
  { id: "manque", kind: "lowhigh", key: "manque", label: "Manque", match: n => +n >= 1 && +n <= 18 },
  { id: "dozen1", kind: "dozen", key: 1, label: "Eerste dozijn", match: n => +n >= 1 && +n <= 12 }
];

export function winningOutside(n) {
  if (n === "0" || n === "00" || n === 0) return [];
  const num = +n;
  const out = [];
  const col = columnOf(num);
  if (col != null) {
    out.push({
      id: `col${col}`,
      kind: "column",
      label: columnLabel(col),
      short: `Kolom ${col}`,
      tapId: `column:${col}`
    });
  }
  for (const step of OUTSIDE_SEQUENCE) {
    if (step.kind === "column") continue;
    if (step.match(num)) {
      out.push({
        id: step.id,
        kind: step.kind,
        label: step.label,
        short: step.label,
        tapId: `${step.kind}:${step.key}`
      });
    }
  }
  return out;
}

/** Payment order for a winning number (outside bets only). */
export function outsidePaymentOrder(n) {
  return winningOutside(n);
}

export function describeNumber(n) {
  if (n === "0" || n === "00") return { n, color: "groen", column: null, dozen: null };
  const num = +n;
  let dozen = null;
  if (num >= 1 && num <= 12) dozen = 1;
  else if (num <= 24) dozen = 2;
  else dozen = 3;
  return {
    n: num,
    color: colorOf(num),
    column: columnOf(num),
    dozen,
    dozenLabel: DOZENS[dozen].label,
    oddEven: num % 2 ? "oneven" : "even",
    lowHigh: num <= 18 ? "manque" : "passe"
  };
}

/** Assert example: 19 → Kolom 34, Passe, Oneven, Rood, Tweede dozijn */
export function _assertOutside19() {
  const order = outsidePaymentOrder(19).map(x => x.short || x.label);
  const expect = ["Kolom 34", "Passe", "Oneven", "Rood", "Tweede dozijn"];
  if (order.length !== expect.length || order.some((x, i) => x !== expect[i])) {
    throw new Error("outside 19 expected " + expect.join(" → ") + " got " + order.join(" → "));
  }
  return true;
}
