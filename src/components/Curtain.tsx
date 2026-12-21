import { useLayoutEffect, useRef, useState } from "react";
import { animate } from "motion/react";
import { currentHero, INTRO, introAllowed, liftDelayFor } from "../lib/intro";

type Ending = "handoff" | "instant";

/** The panel's lower edge rises as a roofline: flat, then peaked, then gone. */
const LIFT = [
  "polygon(0% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%)",
  "polygon(0% 0%, 100% 0%, 100% 74%, 50% 52%, 0% 74%)",
  "polygon(0% 0%, 100% 0%, 100% 0%, 50% -24%, 0% 0%)",
];

/**
 * Opening sequence, played on first load of any route and again on every page change. Server HTML always contains it, hidden by CSS unless the
 * inline gate in index.html set <html data-intro="play"> before first paint.
 * The build-up (construction lines, gem and roof, seal, wordmark, promise, gold sheen)
 * is CSS keyed to first paint, so it plays even while the bundle loads. Motion owns the
 * roof-shaped lift and the zero-gap handoff to the hero.
 */
export function Curtain({ replay = false }: { replay?: boolean }) {
  const [present, setPresent] = useState(true);
  const panel = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const claimed = useRef<boolean | null>(null);
  const endRef = useRef<(how: Ending, keyboard?: boolean) => void>(() => {});

  useLayoutEffect(() => {
    const html = document.documentElement;
    if (claimed.current === null) {
      if (replay && introAllowed()) {
        // Page change: replay the full curtain over the incoming page.
        html.dataset.intro = "play";
        window.__introT0 = performance.now();
      }
      claimed.current = html.dataset.intro === "play";
      window.__introClaimed = true;
    }
    if (!claimed.current) {
      html.removeAttribute("data-intro");
      setPresent(false);
      return;
    }

    const shell = document.getElementById("shell");
    const t0 = window.__introT0 ?? performance.now();
    const pageHeading = () => document.querySelector<HTMLElement>("main h1");
    const elapsed = performance.now() - t0;
    const liftDelay = liftDelayFor(elapsed);
    let alive = true;
    const controls: { stop(): void }[] = [];

    html.dataset.intro = "play";
    if (shell) shell.inert = true;
    currentHero()?.prepare();

    const end = (how: Ending, keyboard = false) => {
      if (!alive) return;
      alive = false;
      claimed.current = false;
      teardown();
      const hero = currentHero();
      const focusWasInside = panel.current?.contains(document.activeElement) ?? false;
      html.removeAttribute("data-intro");
      if (shell) shell.inert = false;
      if (how === "handoff") hero?.play();
      else hero?.finalize();
      const heading = hero?.heading() ?? pageHeading();
      if (heading && (keyboard || focusWasInside || replay)) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
      setPresent(false);
    };
    endRef.current = end;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end("instant", true);
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onReduce = () => reduce.matches && end("instant");
    const onHide = () => end("instant");
    const watchdog = window.setTimeout(() => end("instant"), Math.max(0, INTRO.watchdog - elapsed));

    function teardown() {
      controls.forEach((c) => c.stop());
      window.clearTimeout(watchdog);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pagehide", onHide);
      reduce.removeEventListener("change", onReduce);
    }

    window.addEventListener("keydown", onKey);
    window.addEventListener("pagehide", onHide);
    reduce.addEventListener("change", onReduce);

    if (liftDelay === null || !panel.current || !group.current) {
      end("instant");
      return;
    }

    const delay = liftDelay / 1000;
    const duration = INTRO.lift / 1000;
    controls.push(
      animate(
        group.current,
        { transform: ["translateY(0px)", "translateY(-7vh)"], opacity: [1, 0] },
        { delay, duration: duration * 0.7, ease: [0.55, 0, 0.75, 0.2] },
      ),
      animate(
        panel.current,
        { clipPath: LIFT },
        {
          delay,
          duration,
          ease: INTRO.ease,
          times: [0, 0.42, 1],
          // Zero-gap handoff: the completion callback releases the page and starts the hero.
          onComplete: () => end("handoff"),
        },
      ),
    );

    return () => {
      // Unmount (navigation away) or a dev re-run: clean up and show the finished page.
      if (!alive) return;
      alive = false;
      teardown();
      html.removeAttribute("data-intro");
      if (shell) shell.inert = false;
      currentHero()?.finalize();
      if (claimed.current) html.dataset.intro = "play";
    };
  }, []);

  if (!present) return null;

  return (
    <div ref={panel} className="curtain draft on-dark" role="region" aria-label="Welcome">
      <div className="curtain__lines" aria-hidden="true">
        <span className="cl cl--h" />
        <span className="cl cl--h2" />
        <span className="cl cl--v" />
        <svg className="curtain__roof" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax meet" focusable="false">
          <path pathLength={1} d="M40 420L500 40L960 420" />
        </svg>
      </div>

      <div ref={group} className="curtain__group">
        <div className="curtain__figure">
          <svg className="curtain__gem" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
            <path className="cg" pathLength={1} d="M70 66H170L216 114L120 226L24 114Z" />
            <path className="cg" pathLength={1} d="M24 114H216" />
            <path className="cg" pathLength={1} d="M70 66L95 114L120 66L145 114L170 66" />
            <path className="cg" pathLength={1} d="M95 114L120 226L145 114" />
            <path className="cr" pathLength={1} d="M58 48L120 14L182 48" />
          </svg>
          <span className="curtain__seal">
            <img src="/images/seal.jpg" alt="GEMCC3 Brokerage & Realty Corp. seal" width={500} height={500} />
          </span>
        </div>
        <p className="curtain__wordmark">
          <span className="ln">
            <span>GEMCC3</span>
          </span>
        </p>
        <p className="curtain__sub">Brokerage &amp; Realty</p>
        <p className="curtain__promise">
          <span className="ln">
            <span>Your Property Investment</span>
          </span>{" "}
          <span className="ln">
            <span>Is Our Commitment</span>
          </span>
        </p>
        <span className="curtain__sheen" aria-hidden="true" />
      </div>
      <button type="button" className="curtain__skip" onClick={(e) => endRef.current("instant", e.detail === 0)}>
        Skip intro
      </button>
    </div>
  );
}
