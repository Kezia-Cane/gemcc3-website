/**
 * Contract between the homepage curtain and the hero.
 * The curtain owns timing; the hero owns its own elements.
 */
export interface HeroTimeline {
  /** Apply the pre-reveal state inline (heading lowered, copy and search hidden, photo at 1.035). */
  prepare(): void;
  /** Start the reveal immediately. */
  play(): void;
  /** Cancel anything running and show the finished hero. */
  finalize(): void;
  /** Heading to receive focus after a keyboard skip. */
  heading(): HTMLElement | null;
}

let hero: HeroTimeline | null = null;

export function registerHero(timeline: HeroTimeline) {
  hero = timeline;
  return () => {
    if (hero === timeline) hero = null;
  };
}

export function currentHero() {
  return hero;
}

declare global {
  interface Window {
    __introT0?: number;
    __introClaimed?: boolean;
  }
}

/**
 * Curtain timings (ms from first paint). The drawing, seal, wordmark and promise
 * build until about 1600 ms, a gold sheen crosses, and the panel lifts through a
 * roof-shaped mask from 2000 to 2820 ms. The watchdog must exceed the full run.
 */
export const INTRO = {
  liftAt: 2000,
  lift: 820,
  watchdog: 3600,
  minHold: 400,
  ease: [0.76, 0, 0.24, 1] as [number, number, number, number],
};

/**
 * When the app claims the curtain late (slow bundle), shorten the hold so the
 * lift still ends before the watchdog. Returns null when there is no room left.
 */
export function liftDelayFor(elapsed: number) {
  const delay = Math.max(INTRO.liftAt - elapsed, INTRO.minHold);
  if (elapsed + delay + INTRO.lift > INTRO.watchdog - 80) return null;
  return delay;
}

/** Plays unless reduced motion is set or the QA switch (sessionStorage gemcc3.intro = "off") is on. */
export function introAllowed() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return window.sessionStorage.getItem("gemcc3.intro") !== "off";
  } catch {
    return true;
  }
}
