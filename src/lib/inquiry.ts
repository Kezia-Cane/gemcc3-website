import { areaName, bySlug, formatPeso } from "./properties";
import { formatDate, isEmail, isFutureDate, isPhMobile, messages } from "./validation";

export type Goal = "question" | "viewing" | "buy" | "rent" | "owner";
export type OwnerIntent = "" | "sell" | "lease" | "undecided";

export interface InquiryValues {
  goal: Goal;
  property: string;
  area: string;
  budget: string;
  timeline: string;
  question: string;
  date: string;
  period: "" | "morning" | "afternoon";
  ownerIntent: OwnerIntent;
  ownerType: string;
  description: string;
  firstName: string;
  contactPref: "email" | "mobile";
  email: string;
  mobile: string;
}

export const blankInquiry: InquiryValues = {
  goal: "buy",
  property: "",
  area: "",
  budget: "",
  timeline: "",
  question: "",
  date: "",
  period: "",
  ownerIntent: "",
  ownerType: "",
  description: "",
  firstName: "",
  contactPref: "email",
  email: "",
  mobile: "",
};

export const timelines = [
  { value: "soon", label: "Within a month" },
  { value: "1-3", label: "In one to three months" },
  { value: "3-6", label: "In three to six months" },
  { value: "exploring", label: "Just exploring for now" },
];

export const ownerTypes = ["House and lot", "Townhouse", "Condominium", "Residential lot", "Commercial space", "Something else"];

export const OUTSIDE_AREA = "elsewhere";

export type Field = keyof InquiryValues;
export type Errors = Partial<Record<Field, string>>;

/** Order in which invalid fields receive focus. */
export const fieldOrder: Field[] = [
  "ownerIntent",
  "area",
  "ownerType",
  "budget",
  "date",
  "period",
  "firstName",
  "email",
  "mobile",
];

export function validate(v: InquiryValues, now: Date = new Date()): Errors {
  const e: Errors = {};
  if (v.goal === "viewing") {
    if (!isFutureDate(v.date, now)) e.date = messages.date;
    if (!v.period) e.period = messages.period;
  }
  if (v.goal === "owner") {
    if (!v.ownerIntent) e.ownerIntent = messages.ownerIntent;
    if (!v.area) e.area = messages.area;
    if (!v.ownerType) e.ownerType = messages.type;
  }
  if ((v.goal === "buy" || v.goal === "rent") && v.budget && !/^\d{3,10}$/.test(v.budget.replace(/[,\s₱]/g, ""))) {
    e.budget = "Enter a budget in pesos using numbers only, like 25000.";
  }
  if (!v.firstName.trim()) e.firstName = messages.firstName;
  if (v.contactPref === "email" && !isEmail(v.email)) e.email = messages.email;
  if (v.contactPref === "mobile" && !isPhMobile(v.mobile)) e.mobile = messages.mobile;
  return e;
}

export function firstInvalid(errors: Errors): Field | undefined {
  return fieldOrder.find((f) => errors[f]);
}

const goalLabels: Record<Goal, string> = {
  question: "Ask about a property",
  viewing: "Request a viewing",
  buy: "Help me buy",
  rent: "Help me rent",
  owner: "Sell or lease my property",
};

const ownerIntentLabels: Record<Exclude<OwnerIntent, "">, string> = {
  sell: "I want to sell",
  lease: "I want to lease it out",
  undecided: "I’m still deciding",
};

export interface SummaryRow {
  label: string;
  value: string;
}

/** The editable review summary. Only fields that apply to the chosen goal appear. */
export function summarize(v: InquiryValues): SummaryRow[] {
  const rows: SummaryRow[] = [{ label: "Goal", value: goalLabels[v.goal] }];
  const p = bySlug(v.property);
  if (p && (v.goal === "question" || v.goal === "viewing")) {
    rows.push({ label: "Property", value: `${p.title}, ${p.area} (${p.id}, sample)` });
    rows.push({
      label: "Price",
      value: `${formatPeso(p.pricePHP)} ${p.basis === "monthly" ? "per month" : "total price"}`,
    });
  }
  if (v.goal === "viewing") {
    rows.push({ label: "Preferred date", value: v.date ? formatDate(v.date) : "Not set" });
    rows.push({ label: "Time of day", value: v.period === "morning" ? "Morning" : "Afternoon" });
  }
  if (v.goal === "owner") {
    if (v.ownerIntent) rows.push({ label: "Plan", value: ownerIntentLabels[v.ownerIntent] });
    rows.push({ label: "Property type", value: v.ownerType });
  }
  if (v.goal === "buy" || v.goal === "rent" || v.goal === "owner") {
    const area = v.area === OUTSIDE_AREA ? "Elsewhere in Cagayan de Oro" : areaName(v.area);
    rows.push({ label: "Area", value: area ?? "Any area" });
  }
  if ((v.goal === "buy" || v.goal === "rent") && v.budget) {
    const n = Number(v.budget.replace(/[,\s₱]/g, ""));
    rows.push({ label: v.goal === "rent" ? "Monthly budget" : "Budget", value: `${formatPeso(n)}${v.goal === "rent" ? " per month" : " total"}` });
  }
  if (v.timeline && v.goal !== "viewing") {
    rows.push({ label: "Timeline", value: timelines.find((t) => t.value === v.timeline)?.label ?? v.timeline });
  }
  if (v.goal === "question" && v.question.trim()) rows.push({ label: "Your question", value: v.question.trim() });
  if (v.goal === "owner" && v.description.trim()) rows.push({ label: "Description", value: v.description.trim() });
  rows.push({ label: "First name", value: v.firstName.trim() });
  rows.push(
    v.contactPref === "email"
      ? { label: "Reply by email", value: v.email.trim() }
      : { label: "Reply by text or call", value: v.mobile.trim() },
  );
  return rows;
}
