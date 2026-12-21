import { describe, expect, it, beforeEach } from "vitest";
import { areas, bySlug, compactFacts, factsFor, formatPeso, priceLabel, properties, relatedTo, types } from "./properties";
import { applyFilters, countLabel, emptyFilters, parseFilters, toParams, withIntent } from "./filters";
import { addDays, isEmail, isFutureDate, isPhMobile, manilaToday } from "./validation";
import { blankInquiry, firstInvalid, summarize, validate } from "./inquiry";
import { demoCounts, demoRecords, resetDemoCounts, track } from "./demoCounts";
import { liftDelayFor, INTRO } from "./intro";

const areaSlugs = areas.map((a) => a.slug);
const typeSlugs = types.map((t) => t.slug);
const parse = (q: string) => parseFilters(new URLSearchParams(q), areaSlugs, typeSlugs);

describe("inventory", () => {
  it("has six fictional samples, none available for real inquiry", () => {
    expect(properties).toHaveLength(6);
    expect(properties.every((p) => p.sample && !p.availableForInquiry)).toBe(true);
  });

  it("formats pesos with the symbol and explicit units", () => {
    expect(formatPeso(9850000)).toBe("₱9,850,000");
    expect(priceLabel(bySlug("carmen")!)).toEqual({ amount: "₱32,000", unit: "per month" });
    expect(priceLabel(bySlug("upper-balulang")!).unit).toBe("total price");
  });

  it("calls zero bedrooms a studio and omits null fields", () => {
    const condo = bySlug("city-condo")!;
    expect(factsFor(condo).find((f) => f.label === "Bedrooms")?.value).toBe("Studio");
    expect(factsFor(condo).some((f) => f.label === "Lot area")).toBe(false);
    const lot = bySlug("indahag")!;
    const labels = factsFor(lot).map((f) => f.label);
    expect(labels).toEqual(["Property type", "Lot area"]);
  });

  it("keeps floor and lot area separate", () => {
    const facts = compactFacts(bySlug("upper-balulang")!);
    expect(facts).toContain("152 m² floor");
    expect(facts).toContain("204 m² lot");
  });

  it("relates by intent first", () => {
    const r = relatedTo(bySlug("carmen")!);
    expect(r).toHaveLength(2);
    expect(r.every((p) => p.intent === "rent")).toBe(true);
  });
});

describe("filters", () => {
  it("parses valid params and drops invalid ones", () => {
    expect(parse("intent=rent&area=carmen&max=35000")).toMatchObject({ intent: "rent", area: "carmen", max: 35000 });
    expect(parse("intent=sell&area=nowhere&max=1")).toEqual(emptyFilters);
  });

  it("ignores a budget or sort without one price basis", () => {
    expect(parse("max=35000&sort=price-asc")).toMatchObject({ max: null, sort: "featured" });
    expect(parse("intent=buy&max=35000").max).toBeNull();
  });

  it("resets budget and sort when switching between total and monthly prices", () => {
    const f = { ...emptyFilters, intent: "buy" as const, max: 5_000_000, sort: "price-asc" as const };
    expect(withIntent(f, "rent")).toMatchObject({ intent: "rent", max: null, sort: "featured" });
  });

  it("round-trips through the URL", () => {
    const f = parse("intent=buy&type=house-and-lot&max=10000000&saved=1&sort=price-desc");
    expect(parse(toParams(f).toString())).toEqual(f);
  });

  it("filters, counts and sorts", () => {
    expect(applyFilters(properties, parse("intent=rent"), [])).toHaveLength(3);
    expect(applyFilters(properties, parse("intent=rent&area=carmen"), []).map((p) => p.slug)).toEqual(["carmen"]);
    expect(applyFilters(properties, parse("intent=buy&max=5000000"), []).map((p) => p.slug).sort()).toEqual([
      "indahag",
      "kauswagan",
    ]);
    const asc = applyFilters(properties, parse("intent=buy&sort=price-asc"), []).map((p) => p.pricePHP);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(applyFilters(properties, parse("saved=1"), ["DEMO-05"]).map((p) => p.id)).toEqual(["DEMO-05"]);
    expect(applyFilters(properties, parse("intent=rent&area=indahag"), [])).toHaveLength(0);
  });

  it("uses singular and plural counts", () => {
    expect(countLabel(1)).toBe("1 sample property");
    expect(countLabel(6)).toBe("6 sample properties");
    expect(countLabel(0)).toBe("0 sample properties");
  });
});

describe("validation", () => {
  it("accepts Philippine mobiles", () => {
    expect(isPhMobile("0917 586 1077")).toBe(true);
    expect(isPhMobile("+63 917 586 1077")).toBe(true);
    expect(isPhMobile("+63-917-586-1077")).toBe(true);
    expect(isPhMobile("0817 586 1077")).toBe(false);
    expect(isPhMobile("12345")).toBe(false);
  });

  it("checks email shape", () => {
    expect(isEmail("alex@example.com")).toBe(true);
    expect(isEmail("alex@example")).toBe(false);
  });

  it("uses the Manila calendar for future dates", () => {
    // 2026-12-21 17:30 UTC is already 22 December in Manila (UTC+8).
    const now = new Date("2026-12-21T17:30:00Z");
    expect(manilaToday(now)).toBe("2026-12-22");
    expect(isFutureDate("2026-12-22", now)).toBe(false);
    expect(isFutureDate("2026-12-23", now)).toBe(true);
    expect(isFutureDate("2026-02-30", now)).toBe(false);
    expect(isFutureDate("not-a-date", now)).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("inquiry", () => {
  const now = new Date("2026-12-21T02:00:00Z");

  it("requires a future date for viewings and focuses it first", () => {
    const v = { ...blankInquiry, goal: "viewing" as const, property: "carmen", date: "2026-12-01", period: "" as const };
    const errors = validate(v, now);
    expect(errors.date).toBe("Choose a future date for your preferred visit.");
    expect(errors.firstName).toBeDefined();
    expect(firstInvalid(errors)).toBe("date");
  });

  it("asks for exactly one contact field", () => {
    const base = { ...blankInquiry, firstName: "Alex" };
    expect(validate({ ...base, contactPref: "email", email: "alex@example.com", mobile: "bad" }, now)).toEqual({});
    expect(validate({ ...base, contactPref: "mobile", mobile: "0917 000 0000", email: "bad" }, now)).toEqual({});
    expect(validate({ ...base, contactPref: "mobile", mobile: "1234" }, now).mobile).toMatch(/starting with 09/);
  });

  it("validates owner details", () => {
    const e = validate({ ...blankInquiry, goal: "owner", firstName: "Alex", email: "alex@example.com" }, now);
    expect(Object.keys(e).sort()).toEqual(["area", "ownerIntent", "ownerType"]);
  });

  it("summarises only what applies", () => {
    const rows = summarize({
      ...blankInquiry,
      goal: "viewing",
      property: "carmen",
      date: "2026-12-28",
      period: "afternoon",
      firstName: "Alex",
      email: "alex@example.com",
      budget: "999",
    });
    const labels = rows.map((r) => r.label);
    expect(labels).toContain("Preferred date");
    expect(labels).not.toContain("Budget");
    expect(rows.find((r) => r.label === "Property")?.value).toContain("DEMO-05");
    expect(rows.find((r) => r.label === "Price")?.value).toBe("₱32,000 per month");
  });
});

describe("demo counts", () => {
  beforeEach(() => resetDemoCounts());
  it("keeps only allowed fields in memory", () => {
    track("property_opened", { intent: "rent", page: "/properties?area=carmen", sampleId: "DEMO-05" });
    track("save_toggled", { sampleId: "alex@example.com" });
    expect(demoCounts()).toEqual({ property_opened: 1, save_toggled: 1 });
    expect(demoRecords()[0]).toEqual({ event: "property_opened", intent: "rent", page: "/properties", sampleId: "DEMO-05" });
    expect(demoRecords()[1]).toEqual({ event: "save_toggled" });
  });
});

describe("intro timing", () => {
  it("lifts at INTRO.liftAt when claimed promptly", () => {
    expect(liftDelayFor(0)).toBe(INTRO.liftAt);
    expect(liftDelayFor(120)).toBe(INTRO.liftAt - 120);
  });
  it("shortens the hold for a late claim and gives up when the watchdog would cut the lift", () => {
    const d = liftDelayFor(1200)!;
    expect(1200 + d + INTRO.lift).toBeLessThan(INTRO.watchdog);
    expect(liftDelayFor(2400)).toBeNull();
  });
});
