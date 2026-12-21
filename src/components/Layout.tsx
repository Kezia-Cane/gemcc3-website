import { useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigationType } from "react-router";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Curtain } from "./Curtain";
import { Announcer } from "./Announcer";
import { titleFor } from "../routes";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Scroll reveals. Everything is visible by default (and stays visible if scripts fail).
 * Before paint, elements that start below the fold are marked "pre"; they animate in
 * when they enter the viewport. Focus landing inside a hidden element reveals it at once.
 */
function useReveal(pathname: string) {
  useIsoLayoutEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-state])"));
    // Position checks rather than IntersectionObserver: Chrome counts an element's own clip-path,
    // so a masked image would never "intersect", and a fast jump past an element would leave it hidden.
    let pending = nodes.filter((n) => n.getBoundingClientRect().top > window.innerHeight * 0.94);
    pending.forEach((n) => (n.dataset.state = "pre"));
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.94;
      pending = pending.filter((n) => {
        if (n.getBoundingClientRect().top < line) {
          n.dataset.state = "in";
          return false;
        }
        return true;
      });
      if (!pending.length) stop();
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const onFocus = (e: FocusEvent) => {
      const hidden = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-state='pre']");
      if (hidden) {
        hidden.dataset.state = "in";
        pending = pending.filter((n) => n !== hidden);
      }
    };
    const stop = () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("focusin", onFocus);
    queue();
    return () => {
      stop();
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocus);
      // Shared nodes (the footer) are reset so the next page can reveal them again.
      nodes.forEach((n) => n.isConnected && n.removeAttribute("data-state"));
    };
  }, [pathname]);
}

export function Layout() {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  const reduced = useReducedMotion();
  const first = useRef(true);
  useReveal(pathname);

  useEffect(() => {
    document.title = titleFor(pathname);
    if (first.current) {
      first.current = false;
      return;
    }
    // Forward navigation: move focus to the new page's heading (or the linked section).
    if (navType === "POP") return;
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    const heading = target?.querySelector<HTMLElement>("h2, h1") ?? document.querySelector<HTMLElement>("main h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }, [pathname, hash, navType]);

  const animateIn = !first.current && !reduced;

  return (
    <MotionConfig reducedMotion="user">
      <div id="shell" suppressHydrationWarning>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        {animateIn && (
          // A gold drafting line sweeps under the header on every route change.
          <motion.span
            key={`sweep-${pathname}`}
            className="route-sweep"
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ scaleX: { duration: 0.5, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.3, delay: 0.45 } }}
          />
        )}
        <motion.main
          id="main"
          key={pathname}
          tabIndex={-1}
          initial={animateIn ? { opacity: 0, y: 14 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
        >
          <Outlet />
        </motion.main>
        <Footer />
      </div>
      {/* Remounts on every page change so the full curtain plays again. */}
      <Curtain key={pathname} replay={!first.current} />
      <Announcer />
      <ScrollRestoration />
    </MotionConfig>
  );
}

