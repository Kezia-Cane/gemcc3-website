export const messages = {
  firstName: "Enter a first name so the team knows how to address you.",
  email: "Enter an email address like alex@example.com.",
  mobile: "Enter a Philippine mobile number starting with 09 or +63 9.",
  date: "Choose a future date for your preferred visit.",
  period: "Choose morning or afternoon.",
  ownerIntent: "Choose whether you want to sell, lease or are still deciding.",
  area: "Tell us which part of the city the property is in.",
  type: "Choose the kind of property.",
} as const;

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Philippine mobile: 09XXXXXXXXX or +639XXXXXXXXX, spaces and dashes allowed. */
export function isPhMobile(value: string) {
  const compact = value.replace(/[\s-]/g, "");
  return /^(09\d{9}|\+639\d{9})$/.test(compact);
}

/** Today's calendar date in Asia/Manila as YYYY-MM-DD. */
export function manilaToday(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function addDays(isoDate: string, days: number) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** A viewing needs a real calendar date after today in Manila. */
export function isFutureDate(value: string, now: Date = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return false;
  return value > manilaToday(now);
}

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-PH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
