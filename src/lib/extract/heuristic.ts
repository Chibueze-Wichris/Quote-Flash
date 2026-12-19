import type { ExtractedField, Location, RfqFields, FieldSource } from "@/lib/contracts/rfq";

/**
 * Deterministic baseline extractor.
 * Runs with zero API keys so the desk works today, and stays in the codebase
 * as the eval baseline the LLM adapters must beat (Karpathy/Ng: eval first).
 */

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function f<T>(value: T | null, confidence: number, source: FieldSource = "email"): ExtractedField<T> {
  return { value, confidence, source };
}

function extractShipper(raw: string): ExtractedField<string> {
  const from = raw.match(/^From:\s*.*?<([^>]+)>/m) || raw.match(/^From:\s*([^\s<]+@[^\s<]+)/m);
  if (from) {
    const email = from[1].trim();
    const domain = email.split("@")[1]?.split(".")[0] ?? "";
    const guess = domain
      .split(/(?=[A-Z])|[-_.]/)
      .filter((w) => w.length > 2)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    return f(guess || email, 0.7);
  }
  const subject = raw.match(/^Subject:\s*(?:need|rate|truck|quote)[^-]*-\s*([A-Za-z .]+?)\s+to\s+([A-Za-z .]+)/mi);
  if (subject) return f(subject[1].trim(), 0.5);
  return f<string>(null, 0);
}

function extractLocations(raw: string): { origin: ExtractedField<Location>; destination: ExtractedField<Location> } {
  const matches: Location[] = [];
  const re = /\b([A-Z][A-Za-z .'-]{2,30}),\s*([A-Z]{2})\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw)) !== null) {
    matches.push({ city: m[1].trim(), state: m[2], zip: null });
  }
  // Attach zips: prefer a zip appearing within 24 chars after each city mention.
  const zips = [...raw.matchAll(/\b(\d{5})\b/g)].map((z) => ({ zip: z[1], index: z.index ?? 0 }));
  matches.forEach((loc) => {
    const cityIdx = raw.indexOf(loc.city);
    if (cityIdx >= 0) {
      const near = zips.find((z) => z.index > cityIdx && z.index - cityIdx < 30);
      if (near) loc.zip = near.zip;
    }
  });
  // "Chicago dock (60609)" style: city immediately followed by a paren zip
  if (matches.length >= 1 && !matches[0].zip) {
    const paren = raw.match(new RegExp(`${matches[0].city}[^\\d]{0,20}(\\d{5})`, "i"));
    if (paren) matches[0].zip = paren[1];
  }

  const origin = matches[0] ? f(matches[0], 0.92) : f<Location>(null, 0);
  const destination = matches[1] ? f(matches[1], 0.92) : f<Location>(null, 0);
  return { origin, destination };
}

function extractEquipment(raw: string): ExtractedField<string> {
  const size = raw.match(/\b(48|53)['\u2032]?\s*(dry\s*van|reefer|flatbed|step\s*deck|van)\b/i);
  if (size) return f(`${size[1]}' ${size[2].replace(/\s+/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`, 0.95);
  const plain = raw.match(/\b(dry\s*van|reefer|flatbed|step\s*deck)\b/i);
  if (plain) {
    const kind = plain[1].replace(/\s+/g, " ").toLowerCase();
    return f(kind === "reefer" ? "53' Reefer" : kind.replace(/\b\w/g, (c) => c.toUpperCase()), 0.85);
  }
  return f<string>(null, 0);
}

function parsePickupDate(raw: string): ExtractedField<string> {
  const rel = raw.match(/\b(pick[\s-]?up|deliver(?:y)?|need(?:s)? (?:it|the load)?(?: by| before)?)\b[^\n]{0,40}?\b(tomorrow|today)\b/i);
  if (rel) {
    const d = new Date();
    if (/tomorrow/i.test(rel[2])) d.setDate(d.getDate() + 1);
    return f(formatDate(d), 0.6);
  }
  const named = raw.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/i
  );
  if (named) {
    const month = MONTHS[named[1].slice(0, 3).toLowerCase()];
    const day = parseInt(named[2], 10);
    const year = new Date().getFullYear();
    const d = new Date(year, month, day);
    if (d < new Date(new Date().setHours(0, 0, 0, 0) - 86400000)) d.setFullYear(year + 1);
    return f(formatDate(d), 0.9);
  }
  const numeric = raw.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (numeric) {
    const year = numeric[3] ? parseInt(numeric[3], 10) : new Date().getFullYear();
    const d = new Date(year, parseInt(numeric[1], 10) - 1, parseInt(numeric[2], 10));
    return f(formatDate(d), 0.85);
  }
  return f<string>(null, 0);
}

function formatDate(d: Date): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

function extractWeight(raw: string): ExtractedField<number> {
  const m = raw.match(/~?\s*([\d,]{3,9})\s*lbs?\b/i);
  if (m) {
    const n = parseInt(m[1].replace(/,/g, ""), 10);
    if (n > 0 && n < 100000) return f(n, raw.includes("~") ? 0.75 : 0.93);
  }
  return f<number>(null, 0);
}

function extractPallets(raw: string): ExtractedField<number> {
  const m = raw.match(/\b(\d{1,3})\s*pallets?\b/i);
  if (m) {
    const n = parseInt(m[1], 10);
    if (n > 0 && n < 200) return f(n, 0.95);
  }
  return f<number>(null, 0);
}

function extractSpecial(raw: string): ExtractedField<string> {
  const sentences = raw.split(/[.\n]/).map((s) => s.trim());
  const hits = sentences.filter((s) =>
    /\b(driver assist|lumper|lift gate|residential|team driver|hazmat|drop trailer|driver assist on unload)\b/i.test(s)
  );
  if (hits.length) return f(hits.join("; ").slice(0, 300), 0.8);
  return f<string>(null, 0);
}

export function extractRfqFields(raw: string): RfqFields {
  const { origin, destination } = extractLocations(raw);
  return {
    shipper_name: extractShipper(raw),
    origin,
    destination,
    equipment: extractEquipment(raw),
    pickup_date: parsePickupDate(raw),
    weight_lbs: extractWeight(raw),
    pallets: extractPallets(raw),
    special_requirements: extractSpecial(raw),
  };
}

/** Best-effort ISO date for the pickup_date column; null when unparseable. */
export function pickupDateToIso(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}
