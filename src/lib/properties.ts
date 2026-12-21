import raw from "../data/properties.json";

export type Intent = "buy" | "rent";
export type Basis = "total" | "monthly";

export interface Property {
  id: string;
  slug: string;
  title: string;
  city: string;
  area: string;
  type: string;
  intent: Intent;
  pricePHP: number;
  basis: Basis;
  floorM2: number | null;
  lotM2: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: number | null;
  description: string;
  viewingQuestion: string;
  alt: string;
  images: string[];
  sample: boolean;
  availableForInquiry: boolean;
}

export const properties: Property[] = raw as Property[];

/** Map the inventory's relative studio paths to the copies served from /images. */
function served(path: string) {
  return `/images/${path.split("/").pop()}`;
}

export interface PhotoSource {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

/** Every sample photo is 3:2 and published at 720, 1100 and 1536 px wide. */
export function photoFor(p: Pick<Property, "images" | "slug">): PhotoSource {
  const small = served(p.images[0]);
  const large = served(p.images[p.images.length - 1]);
  const mid = `/images/${p.slug}-1100.jpg`;
  return {
    src: small,
    srcSet: `${small} 720w, ${mid} 1100w, ${large} 1536w`,
    width: 1536,
    height: 1024,
  };
}

export function bySlug(slug: string | undefined) {
  return properties.find((p) => p.slug === slug);
}

export function byId(id: string) {
  return properties.find((p) => p.id === id);
}

export function areaSlug(area: string) {
  return area
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const areas = Array.from(new Set(properties.map((p) => p.area)))
  .map((name) => ({ name, slug: areaSlug(name) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const types = Array.from(new Set(properties.map((p) => p.type)))
  .map((name) => ({ name, slug: areaSlug(name) }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function areaName(slug: string | null | undefined) {
  return areas.find((a) => a.slug === slug)?.name ?? null;
}

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export function formatPeso(value: number) {
  return peso.format(value);
}

export function priceLabel(p: Pick<Property, "pricePHP" | "basis">) {
  return {
    amount: formatPeso(p.pricePHP),
    unit: p.basis === "monthly" ? "per month" : "total price",
  };
}

export function intentLabel(intent: Intent) {
  return intent === "buy" ? "For sale" : "For rent";
}

export function bedroomLabel(n: number) {
  if (n === 0) return "Studio";
  return `${n} bedroom${n === 1 ? "" : "s"}`;
}

export interface Fact {
  label: string;
  value: string;
}

/** Supported facts only: null fields are left out, floor and lot stay separate. */
export function factsFor(p: Property): Fact[] {
  const facts: Fact[] = [{ label: "Property type", value: p.type }];
  if (p.bedrooms !== null) facts.push({ label: "Bedrooms", value: bedroomLabel(p.bedrooms) });
  if (p.bathrooms !== null)
    facts.push({ label: "Bathrooms", value: `${p.bathrooms} bathroom${p.bathrooms === 1 ? "" : "s"}` });
  if (p.floorM2 !== null) facts.push({ label: "Floor area", value: `${p.floorM2} m²` });
  if (p.lotM2 !== null) facts.push({ label: "Lot area", value: `${p.lotM2} m²` });
  if (p.parking !== null)
    facts.push({
      label: "Parking",
      value: p.parking === 0 ? "None included" : `${p.parking} space${p.parking === 1 ? "" : "s"}`,
    });
  return facts;
}

/** Short, card-sized version of the same facts. */
export function compactFacts(p: Property): string[] {
  const out: string[] = [];
  if (p.bedrooms !== null) out.push(bedroomLabel(p.bedrooms));
  if (p.bathrooms !== null) out.push(`${p.bathrooms} bath`);
  if (p.floorM2 !== null) out.push(`${p.floorM2} m² floor`);
  if (p.lotM2 !== null) out.push(`${p.lotM2} m² lot`);
  return out;
}

export function relatedTo(p: Property, count = 2) {
  const same = properties.filter((o) => o.id !== p.id && o.intent === p.intent);
  const rest = properties.filter((o) => o.id !== p.id && o.intent !== p.intent);
  return [...same, ...rest].slice(0, count);
}
