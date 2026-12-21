import type { CSSProperties } from "react";
import { InquiryForm } from "../components/InquiryForm";
import { RoofRule } from "../components/Brand";

const ready = [
  { icon: "map", title: "Where it is", text: "The neighborhood or barangay is enough to begin. No full address needed yet." },
  { icon: "house", title: "What it is", text: "House and lot, condo, townhouse, lot or commercial space, with an approximate floor or lot area." },
  { icon: "calendar", title: "When you’re hoping to move", text: "A rough timeline helps the team plan the first conversation." },
];

export function OwnersPage() {
  return (
    <div className="owners">
      <header className="owners__hero on-dark">
        <picture className="owners__art" aria-hidden="true">
          <source media="(max-width: 700px)" srcSet="/images/blueprint-mobile.jpg" />
          <img src="/images/blueprint-desktop.jpg" alt="" width={1536} height={1024} />
        </picture>
        <div className="wrap owners__hero-inner">
          <h1 className="h1 page-title">
            <span className="ln">
              <span>Tell us about</span>
            </span>{" "}
            <span className="ln">
              <span>your property.</span>
            </span>
          </h1>
          <p className="lede">
            Selling or leasing, start with the neighborhood and what you’re hoping to do. A short description is
            enough for the first conversation.
          </p>
        </div>
      </header>

      <div className="wrap owners__grid">
        <aside className="owners__ready" aria-labelledby="ready-title">
          <RoofRule />
          <h2 id="ready-title" className="h3">
            Details worth having ready
          </h2>
          <ol className="owners__list" role="list" data-reveal="stagger">
            {ready.map((r, i) => (
              <li key={r.title} style={{ "--i": i } as CSSProperties}>
                <img src={`/images/icons/${r.icon}.webp`} alt="" width={320} height={320} loading="lazy" />
                <div>
                  <p className="owners__item-title">{r.title}</p>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="owners__privacy">
            Keep document numbers and personal records out of this form. The team will ask for what it needs later.
          </p>
        </aside>
        <div className="owners__form">
          <InquiryForm initial={{ goal: "owner" }} ownerOnly reviewLabel="Review my property details" />
        </div>
      </div>
    </div>
  );
}
