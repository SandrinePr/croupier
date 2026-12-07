// Centrale leerstof: kansbenamingen, kleuren/kolommen, procedures en antwoordcriteria.

export const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const BLACK = new Set([2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35]);
export const GREEN = new Set(["0", "00"]);

export const COLUMNS = {
  34: [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
  35: [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
  36: [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36]
};
export const COLUMN_KEYS = [34, 35, 36];
export const columnOf = n => {
  if (n === 0 || n === "0" || n === "00") return null;
  const x = +n;
  if (COLUMNS[34].includes(x)) return 34;
  if (COLUMNS[35].includes(x)) return 35;
  if (COLUMNS[36].includes(x)) return 36;
  return null;
};
export const columnLabel = k => `Kolom ${k}`;

export const DOZENS = {
  1: { label: "Eerste dozijn", nums: range(1, 12) },
  2: { label: "Tweede dozijn", nums: range(13, 24) },
  3: { label: "Derde dozijn", nums: range(25, 36) }
};
function range(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }

export const colorOf = n => {
  if (n === "0" || n === "00" || n === 0) return "groen";
  return RED.has(+n) ? "rood" : "zwart";
};
export const colorLabel = c => ({ rood: "Rood", zwart: "Zwart", groen: "Groen" }[c] || c);

/* ---------- kansbenamingen ---------- */
// inside: netto odds (35:1). outside: totale teruggave inclusief inzet (×2 / ×3).
export const INSIDE_BETS = [
  { id: "straight", name: "Straight up", count: 1, odds: 35, aliases: ["straight up", "plein", "straight"] },
  { id: "split", name: "Split", count: 2, odds: 17, aliases: ["split", "cheval"] },
  { id: "street", name: "Street", count: 3, odds: 11, aliases: ["street", "transversale pleine"] },
  { id: "corner", name: "Corner", count: 4, odds: 8, aliases: ["corner", "carré", "carre"] },
  { id: "topline", name: "Topline", count: 5, odds: 6, aliases: ["topline", "top line", "five", "five line"] },
  { id: "sixline", name: "Sixline", count: 6, odds: 5, aliases: ["sixline", "six line", "transversale simple"] }
];

export const OUTSIDE_BETS = [
  { id: "manque", name: "Manque", nums: "1–18", total: 2, aliases: ["manque", "lage nummers", "lagenummers", "1-18", "1–18", "low"] },
  { id: "passe", name: "Passe", nums: "19–36", total: 2, aliases: ["passe", "hoge nummers", "hogenummers", "19-36", "19–36", "high"] },
  { id: "dozen1", name: "Eerste dozijn", nums: "1–12", total: 3, aliases: ["eerste dozijn", "1e dozijn", "1st 12", "1-12"] },
  { id: "dozen2", name: "Tweede dozijn", nums: "13–24", total: 3, aliases: ["tweede dozijn", "2e dozijn", "2nd 12", "13-24"] },
  { id: "dozen3", name: "Derde dozijn", nums: "25–36", total: 3, aliases: ["derde dozijn", "3e dozijn", "3rd 12", "25-36"] },
  { id: "rood", name: "Rood", nums: "Alle rode getallen", total: 2, aliases: ["rood", "red", "rouge"] },
  { id: "zwart", name: "Zwart", nums: "Alle zwarte getallen", total: 2, aliases: ["zwart", "black", "noir"] },
  { id: "odd", name: "Odd", nums: "Alle oneven getallen", total: 2, aliases: ["odd", "oneven", "impair"] },
  { id: "even", name: "Even", nums: "Alle even getallen, behalve 0 en 00", total: 2, aliases: ["even", "pair"] },
  { id: "col34", name: "Eerste kolom", nums: "12 getallen (kolom 34)", total: 3, aliases: ["eerste kolom", "1e kolom", "kolom 34"] },
  { id: "col35", name: "Tweede kolom", nums: "12 getallen (kolom 35)", total: 3, aliases: ["tweede kolom", "2e kolom", "kolom 35"] },
  { id: "col36", name: "Derde kolom", nums: "12 getallen (kolom 36)", total: 3, aliases: ["derde kolom", "3e kolom", "kolom 36"] }
];

export function formatInsidePayout(bet, style = "odds") {
  if (style === "totalReturn") return `×${bet.odds + 1}`;
  return `${bet.odds}:1`;
}
export function formatOutsidePayout(bet) {
  return `×${bet.total}`;
}

/* ---------- Rien ne va ---------- */
export const RIEN_SITUATIONS = [
  "Als tijdens het draaien van de kogel een voorwerp in de cilinder valt.",
  "Als de kogel zo geworpen is dat deze het vereiste aantal van zeven draairondes niet haalt.",
  "Als de kogel uit de cilinder geraakt.",
  "Als de draairichting van de kogel en de cilinder dezelfde kant op is.",
  "Als tijdens het kogel geven de cilinder stil komt te staan.",
  "Als tijdens het draaien van de kogel de snelheid van de cilinder wordt beïnvloed.",
  "Als de THZ, chef of pitboss het zegt."
];

export const RIEN_ACTIONS = [
  { text: 'Roep "Niets speelt."', keys: ["niets speelt", "rien ne va"] },
  { text: "De kogel zo snel mogelijk uit de cilinder pakken en in het voorgaande nummer terugleggen.", keys: ["kogel", "voorgaande", "terugleggen", "cilinder"] },
  { text: "De eventuele oorzaak verhelpen.", keys: ["oorzaak", "verhelpen"] },
  { text: "De cilinder weer in de oorspronkelijke draairichting draaien.", keys: ["cilinder", "draairichting", "oorspronkelijke"] },
  { text: 'Na één draaironde de kogel opnieuw geven en "Alles speelt." zeggen.', keys: ["alles speelt", "draaironde", "opnieuw"] }
];

export const RIEN_STEPS_AFTER_CALL = [
  "De kogel zo snel mogelijk uit de cilinder pakken en in het voorgaande nummer terugleggen.",
  "De eventuele oorzaak verhelpen.",
  "De cilinder weer in de oorspronkelijke draairichting draaien.",
  "Na één draaironde wordt de kogel opnieuw gegeven. Dan zeg je: Alles speelt."
];

/* ---------- Handen wassen ---------- */
export const HAND_WASH = [
  "Na het wegstoppen van cashgeld in de cashbox.",
  "Na het overhandigen van chips aan een gast bij wissel en betaling.",
  "Na het ordenen van de tray/cashblok.",
  "Na het tableau maken.",
  "Voor het openen van gewonnen kansen.",
  "Voor het sluiten van het winnende nummer.",
  "Voor het verlaten van de speeltafel.",
  "Voor het aannemen van cashgeld/chips van een gast.",
  "Voor en na het oprapen van een gevallen chip op de grond, na akkoord van de toezichthouder.",
  "Voor je iets uit je zak haalt.",
  "Voor het afhandelen van de burenprint.",
  "Voor het plaatsen van de dolly."
];

/* ---------- Procedures / meldingen ---------- */
export const PHRASES = {
  stukje: { exact: "Stukje gevallen.", aliases: ["stukje gevallen"] },
  gefabriceerd: { exact: "Gefabriceerd en gecorrigeerd.", aliases: ["gefabriceerd en gecorrigeerd"] },
  verschoven: {
    exact: "… verschoven en teruggeplaatst",
    required: ["waarde", "kleur", "positie", "verschoven", "teruggeplaatst"],
    template: "{waarde} {kleur} {positie} verschoven en teruggeplaatst"
  }
};

export const CHAPTERS = [
  { id: "h1", name: "Hoofdstuk 1 – Basiskennis", topics: ["kansbenamingen", "opening", "kleuren", "kolommen"] },
  { id: "h2", name: "Hoofdstuk 2 – Praktijk", topics: ["plaatsen", "buitenorde", "volgorde"] },
  { id: "h3", name: "Hoofdstuk 3 – Rien ne va & tips", topics: ["rien", "tipsSix", "tipsStreet", "tipsCorner", "pictures"] },
  { id: "h5", name: "Hoofdstuk 5 – Procedures", topics: ["stukje", "handen"] },
  { id: "h6", name: "Hoofdstuk 6 – Fouten", topics: ["fabriceren", "verschoven"] }
];

export const HOME_MODULES = [
  { id: "theorie", name: "Theorie", desc: "Alle theorie door elkaar of per hoofdstuk", sym: "☰", color: "#2f6fb0", screen: "theory" },
  { id: "kansbenamingen", name: "Kansbenamingen", desc: "Namen, aantallen en uitkeringen", sym: "◎", color: "#b7791f", cat: "kansbenamingen" },
  { id: "kleuren", name: "Kleuren en kolommen", desc: "Rood/zwart/groen en kolom 34/35/36", sym: "●", color: "#c62828", cat: "kleuren" },
  { id: "plaatsen", name: "Chips plaatsen", desc: "Plaats chips op het tableau", sym: "⌖", color: "#2f6fb0", cat: "plaatsen" },
  { id: "buitenorde", name: "Betalingsvolgorde buiten", desc: "Kolommen, dozijnen en enkelvoudige kansen", sym: "⇄", color: "#0b7285", cat: "buitenorde" },
  { id: "volgorde", name: "Betalingsvolgorde nummers", desc: "Sixlines tot straight up", sym: "123", color: "#7048e8", cat: "volgorde" },
  { id: "tipsSix", name: "Sixlines", desc: "Tips, tricks en oefeningen", sym: "6", color: "#2b8a3e", cat: "tipsSix" },
  { id: "tipsStreet", name: "Streets", desc: "Tips, tricks en oefeningen", sym: "3", color: "#5c7cfa", cat: "tipsStreet" },
  { id: "tipsCorner", name: "Corners", desc: "Tips, tricks en oefeningen", sym: "4", color: "#e67700", cat: "tipsCorner" },
  { id: "pictures", name: "Picture bets", desc: "De 14 picture bets", sym: "◉", color: "#c2255c", cat: "pictures" },
  { id: "tafels", name: "Tafeltjes", desc: "Tafels van 5, 6, 8, 11, 17 en 35", sym: "×", color: "#1b7a4b", cat: "tafels" },
  { id: "groot", name: "Grote uitbetalingen", desc: "Simulator voor grote stacks", sym: "Σ", color: "#e8590c", cat: "groot" },
  { id: "proeftoets", name: "Proeftoets", desc: "Theorie en praktijk gecombineerd", sym: "✓", color: "#c9a227", screen: "exam" },
  { id: "me", name: "Mijn voortgang", desc: "Scores, fouten en zwakke punten", sym: "◔", color: "#495057", screen: "me" }
];
