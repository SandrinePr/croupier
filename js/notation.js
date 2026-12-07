// Opleidingsnotatie voor inzetten. Sixlines via whitelist — 2/6 is een corner, 1/6 een sixline.

export const SIXLINES = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 7, 8, 9],
  [7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18],
  [16, 17, 18, 19, 20, 21],
  [19, 20, 21, 22, 23, 24],
  [22, 23, 24, 25, 26, 27],
  [25, 26, 27, 28, 29, 30],
  [28, 29, 30, 31, 32, 33],
  [31, 32, 33, 34, 35, 36]
];

export const SIXLINE_LABELS = SIXLINES.map(s => `${s[0]}/${s[5]}`);
const sixKey = nums => nums.slice().sort((a, b) => a - b).join(",");
const SIX_BY_KEY = Object.fromEntries(SIXLINES.map(s => [sixKey(s), s]));
const SIX_BY_LABEL = Object.fromEntries(SIXLINE_LABELS.map((l, i) => [l, SIXLINES[i]]));

const sep = /[\/\-–—\s,]+/;

function parseNums(raw) {
  const s = String(raw).trim().toLowerCase().replace(/\s+/g, "");
  if (!s) return null;
  if (/^(topline|top|0\/00\/1\/2\/3|0-00-1-2-3|0–00–1–2–3)$/.test(s)) {
    return { type: "topline", nums: ["0", "00", 1, 2, 3], label: "0/00/1/2/3" };
  }
  if (s === "0" || s === "00") return { type: "straight", nums: [s], label: s };
  const parts = s.split(sep).filter(Boolean);
  if (!parts.length) return null;
  const nums = parts.map(p => (p === "0" || p === "00" ? p : +p));
  if (nums.some(n => n !== "0" && n !== "00" && (Number.isNaN(n) || n < 1 || n > 36))) return null;

  if (nums.length === 1) return { type: "straight", nums, label: String(nums[0]) };

  // Exact sixline label first (1/6, 4/9, …)
  const slash = parts.join("/");
  if (SIX_BY_LABEL[slash]) {
    const n = SIX_BY_LABEL[slash];
    return { type: "sixline", nums: n.slice(), label: `${n[0]}/${n[5]}` };
  }

  const intNums = nums.filter(n => typeof n === "number");
  if (intNums.length === nums.length) {
    const key = sixKey(intNums);
    if (SIX_BY_KEY[key] && intNums.length === 6) {
      const n = SIX_BY_KEY[key];
      return { type: "sixline", nums: n.slice(), label: `${n[0]}/${n[5]}` };
    }
  }

  if (nums.length === 2 && typeof nums[0] === "number" && typeof nums[1] === "number") {
    const [a, b] = nums[0] < nums[1] ? nums : [nums[1], nums[0]];
    // Street: first/last of a street row, e.g. 1/3
    if (b === a + 2 && (a - 1) % 3 === 0) {
      return { type: "street", nums: [a, a + 1, a + 2], label: `${a}/${a + 2}` };
    }
    // Corner diagonal: a/(a+4) where a is bottom-left of a 2×2, e.g. 2/6
    if (b === a + 4 && (a - 1) % 3 !== 2) {
      return { type: "corner", nums: [a, a + 1, a + 3, a + 4], label: `${a}/${a + 4}` };
    }
    // Adjacent split
    if (b === a + 1 && Math.floor((a - 1) / 3) === Math.floor((b - 1) / 3)) {
      return { type: "split", nums: [a, b], label: `${a}/${b}` };
    }
    if (b === a + 3) return { type: "split", nums: [a, b], label: `${a}/${b}` };
  }

  if (nums.length === 3 && nums.every(n => typeof n === "number")) {
    const sorted = nums.slice().sort((a, b) => a - b);
    if (sorted[1] === sorted[0] + 1 && sorted[2] === sorted[0] + 2 && (sorted[0] - 1) % 3 === 0) {
      return { type: "street", nums: sorted, label: `${sorted[0]}/${sorted[2]}` };
    }
  }

  if (nums.length === 4 && nums.every(n => typeof n === "number")) {
    const sorted = nums.slice().sort((a, b) => a - b);
    const a = sorted[0];
    if (sorted[1] === a + 1 && sorted[2] === a + 3 && sorted[3] === a + 4 && (a - 1) % 3 !== 2) {
      return { type: "corner", nums: [a, a + 1, a + 3, a + 4], label: `${a}/${a + 4}` };
    }
  }

  if (nums.length === 5) {
    const set = new Set(nums.map(String));
    if (["0", "00", "1", "2", "3"].every(x => set.has(x))) {
      return { type: "topline", nums: ["0", "00", 1, 2, 3], label: "0/00/1/2/3" };
    }
  }

  // Zero splits
  if (nums.length === 2) {
    const s = nums.map(String).sort().join("/");
    const zeroSplits = {
      "0/00": ["0", "00"], "0/1": ["0", 1], "0/2": ["0", 2], "00/2": ["00", 2], "00/3": ["00", 3]
    };
    if (zeroSplits[s] || zeroSplits[nums.map(String).join("/")]) {
      const n = zeroSplits[s] || zeroSplits[nums.map(String).join("/")];
      return { type: "split", nums: n, label: n.join("/") };
    }
  }

  return null;
}

export function parseBet(raw) {
  return parseNums(raw);
}

export function formatBet(bet) {
  if (!bet) return "";
  if (bet.label) return bet.label;
  if (bet.type === "topline") return "0/00/1/2/3";
  if (bet.type === "sixline") return `${bet.nums[0]}/${bet.nums[5]}`;
  if (bet.type === "street") return `${bet.nums[0]}/${bet.nums[2]}`;
  if (bet.type === "corner") return `${bet.nums[0]}/${bet.nums[3]}`;
  if (bet.type === "split") return bet.nums.join("/");
  return String(bet.nums[0]);
}

export function typeName(type) {
  return ({ straight: "Straight up", split: "Split", street: "Street", corner: "Corner", sixline: "Sixline", topline: "Topline" })[type] || type;
}

/** Spot-id used by blank.js (en-dash labels). */
export function toSpotId(bet) {
  if (!bet) return null;
  const map = { straight: "straight", split: "split", street: "street", corner: "corner", sixline: "six", topline: "top" };
  const type = map[bet.type];
  if (!type) return null;
  if (bet.type === "topline") return "top:0–00–1–2–3";
  if (bet.type === "straight") return `straight:${bet.nums[0]}`;
  if (bet.type === "sixline") return `six:${bet.nums[0]}–${bet.nums[5]}`;
  if (bet.type === "street") return `street:${bet.nums[0]}–${bet.nums[2]}`;
  if (bet.type === "corner") return `corner:${bet.nums[0]}–${bet.nums[3]}`;
  if (bet.type === "split") {
    const a = bet.nums[0], b = bet.nums[1];
    return `split:${a}–${b}`;
  }
  return null;
}

export function fromSpot(type, label) {
  const dash = String(label).replace(/[–—]/g, "-");
  if (type === "top" || type === "five") return parseBet("topline");
  if (type === "six") {
    const [a, b] = dash.split("-").map(Number);
    return parseBet(`${a}/${b}`);
  }
  if (type === "street") {
    const [a, b] = dash.split("-").map(Number);
    return parseBet(`${a}/${b}`);
  }
  if (type === "corner") {
    const parts = dash.split("-").map(Number);
    return parseBet(`${parts[0]}/${parts[parts.length - 1]}`);
  }
  if (type === "split") return parseBet(dash.replace("-", "/"));
  if (type === "straight") return parseBet(label);
  return null;
}

export function promptLabel(bet) {
  return `${typeName(bet.type)} ${formatBet(bet)}`;
}

/** Self-check: 2/6 corner, 1/6 sixline. */
export function _assertNotation() {
  const a = parseBet("2/6"), b = parseBet("1/6"), c = parseBet("1/3"), d = parseBet("4/9");
  if (!a || a.type !== "corner") throw new Error("2/6 must be corner");
  if (!b || b.type !== "sixline") throw new Error("1/6 must be sixline");
  if (!c || c.type !== "street") throw new Error("1/3 must be street");
  if (!d || d.type !== "sixline") throw new Error("4/9 must be sixline");
  return true;
}
