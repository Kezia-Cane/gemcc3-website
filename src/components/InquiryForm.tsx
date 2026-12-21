import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { areas, bySlug, photoFor, priceLabel, properties } from "../lib/properties";
import {
  blankInquiry,
  firstInvalid,
  OUTSIDE_AREA,
  ownerTypes,
  summarize,
  timelines,
  validate,
  type Errors,
  type Field,
  type Goal,
  type InquiryValues,
} from "../lib/inquiry";
import { addDays, manilaToday } from "../lib/validation";
import { track } from "../lib/demoCounts";
import { Photo } from "./Photo";
import { SampleTag } from "./Brand";

type Step = "form" | "review" | "done";

interface InquiryFormProps {
  initial: Partial<InquiryValues>;
  /** Owner page: the goal is fixed and the owner choices lead. */
  ownerOnly?: boolean;
  reviewLabel?: string;
}

/**
 * Local-only inquiry preview. Values live in component state only:
 * nothing is stored, logged, posted or sent.
 */
export function InquiryForm({ initial, ownerOnly = false, reviewLabel = "Review inquiry" }: InquiryFormProps) {
  const [values, setValues] = useState<InquiryValues>({ ...blankInquiry, ...initial });
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<Step>("form");
  const [minDate, setMinDate] = useState<string | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const location = useLocation();
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;

  useEffect(() => setMinDate(addDays(manilaToday(), 1)), []);

  useEffect(() => {
    if (step !== "form") stepHeading.current?.focus();
  }, [step]);

  const property = bySlug(values.property);
  const intentForTracking = values.goal === "owner" ? "owner" : property?.intent ?? (values.goal === "rent" ? "rent" : values.goal === "buy" ? "buy" : "all");

  const set = <K extends Field>(field: K, value: InquiryValues[K]) => {
    if (!started.current) {
      started.current = true;
      track("inquiry_started", { intent: intentForTracking, page: location.pathname, sampleId: property?.id });
    }
    setValues((v) => {
      const next = { ...v, [field]: value };
      // A budget is either a total or a monthly figure: switching basis clears it.
      if (field === "goal" && (v.goal === "buy" || v.goal === "rent") && value !== v.goal) next.budget = "";
      return next;
    });
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const review = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = firstInvalid(found);
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.focus();
      return;
    }
    track("inquiry_reviewed", { intent: intentForTracking, page: location.pathname, sampleId: property?.id });
    setStep("review");
  };

  const finish = () => {
    track("demo_finished", { intent: intentForTracking, page: location.pathname, sampleId: property?.id });
    setValues({ ...blankInquiry });
    setStep("done");
  };

  const err = (f: Field) =>
    errors[f] ? (
      <p className="field__error" id={id(`${f}-error`)}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          <circle cx="8" cy="8" r="7" />
          <path d="M8 4.5v4.2M8 11.2v.3" />
        </svg>
        {errors[f]}
      </p>
    ) : null;
  const describedBy = (f: Field, hint?: boolean) =>
    [hint ? id(`${f}-hint`) : null, errors[f] ? id(`${f}-error`) : null].filter(Boolean).join(" ") || undefined;

  if (step === "done") {
    return (
      <div className="inquiry inquiry--done">
        <h2 ref={stepHeading} tabIndex={-1} className="h2">
          Your preview is complete.
        </h2>
        <p className="lede">Nothing was sent and no viewing was booked.</p>
        <p className="inquiry__note">Everything you typed has been cleared from this page.</p>
        <Link to="/properties" className="button">
          Back to properties
        </Link>
      </div>
    );
  }

  if (step === "review") {
    const rows = summarize(values);
    return (
      <div className="inquiry inquiry--review">
        <h2 ref={stepHeading} tabIndex={-1} className="h2">
          {values.goal === "owner" ? "Review your property details" : "Review your inquiry"}
        </h2>
        <p className="inquiry__note">
          This is a preview. Finishing it won’t send anything or contact anyone.
        </p>
        <dl className="summary">
          {rows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="inquiry__actions">
          <button type="button" className="button button--outline" onClick={() => setStep("form")}>
            Edit details
          </button>
          <button type="button" className="button" onClick={finish}>
            Finish demo
          </button>
        </div>
      </div>
    );
  }

  const goalOptions: { value: Goal; label: string }[] = property
    ? [
        { value: "question", label: "Ask about this property" },
        { value: "viewing", label: "Request a viewing" },
      ]
    : [
        { value: "buy", label: "Buy a property" },
        { value: "rent", label: "Rent a property" },
        { value: "viewing", label: "Request a viewing" },
        { value: "owner", label: "Sell or lease mine" },
      ];

  return (
    <form ref={formRef} className="inquiry" noValidate onSubmit={review} aria-describedby={id("privacy")}>
      {property && (
        <div className="inquiry__context">
          <Photo {...photoFor(property)} sizes="160px" alt="" className="inquiry__thumb" />
          <div>
            <SampleTag />
            <p className="inquiry__context-title">
              {property.title}, {property.area}
            </p>
            <p className="inquiry__context-meta">
              <span className="price">{priceLabel(property).amount}</span> {priceLabel(property).unit} · Reference{" "}
              {property.id}
            </p>
            <p className="field__hint">We’ve included the property reference so you won’t have to type it again.</p>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                set("property", "");
                set("goal", property.intent);
              }}
            >
              Ask about something else instead
            </button>
          </div>
        </div>
      )}

      {property && !property.availableForInquiry && (
        <p className="inquiry__flag">This sample can’t receive real inquiries. You can still preview the request.</p>
      )}

      {!ownerOnly && (
        <fieldset className="choice">
          <legend>What would you like to do?</legend>
          <div className="choice__options">
            {goalOptions.map((g) => (
              <label key={g.value} className="choice__option">
                <input
                  type="radio"
                  name={id("goal")}
                  value={g.value}
                  checked={values.goal === g.value}
                  onChange={() => set("goal", g.value)}
                />
                <span>{g.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {ownerOnly && (
        <fieldset className="choice" aria-describedby={describedBy("ownerIntent")}>
          <legend>What are you hoping to do?</legend>
          <div className="choice__options">
            {(
              [
                ["sell", "I want to sell"],
                ["lease", "I want to lease it out"],
                ["undecided", "I’m still deciding"],
              ] as const
            ).map(([v, label], i) => (
              <label key={v} className="choice__option">
                <input
                  type="radio"
                  name={id("ownerIntent")}
                  value={v}
                  checked={values.ownerIntent === v}
                  onChange={() => set("ownerIntent", v)}
                  data-field={i === 0 ? "ownerIntent" : undefined}
                  aria-invalid={!!errors.ownerIntent || undefined}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {err("ownerIntent")}
        </fieldset>
      )}

      {values.goal === "owner" && !ownerOnly && (
        <div className="field">
          <label htmlFor={id("ownerIntent")}>What are you hoping to do?</label>
          <select
            id={id("ownerIntent")}
            data-field="ownerIntent"
            value={values.ownerIntent}
            onChange={(e) => set("ownerIntent", e.target.value as InquiryValues["ownerIntent"])}
            aria-invalid={!!errors.ownerIntent || undefined}
            aria-describedby={describedBy("ownerIntent")}
          >
            <option value="">Choose one</option>
            <option value="sell">I want to sell</option>
            <option value="lease">I want to lease it out</option>
            <option value="undecided">I’m still deciding</option>
          </select>
          {err("ownerIntent")}
        </div>
      )}

      {values.goal === "viewing" && !property && (
        <div className="field">
          <label htmlFor={id("property")}>Which sample would you like to see?</label>
          <select id={id("property")} value={values.property} onChange={(e) => set("property", e.target.value)}>
            <option value="">Help me choose</option>
            {properties.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}, {p.area} ({p.id})
              </option>
            ))}
          </select>
        </div>
      )}

      {values.goal === "viewing" && (
        <div className="field-row">
          <div className="field">
            <label htmlFor={id("date")}>Preferred date</label>
            <input
              id={id("date")}
              data-field="date"
              type="date"
              min={minDate}
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              aria-invalid={!!errors.date || undefined}
              aria-describedby={describedBy("date", true)}
            />
            <p className="field__hint" id={id("date-hint")}>
              Any day after today, Philippine time.
            </p>
            {err("date")}
          </div>
          <fieldset className="field choice choice--compact" aria-describedby={describedBy("period")}>
            <legend>Time of day</legend>
            <div className="choice__options">
              {(["morning", "afternoon"] as const).map((v, i) => (
                <label key={v} className="choice__option">
                  <input
                    type="radio"
                    name={id("period")}
                    value={v}
                    checked={values.period === v}
                    onChange={() => set("period", v)}
                    data-field={i === 0 ? "period" : undefined}
                    aria-invalid={!!errors.period || undefined}
                  />
                  <span>{v === "morning" ? "Morning" : "Afternoon"}</span>
                </label>
              ))}
            </div>
            {err("period")}
          </fieldset>
        </div>
      )}

      {(values.goal === "buy" || values.goal === "rent" || values.goal === "owner") && (
        <div className="field">
          <label htmlFor={id("area")}>
            {values.goal === "owner" ? "Where is the property?" : "Where are you looking?"}
            {values.goal !== "owner" && <span className="optional"> Optional</span>}
          </label>
          <select
            id={id("area")}
            data-field="area"
            value={values.area}
            onChange={(e) => set("area", e.target.value)}
            aria-invalid={!!errors.area || undefined}
            aria-describedby={describedBy("area")}
          >
            <option value="">{values.goal === "owner" ? "Choose an area" : "Any area"}</option>
            {areas.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.name}
              </option>
            ))}
            <option value={OUTSIDE_AREA}>Elsewhere in Cagayan de Oro</option>
          </select>
          {err("area")}
        </div>
      )}

      {values.goal === "owner" && (
        <div className="field">
          <label htmlFor={id("ownerType")}>Property type</label>
          <select
            id={id("ownerType")}
            data-field="ownerType"
            value={values.ownerType}
            onChange={(e) => set("ownerType", e.target.value)}
            aria-invalid={!!errors.ownerType || undefined}
            aria-describedby={describedBy("ownerType")}
          >
            <option value="">Choose a type</option>
            {ownerTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {err("ownerType")}
        </div>
      )}

      {(values.goal === "buy" || values.goal === "rent") && (
        <div className="field">
          <label htmlFor={id("budget")}>
            {values.goal === "rent" ? "Monthly budget in pesos" : "Total budget in pesos"}
            <span className="optional"> Optional</span>
          </label>
          <div className="input-affix">
            <span aria-hidden="true">₱</span>
            <input
              id={id("budget")}
              data-field="budget"
              inputMode="numeric"
              autoComplete="off"
              value={values.budget}
              placeholder={values.goal === "rent" ? "25000" : "5000000"}
              onChange={(e) => set("budget", e.target.value)}
              aria-invalid={!!errors.budget || undefined}
              aria-describedby={describedBy("budget")}
            />
            <span className="input-affix__unit">{values.goal === "rent" ? "per month" : "total"}</span>
          </div>
          {err("budget")}
        </div>
      )}

      {values.goal !== "viewing" && (
        <div className="field">
          <label htmlFor={id("timeline")}>
            {values.goal === "owner" ? "Preferred timeline" : "When would you like to move?"}
            <span className="optional"> Optional</span>
          </label>
          <select id={id("timeline")} value={values.timeline} onChange={(e) => set("timeline", e.target.value)}>
            <option value="">Not sure yet</option>
            {timelines.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {values.goal === "question" && property && (
        <div className="field">
          <label htmlFor={id("question")}>
            Your question <span className="optional"> Optional</span>
          </label>
          <textarea
            id={id("question")}
            rows={3}
            maxLength={500}
            value={values.question}
            onChange={(e) => set("question", e.target.value)}
            aria-describedby={id("question-hint")}
          />
          <p className="field__hint" id={id("question-hint")}>
            A question worth asking: “{property.viewingQuestion}”{" "}
            <button type="button" className="text-button" onClick={() => set("question", property.viewingQuestion)}>
              Use this question
            </button>
          </p>
        </div>
      )}

      {values.goal === "owner" && (
        <div className="field">
          <label htmlFor={id("description")}>
            A short description <span className="optional"> Optional</span>
          </label>
          <textarea
            id={id("description")}
            rows={4}
            maxLength={600}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            aria-describedby={id("description-hint")}
          />
          <p className="field__hint" id={id("description-hint")}>
            Approximate floor or lot area is useful. Keep document numbers and personal records out of this form.
          </p>
        </div>
      )}

      <div className="inquiry__contact">
        <div className="inquiry__contact-head">
          <h3 className="h4">How should the team reply?</h3>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setValues((v) => ({ ...v, firstName: "Alex", contactPref: "email", email: "alex@example.com" }));
              setErrors((e) => ({ ...e, firstName: undefined, email: undefined, mobile: undefined }));
            }}
          >
            Use fictional details
          </button>
        </div>
        <div className="field">
          <label htmlFor={id("firstName")}>First name</label>
          <input
            id={id("firstName")}
            data-field="firstName"
            autoComplete="off"
            placeholder="Alex"
            value={values.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            aria-invalid={!!errors.firstName || undefined}
            aria-describedby={describedBy("firstName")}
          />
          {err("firstName")}
        </div>
        <fieldset className="choice choice--compact">
          <legend>Reply by</legend>
          <div className="choice__options">
            {(
              [
                ["email", "Email"],
                ["mobile", "Text or call"],
              ] as const
            ).map(([v, label]) => (
              <label key={v} className="choice__option">
                <input
                  type="radio"
                  name={id("contactPref")}
                  value={v}
                  checked={values.contactPref === v}
                  onChange={() => set("contactPref", v)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {values.contactPref === "email" ? (
          <div className="field">
            <label htmlFor={id("email")}>Email address</label>
            <input
              id={id("email")}
              data-field="email"
              type="email"
              autoComplete="off"
              placeholder="alex@example.com"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              aria-invalid={!!errors.email || undefined}
              aria-describedby={describedBy("email")}
            />
            {err("email")}
          </div>
        ) : (
          <div className="field">
            <label htmlFor={id("mobile")}>Mobile number</label>
            <input
              id={id("mobile")}
              data-field="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="0917 000 0000"
              value={values.mobile}
              onChange={(e) => set("mobile", e.target.value)}
              aria-invalid={!!errors.mobile || undefined}
              aria-describedby={describedBy("mobile")}
            />
            {err("mobile")}
          </div>
        )}
      </div>

      <p className="inquiry__privacy" id={id("privacy")}>
        This preview uses example data. Your inquiry stays on this screen.
      </p>
      <button type="submit" className="button button--wide">
        {reviewLabel}
      </button>
    </form>
  );
}
