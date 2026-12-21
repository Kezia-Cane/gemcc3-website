import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { HomeHero } from "../components/HomeHero";
import { PropertyCard } from "../components/PropertyCard";
import { Arrow, GemRoof, Lines, RoofRule } from "../components/Brand";
import { TeamPortrait } from "../components/TeamPortrait";
import { Photo } from "../components/Photo";
import { areas, bySlug, intentLabel, photoFor, priceLabel, properties } from "../lib/properties";

export function HomePage() {
  return (
    <>
      <HomeHero />
      <Collection />
      <Explore />
      <Journey />
      <Ways />
      <People />
      <Invitation />
    </>
  );
}

/* ---------- The sample collection: one lead home, two companions, offset like a spread ---------- */

function Collection() {
  const lead = bySlug("canitoan")!;
  const pair = [bySlug("carmen")!, bySlug("indahag")!];
  return (
    <section className="collection" aria-labelledby="collection-title">
      <div className="wrap collection__grid">
        <div className="collection__head">
          <RoofRule />
          <Lines id="collection-title" className="h2" lines={["Begin with a home", "you can picture."]} />
          <p className="lede" data-reveal="rise">
            Six sample listings, from a studio above the city centre to a garden bungalow in Canitoan. Each one shows
            what we would want you to know before a viewing.
          </p>
          <Link to="/properties" className="text-link" data-reveal="rise">
            See all six samples <Arrow />
          </Link>
        </div>
        <div className="collection__lead">
          <PropertyCard property={lead} variant="feature" sizes="(min-width: 1000px) 56vw, 100vw" />
        </div>
        <ul className="collection__pair" role="list">
          {pair.map((p) => (
            <li key={p.id}>
              <PropertyCard property={p} variant="small" sizes="(min-width: 1000px) 30vw, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Explore: neighborhoods as a typographic index over the illustrated map ---------- */

function Explore() {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
  const mapY = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["-6%", "6%"]);
  const [active, setActive] = useState(areas[0].slug);
  const current = properties.find((p) => areaSlugOf(p.area) === active) ?? properties[0];
  const price = priceLabel(current);

  return (
    <section className="explore" ref={section} aria-labelledby="explore-title">
      <motion.div className="explore__map" style={{ y: mapY }} aria-hidden="true">
        <picture>
          <source media="(max-width: 700px)" srcSet="/images/neighborhood-mobile.jpg" />
          <img src="/images/neighborhood-desktop.jpg" alt="" width={1536} height={1024} loading="lazy" />
        </picture>
      </motion.div>
      <div className="wrap explore__grid">
        <div className="explore__head">
          <RoofRule />
          <Lines id="explore-title" className="h2" lines={["Start with the part", "of the city you know."]} />
          <p className="lede" data-reveal="rise">
            Pick a neighborhood to see the sample set there. Every area opens the property list already filtered.
          </p>
        </div>

        <ol className="explore__list" role="list" data-reveal="stagger">
          {areas.map((a, i) => {
            const p = properties.find((x) => areaSlugOf(x.area) === a.slug)!;
            return (
              <li key={a.slug} style={{ "--i": i } as CSSProperties}>
                <Link
                  to={`/properties?area=${a.slug}`}
                  className="explore__link"
                  data-active={active === a.slug}
                  onPointerEnter={() => setActive(a.slug)}
                  onFocus={() => setActive(a.slug)}
                >
                  <span className="explore__name">{a.name}</span>
                  <span className="explore__meta annot">
                    {p.type} · {intentLabel(p.intent)}
                  </span>
                  <Arrow className="arrow explore__arrow" />
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="explore__preview" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={current.slug}
              className="explore__card"
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            >
              <Photo {...photoFor(current)} sizes="(min-width: 1000px) 26vw, 0px" alt="" className="explore__photo" />
              <div className="explore__card-body">
                <p className="annot">{current.area}</p>
                <p className="explore__card-title">{current.title}</p>
                <p className="explore__card-price">
                  <span className="price">{price.amount}</span> {price.unit}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function areaSlugOf(name: string) {
  return areas.find((a) => a.name === name)?.slug ?? "";
}

/* ---------- Journey: five steps along a drafting line that draws with the scroll ---------- */

const steps = [
  { icon: "chat", title: "Tell us what you need", text: "The area, your budget and when you hope to move. A short message is enough to start." },
  { icon: "property-search", title: "Compare the examples", text: "Every listing says whether its price is the full price or per month." },
  { icon: "documents", title: "Ask what the price includes", text: "Dues, utilities and paperwork are worth asking about by name." },
  { icon: "calendar", title: "Visit in daylight", text: "Morning or afternoon both work. Choose the light you will live with." },
  { icon: "key", title: "Decide with the full picture", text: "Then talk through the next steps with the team, in your own time." },
];

function Journey() {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 75%", "end 70%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const line = useTransform(progress, [0, 1], [reduced ? 1 : 0, 1]);
  const artY = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["4%", "-4%"]);

  return (
    <section className="journey on-dark roof-top" ref={section} aria-labelledby="journey-title">
      <motion.div className="journey__art" style={{ y: artY }} aria-hidden="true">
        <picture>
          <source media="(max-width: 700px)" srcSet="/images/blueprint-mobile.jpg" />
          <img src="/images/blueprint-desktop.jpg" alt="" width={1536} height={1024} loading="lazy" />
        </picture>
      </motion.div>
      <div className="wrap journey__inner">
        <div className="journey__head">
          <Lines id="journey-title" className="h2" lines={["From a first question", "to the front door."]} />
          <p className="lede" data-reveal="rise">
            Buying or renting, the steps are the same. A GEMCC3 property specialist can walk them with you.
          </p>
          <Link to="/contact?goal=viewing" className="button button--light" data-reveal="rise">
            Prepare a viewing request <Arrow />
          </Link>
        </div>

        <div className="journey__track">
          <span className="journey__rail" aria-hidden="true" />
          <motion.span className="journey__line" style={{ "--p": line } as never} aria-hidden="true" />
          <ol className="journey__steps" role="list" data-reveal="stagger">
            {steps.map((s, i) => (
              <li key={s.title} style={{ "--i": i } as CSSProperties}>
                <span className="journey__node" aria-hidden="true" />
                <img src={`/images/icons/${s.icon}.webp`} alt="" width={320} height={320} loading="lazy" className="journey__icon" />
                <p className="journey__n mono-num" aria-hidden="true">
                  0{i + 1}
                </p>
                <h3 className="journey__title">{s.title}</h3>
                <p className="journey__text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Ways we can help: an index, not a card grid ---------- */

const ways = [
  { to: "/properties?intent=buy", word: "Buy", text: "Houses and lots, townhouses and residential lots, shown at their full price.", icon: "house" },
  { to: "/properties?intent=rent", word: "Rent", text: "Condos, homes and commercial space, shown per month.", icon: "condo" },
  { to: "/owners", word: "Sell or lease", text: "Tell the team about your property and what you hope to do with it.", icon: "handover" },
];

function Ways() {
  return (
    <section className="ways" aria-labelledby="ways-title">
      <div className="wrap">
        <div className="ways__head">
          <RoofRule />
          <Lines id="ways-title" className="h2" lines={["Three ways in."]} />
          <p className="lede" data-reveal="rise">
            Whether you are looking for a place or have one to offer, start where you are.
          </p>
        </div>
        <ul className="ways__list" role="list" data-reveal="stagger">
          {ways.map((w, i) => (
            <li key={w.word} style={{ "--i": i } as CSSProperties}>
              <Link to={w.to} className="ways__row">
                <span className="ways__word">{w.word}</span>
                <span className="ways__text">{w.text}</span>
                <img className="ways__icon" src={`/images/icons/${w.icon}.webp`} alt="" width={320} height={320} loading="lazy" />
                <span className="ways__go" aria-hidden="true">
                  <Arrow dir="up-right" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- People: the team, recognition and community, on the awards ground ---------- */

const categories = ["Brokerage", "Rental", "Team", "Company project", "Developer"];

function People() {
  return (
    <section className="people on-dark" aria-labelledby="people-title">
      <div className="wrap people__grid">
        <div className="people__head">
          <RoofRule tone="dark" />
          <Lines id="people-title" className="h2" lines={["The people", "behind the promise."]} />
          <p className="lede" data-reveal="rise">
            GEMCC3’s property specialists work across brokerage, rentals and company projects, and the team makes a
            point of recognizing that work together.
          </p>
        </div>

        <div className="people__portrait corners" data-reveal="clip">
          <TeamPortrait sizes="(min-width: 1000px) 60vw, 100vw" caption={false} />
        </div>
        <p className="caption people__caption">
          <span className="caption__gold" aria-hidden="true" />
          GEMCC3’s fifth-year celebration. Photo shared in March 2025. Shown for internal review, pending client
          approval.
        </p>

        <div className="people__recognition" data-reveal="rise">
          <div className="people__medals" aria-hidden="true">
            <img src="/images/icons/medal.webp" alt="" width={320} height={320} loading="lazy" />
            <img src="/images/icons/trophy.webp" alt="" width={320} height={320} loading="lazy" />
          </div>
          <h3 className="h3">Recognition, December 2026</h3>
          <ul className="people__cats" role="list">
            {categories.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="people__note">
            Categories from GEMCC3’s own recognition posts of December 7, 2026, covering work through December 5.
            Internal team recognition, not external awards.
          </p>
        </div>

        <ol className="people__timeline" role="list" data-reveal="stagger">
          <li style={{ "--i": 0 } as CSSProperties}>
            <time className="annot" dateTime="2025-03">March 2025</time>
            <p>The fifth-year celebration portrait is shared with the whole team on stage.</p>
          </li>
          <li style={{ "--i": 1 } as CSSProperties}>
            <time className="annot" dateTime="2026-02-27">February 27, 2026</time>
            <p>
              A sixth anniversary spent with the community through an outreach program.{" "}
              <Link to="/about#community" className="people__link">
                Read the story
              </Link>
            </p>
          </li>
          <li style={{ "--i": 2 } as CSSProperties}>
            <time className="annot" dateTime="2026-12-07">December 2026</time>
            <p>
              Team recognition across five categories.{" "}
              <Link to="/about#team" className="people__link">
                Meet the team
              </Link>
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}

/* ---------- Invitation: the sunrise house, with the question that starts everything ---------- */

function Invitation() {
  return (
    <section className="invite" aria-labelledby="invite-title">
      <picture className="invite__art" aria-hidden="true">
        <source media="(max-width: 700px)" srcSet="/images/sunrise-mobile.jpg" />
        <img src="/images/sunrise-desktop.jpg" alt="" width={1536} height={1024} loading="lazy" />
      </picture>
      <div className="wrap invite__inner">
        <div className="invite__copy">
          <div className="invite__mark" data-reveal="draw" aria-hidden="true">
            <GemRoof />
          </div>
          <Lines id="invite-title" className="h2" lines={["Tell us where", "you’d like to live."]} />
          <p className="lede" data-reveal="rise">
            Share the area you have in mind and what you need nearby. A property specialist can take it from there.
          </p>
          <div className="invite__actions" data-reveal="rise">
            <Link to="/contact" className="button">
              Talk to the team <Arrow />
            </Link>
            <Link to="/owners" className="text-link">
              Selling or leasing? Start here <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
