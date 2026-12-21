import { areaSlug, type Intent, type Property } from "./properties";

export type IntentFilter = Intent | "all";
export type Sort = "featured" | "price-asc" | "price-desc";

export interface Filters {
  intent: IntentFilter;
  area: string | null;
  type: string | null;
  max: number | null;
  saved: boolean;
  sort: Sort;
}

export const emptyFilters: Filters = {
  intent: "all",
  area: null,
  type: null,
  max: null,
  saved: false,
  sort: "featured",
};

/** Budget ceilings by price basis. Sale prices are totals; rents are monthly. */
export const budgetSteps: Record<Intent, number[]> = {
  buy: [2_500_000, 5_000_000, 10_000_000],
  rent: [20_000, 25_000, 35_000],
};

export function parseFilters(params: URLSearchParams, validAreas: string[], validTypes: string[]): Filters {
  const intentParam = params.get("intent");
  const intent: IntentFilter = intentParam === "buy" || intentParam === "rent" ? intentParam : "all";
  const area = params.get("area");
  const type = params.get("type");
  const maxRaw = Number(params.get("max"));
  // A ceiling is only meaningful within one price basis, so it needs an intent.
  const max = intent !== "all" && budgetSteps[intent].includes(maxRaw) ? maxRaw : null;
  const sortParam = params.get("sort");
  const sort: Sort =
    intent !== "all" && (sortParam === "price-asc" || sortParam === "price-desc") ? sortParam : "featured";
  return {
    intent,
    area: area && validAreas.includes(area) ? area : null,
    type: type && validTypes.includes(type) ? type : null,
    max,
    saved: params.get("saved") === "1",
    sort,
  };
}

export function toParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.intent !== "all") p.set("intent", f.intent);
  if (f.area) p.set("area", f.area);
  if (f.type) p.set("type", f.type);
  if (f.max !== null && f.intent !== "all") p.set("max", String(f.max));
  if (f.saved) p.set("saved", "1");
  if (f.sort !== "featured" && f.intent !== "all") p.set("sort", f.sort);
  return p;
}

/** Switching between total and monthly prices clears the budget and the sort. */
export function withIntent(f: Filters, intent: IntentFilter): Filters {
  if (intent === f.intent) return f;
  return { ...f, intent, max: null, sort: "featured" };
}

export function applyFilters(list: Property[], f: Filters, savedIds: string[]): Property[] {
  const out = list.filter(
    (p) =>
      (f.intent === "all" || p.intent === f.intent) &&
      (!f.area || areaSlug(p.area) === f.area) &&
      (!f.type || areaSlug(p.type) === f.type) &&
      (f.max === null || p.pricePHP <= f.max) &&
      (!f.saved || savedIds.includes(p.id)),
  );
  if (f.sort === "price-asc") out.sort((a, b) => a.pricePHP - b.pricePHP);
  if (f.sort === "price-desc") out.sort((a, b) => b.pricePHP - a.pricePHP);
  return out;
}

export function activeCount(f: Filters) {
  return [f.area, f.type, f.max, f.saved ? true : null].filter((v) => v !== null).length;
}

export function countLabel(n: number) {
  return `${n} sample propert${n === 1 ? "y" : "ies"}`;
}
