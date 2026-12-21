import type { CSSProperties } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { BookmarkButton, PropertyCard } from "../components/PropertyCard";
import { Photo } from "../components/Photo";
import { Arrow, Lines, RoofRule, SampleTag } from "../components/Brand";
import { bySlug, factsFor, intentLabel, photoFor, priceLabel, properties, relatedTo } from "../lib/properties";
import { NotFoundPage } from "./NotFoundPage";

interface FromResults {
  fromResults?: boolean;
  search?: string;
}

export function PropertyPage() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const p = bySlug(slug);
  if (!p) return <NotFoundPage />;

  const state = (location.state ?? {}) as FromResults;
  const backHref = `/properties${state.search ?? ""}`;
  const price = priceLabel(p);
  const photo = photoFor(p);
  const related = relatedTo(p);
  const ask = `/contact?property=${p.slug}&goal=question`;
  const view = `/contact?property=${p.slug}&goal=viewing`;
  const noun = p.type === "Residential lot" ? "lot" : p.type === "Commercial space" ? "space" : "home";
  const sheet = properties.findIndex((x) => x.id === p.id) + 1;
  const areasDrawn = [
    p.lotM2 ? { label: "Lot area", value: p.lotM2 } : null,
    p.floorM2 ? { label: "Floor area", value: p.floorM2 } : null,
  ].filter(Boolean) as { label: string; value: number }[];
  const largest = Math.max(...areasDrawn.map((a) => a.value), 1);

  return (
    <article className="detail">
      <div className="wrap detail__top">
        <Link
          to={backHref}
          className="back-link"
          onClick={(e) => {
            // Returning to the results we came from restores their filters and scroll.
            if (state.fromResults) {
              e.preventDefault();
              navigate(-1);
            }
          }}
        >
          <Arrow dir="left" />
          Back to results
        </Link>
        <p className="detail__sheet annot" aria-hidden="true">
          Sheet {String(sheet).padStart(2, "0")} of {String(properties.length).padStart(2, "0")}
        </p>
      </div>

      <header className="wrap detail__head">
        <p className="detail__meta">
          <SampleTag>Sample listing</SampleTag>
          <span className="annot">
            {intentLabel(p.intent)} · {p.area}, {p.city}
          </span>
        </p>
        <h1 className="h1 detail__title page-title">
          <span className="ln">
            <span>{p.title}</span>
          </span>
        </h1>
        <p className="detail__price">
          <span className="price">{price.amount}</span>
          <span className="detail__unit">{price.unit}</span>
        </p>
      </header>

      <figure className="wrap detail__figure">
        <div className="detail__frame corners">
          <Photo {...photo} sizes="(min-width: 1440px) 1360px, 100vw" alt={p.alt} priority className="detail__photo" />
          <span className="detail__stamp annot" aria-hidden="true">
            {p.id}
          </span>
        </div>
        <figcaption className="caption">Generated image for this sample. One view only.</figcaption>
      </figure>

      <div className="wrap detail__grid">
        <aside className="facts" aria-label="Price and facts">
          <div className="facts__sticky">
            <div className="facts__block">
              <p className="facts__price">
                <span className="price">{price.amount}</span>
                <span className="facts__unit">{price.unit}</span>
              </p>
              <p className="facts__status">Illustrative property · No live availability</p>
            </div>
            <dl className="facts__list">
              <div>
                <dt>Reference</dt>
                <dd className="mono-num">{p.id}</dd>
              </div>
              <div>
                <dt>Listing</dt>
                <dd>{intentLabel(p.intent)}</dd>
              </div>
              {factsFor(p).map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="facts__actions">
              <Link to={ask} className="button">
                Ask about this property <Arrow />
              </Link>
              <Link to={view} className="button button--outline">
                Request a viewing
              </Link>
              <BookmarkButton property={p} withText />
            </div>
          </div>
        </aside>

        <div className="detail__main">
          <section className="detail__section" aria-labelledby="about-home">
            <RoofRule />
            <h2 id="about-home" className="h3">
              About this {noun}
            </h2>
            <p className="detail__description">{p.description}</p>
          </section>

          {areasDrawn.length > 0 && (
            <section className="plan" aria-labelledby="plan-title">
              <h2 id="plan-title" className="h3">
                Area at a glance
              </h2>
              <div className="plan__rows" data-reveal="plan">
                {areasDrawn.map((a, i) => (
                  <div className="plan__row" key={a.label} style={{ "--w": a.value / largest, "--i": i } as CSSProperties}>
                    <span className="plan__label annot">{a.label}</span>
                    <span className="plan__bar">
                      <span className="dim">{a.value} m²</span>
                    </span>
                  </div>
                ))}
              </div>
              <p className="plan__note">
                Drawn to relative scale. Floor area can span more than one storey, so it may exceed the lot.
              </p>
            </section>
          )}

          <section className="detail__question" aria-labelledby="viewing-q">
            <h2 id="viewing-q" className="annot detail__question-label">
              A question for your viewing
            </h2>
            <blockquote className="detail__question-text">
              <p>“{p.viewingQuestion}”</p>
            </blockquote>
            <Link to={ask} className="text-link">
              Add it to an inquiry <Arrow />
            </Link>
          </section>

          <section className="detail__faq" aria-labelledby="faq-title">
            <h2 id="faq-title" className="h3">
              Good to know
            </h2>
            <details>
              <summary>Is this home currently available?</summary>
              <p>This example shows how a listing would look. Current availability needs confirmation from GEMCC3.</p>
            </details>
            <details>
              <summary>Where do these photos come from?</summary>
              <p>
                Every property image in this preview was generated for the concept. Area names are creative settings,
                not verified addresses.
              </p>
            </details>
          </section>
        </div>
      </div>

      <section className="related" aria-labelledby="related-title">
        <div className="wrap">
          <RoofRule />
          <Lines id="related-title" className="h2" lines={[p.intent === "rent" ? "More to rent" : "More to buy"]} />
          <ul className="related__list" role="list">
            {related.map((r) => (
              <li key={r.id}>
                <PropertyCard property={r} sizes="(min-width: 700px) 45vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="action-bar" role="group" aria-label="Inquire about this sample">
        <p className="action-bar__price">
          <span className="price">{price.amount}</span> <span>{price.unit}</span>
        </p>
        <Link to={view} className="button button--outline">
          Viewing
        </Link>
        <Link to={ask} className="button">
          Ask
        </Link>
      </div>
    </article>
  );
}
