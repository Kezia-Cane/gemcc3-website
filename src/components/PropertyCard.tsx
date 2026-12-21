import { Link, useLocation } from "react-router";
import { motion } from "motion/react";
import { compactFacts, intentLabel, photoFor, priceLabel, type Property } from "../lib/properties";
import { useSaved } from "../lib/saved";
import { track } from "../lib/demoCounts";
import { Photo } from "./Photo";
import { announce } from "./Announcer";
import { Arrow } from "./Brand";

interface CardProps {
  property: Property;
  sizes: string;
  headingLevel?: "h2" | "h3";
  variant?: "grid" | "feature" | "small" | "wide";
  priority?: boolean;
  reveal?: boolean;
}

export function PropertyCard({ property: p, sizes, headingLevel = "h3", variant = "grid", priority, reveal = true }: CardProps) {
  const location = useLocation();
  const photo = photoFor(p);
  const price = priceLabel(p);
  const H = headingLevel;
  const fromResults = location.pathname === "/properties";

  return (
    <article className={`card card--${variant}`}>
      <div className="card__media" data-reveal={reveal ? "clip" : undefined}>
        <Photo {...photo} sizes={sizes} alt={p.alt} className="card__photo" priority={priority} />
        <span className="card__brackets" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="card__tab annot" aria-hidden="true">
          {intentLabel(p.intent)}
        </span>
        <BookmarkButton property={p} />
      </div>
      <div className="card__body">
        <p className="card__meta annot">
          <span className="visually-hidden">{intentLabel(p.intent)} · </span>
          <span>{p.area}</span>
        </p>
        <H className="card__title">
          <Link
            to={`/properties/${p.slug}`}
            state={fromResults ? { fromResults: true, search: location.search } : undefined}
            className="card__link"
            onClick={() => track("property_opened", { intent: p.intent, page: location.pathname, sampleId: p.id })}
          >
            {p.title}
          </Link>
        </H>
        <p className="card__price">
          <span className="price">{price.amount}</span> <span className="card__unit">{price.unit}</span>
        </p>
        <ul className="card__facts" aria-label="Key facts">
          <li>{p.type}</li>
          {compactFacts(p).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="card__sample">
          <span>Sample listing · {p.id}</span>
          <Arrow className="arrow card__go" />
        </p>
      </div>
    </article>
  );
}

export function BookmarkButton({ property: p, withText = false }: { property: Property; withText?: boolean }) {
  const { isSaved, toggle } = useSaved();
  const location = useLocation();
  const saved = isSaved(p.id);
  const label = saved ? `Remove ${p.title} from saved` : `Save ${p.title}`;

  return (
    <motion.button
      type="button"
      className={`bookmark ${withText ? "bookmark--text" : ""}`}
      aria-pressed={saved}
      aria-label={withText ? undefined : label}
      data-saved={saved}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      onClick={() => {
        const now = toggle(p.id);
        track("save_toggled", { intent: p.intent, page: location.pathname, sampleId: p.id });
        announce(now ? `${p.title} saved.` : `${p.title} removed from saved.`);
      }}
    >
      <motion.svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        aria-hidden="true"
        focusable="false"
        initial={false}
        animate={saved ? { scale: [1, 1.32, 1], rotate: [0, -8, 0] } : { scale: 1, rotate: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <path d="M6.5 3.75h11a.75.75 0 0 1 .75.75v15.2a.4.4 0 0 1-.63.33L12 16.2l-5.62 3.83a.4.4 0 0 1-.63-.33V4.5a.75.75 0 0 1 .75-.75Z" />
        <path className="bookmark__roof" d="M8.5 10.5 12 8l3.5 2.5" />
      </motion.svg>
      <span className="bookmark__burst" aria-hidden="true" />
      {withText && <span>{saved ? "Saved" : "Save"}</span>}
    </motion.button>
  );
}
