import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router";
import { AnimatePresence, animate, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { IntentTabs } from "./IntentTabs";
import { Photo } from "./Photo";
import { Arrow } from "./Brand";
import { areas, bySlug, compactFacts, intentLabel, photoFor, priceLabel } from "../lib/properties";
import { registerHero } from "../lib/intro";
import { track } from "../lib/demoCounts";

const featured = ["upper-balulang", "city-condo", "kauswagan"].map((slug) => bySlug(slug)!);
type Intent = "buy" | "rent";
const out = [0.16, 1, 0.3, 1] as const;
const inout = [0.76, 0, 0.24, 1] as const;
const GABLE = "polygon(0% 16%, 50% 0%, 100% 16%, 100% 100%, 0% 100%)";
const GABLE_FLAT = "polygon(0% 100%, 50% 100%, 100% 100%, 100% 100%, 0% 100%)";

export function HomeHero() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const [dir, setDir] = useState(1);
  const hero = featured[slide];
  const [intent, setIntent] = useState<Intent>("buy");
  const [area, setArea] = useState("");
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const running = useRef<{ stop(): void }[]>([]);
  const imageFailed = useRef(false);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  // Gentle depth on scroll: the photo drifts slower than the page, the headline a touch faster.
  const { scrollYProgress } = useScroll({ target: root, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "9%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -60]);

  useLayoutEffect(() => {
    const el = root.current!;
    const q = (name: string) => Array.from(el.querySelectorAll<HTMLElement>(`[data-hero="${name}"]`));
    const all = () => ["line", "support", "search", "frame", "image", "outline"].flatMap(q);

    const clear = () =>
      all().forEach((n) => {
        n.style.removeProperty("opacity");
        n.style.removeProperty("transform");
        n.style.removeProperty("clip-path");
        n.style.removeProperty("stroke-dashoffset");
        n.style.removeProperty("will-change");
      });

    const finalize = () => {
      running.current.forEach((a) => a.stop());
      running.current = [];
      clear();
    };

    return registerHero({
      heading: () => heading.current,
      prepare() {
        q("line").forEach((n) => (n.style.transform = "translateY(108%)"));
        [...q("support"), ...q("search")].forEach((n) => {
          n.style.opacity = "0";
          n.style.transform = "translateY(12px)";
        });
        q("frame").forEach((n) => (n.style.clipPath = GABLE_FLAT));
        q("image").forEach((n) => {
          n.style.transform = "scale(1.08)";
          n.style.willChange = "transform";
        });
        q("outline").forEach((n) => (n.style.clipPath = "inset(0% 100% 100% 0%)"));
      },
      play() {
        const anims: { stop(): void; finished: Promise<unknown> }[] = [];
        q("frame").forEach((n) =>
          anims.push(animate(n, { clipPath: [GABLE_FLAT, GABLE] }, { duration: 0.9, ease: inout })),
        );
        if (!imageFailed.current)
          q("image").forEach((n) =>
            anims.push(animate(n, { transform: ["scale(1.08)", "scale(1)"] }, { duration: 1.3, ease: out })),
          );
        q("line").forEach((n, i) =>
          anims.push(
            animate(n, { transform: ["translateY(108%)", "translateY(0%)"] }, { duration: 0.9, delay: 0.08 + i * 0.09, ease: out }),
          ),
        );
        q("outline").forEach((n) =>
          anims.push(
            animate(n, { clipPath: ["inset(0% 100% 100% 0%)", "inset(0% 0% 0% 0%)"] }, { duration: 1.2, delay: 0.3, ease: [0.65, 0, 0.35, 1] }),
          ),
        );
        q("support").forEach((n, i) =>
          anims.push(
            animate(
              n,
              { opacity: [0, 1], transform: ["translateY(12px)", "translateY(0px)"] },
              { duration: 0.6, delay: 0.34 + i * 0.06, ease: out },
            ),
          ),
        );
        q("search").forEach((n) =>
          anims.push(
            animate(
              n,
              { opacity: [0, 1], transform: ["translateY(12px)", "translateY(0px)"] },
              { duration: 0.6, delay: 0.5, ease: out },
            ),
          ),
        );
        running.current = anims;
        Promise.all(anims.map((a) => a.finished)).then(() => {
          if (running.current === anims) {
            running.current = [];
            clear();
          }
        });
      },
      finalize,
    });
  }, []);

  // Controls stay interactive: focusing anything mid-reveal shows the finished hero at once.
  const revealOnFocus = () => {
    if (!running.current.length) return;
    running.current.forEach((a) => a.stop());
    running.current = [];
    root.current?.querySelectorAll<HTMLElement>("[data-hero]").forEach((n) => {
      n.style.removeProperty("opacity");
      n.style.removeProperty("transform");
      n.style.removeProperty("clip-path");
      n.style.removeProperty("stroke-dashoffset");
    });
  };

  const choose = (i: number) => {
    if (i === slide) return;
    setDir(i > slide ? 1 : -1);
    setSlide(i);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ intent });
    if (area) params.set("area", area);
    track("search_applied", { intent, page: "/" });
    navigate(`/properties?${params}`);
  };

  const price = priceLabel(hero);

  return (
    <section className="hero draft on-dark" ref={root} aria-labelledby="home-title" onFocusCapture={revealOnFocus}>
      <div className="hero__grid wrap">
        <motion.div className="hero__copy" style={{ y: titleY }}>
          <p className="hero__coords annot" data-hero="support">
            <span>8.48° N</span>
            <span aria-hidden="true" className="hero__tick" />
            <span>124.65° E</span>
            <span className="hero__city">Cagayan de Oro, Philippines</span>
          </p>
          <h1 id="home-title" className="hero__title" ref={heading} tabIndex={-1}>
            <span className="ln">
              <span data-hero="line">Find your</span>
            </span>{" "}
            <span className="ln">
              <span data-hero="line">place in</span>
            </span>{" "}
            <span className="ln">
              <span data-hero="line">
                Cagayan de <em>Oro</em>.
              </span>
            </span>
          </h1>
          <p className="hero__intro" data-hero="support">
            Houses, condos, lots and shops to buy or rent, with a GEMCC3 property specialist to answer your questions
            before you visit.
          </p>
        </motion.div>

        <div className="hero__stage">
          <svg className="hero__outline" data-hero="outline" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M-3 23L50 -3L103 23" />
            <path d="M-3 23V128" />
          </svg>
          <motion.figure className={`hero__frame ${failed[hero.slug] ? "is-failed" : ""}`} data-hero="frame">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={hero.slug}
                className="hero__slide"
                custom={dir}
                variants={{
                  enter: (d: number) => ({ clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }),
                  center: { clipPath: "inset(0% 0% 0% 0%)" },
                  exit: { opacity: 1 },
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.85, ease: inout }}
              >
                <motion.div className="hero__parallax" style={{ y: photoY }}>
                  <Photo
                    {...photoFor(hero)}
                    sizes="(min-width: 1000px) 44vw, 100vw"
                    alt={hero.alt}
                    priority
                    className="hero__photo"
                    imgProps={{ "data-hero": "image" }}
                    onFail={() => {
                      imageFailed.current = true;
                      setFailed((f) => ({ ...f, [hero.slug]: true }));
                    }}
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.figure>

          <div className="hero__tag" data-hero="support" aria-live="polite">
            <p className="annot">
              {intentLabel(hero.intent)} · {hero.area}
            </p>
            <Link to={`/properties/${hero.slug}`} className="hero__tag-title">
              {hero.title}
            </Link>
            <p className="hero__tag-price">
              <span className="price">{price.amount}</span> <span>{price.unit}</span>
            </p>
            <p className="hero__tag-facts">{compactFacts(hero).slice(0, 3).join(" · ")}</p>
            <p className="hero__tag-sample">Sample listing · generated image</p>
          </div>

          <div className="hero__picker" role="group" aria-label="Featured sample properties" data-hero="support">
            {featured.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                aria-pressed={i === slide}
                onClick={() => choose(i)}
                className="hero__pick"
                style={{ "--i": i } as CSSProperties}
              >
                <span className="hero__pick-n mono-num">0{i + 1}</span>
                <span className="hero__pick-name">{p.title}</span>
                {i === slide && (
                  <motion.span className="hero__pick-bar" layoutId="hero-pick" transition={{ type: "spring", stiffness: 420, damping: 38 }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <form id="home-search" className="hero__search" action="/properties" method="get" onSubmit={onSubmit} data-hero="search">
        <div className="hero__search-inner wrap">
          <div className="hero__sentence">
            <span className="hero__say" aria-hidden="true">
              I’d like to
            </span>
            <div className="hero__intent">
              <IntentTabs<Intent>
                legend="Are you buying or renting?"
                name="intent"
                form="home-search"
                value={intent}
                onChange={setIntent}
                options={[
                  { value: "buy", label: "Buy" },
                  { value: "rent", label: "Rent" },
                ]}
              />
            </div>
            <span className="hero__say" aria-hidden="true">
              in
            </span>
            <div className="field hero__area">
              <label htmlFor="home-area" className="annot">
                Where are you looking?
              </label>
              <select id="home-area" name="area" aria-describedby="home-basis" value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">All areas</option>
                {areas.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="button button--light hero__go">
              See properties <Arrow />
            </button>
          </div>
          <div className="hero__search-foot">
            <p className="hero__basis" id="home-basis" aria-live="polite">
              {intent === "buy" ? "Sale prices are shown as the full price." : "Rents are shown per month."}
            </p>
            <Link to="/owners" className="hero__owner">
              Have a property to sell or lease? <Arrow />
            </Link>
          </div>
        </div>
      </form>
    </section>
  );
}
