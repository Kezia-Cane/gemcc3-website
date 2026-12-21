import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useSaved } from "../lib/saved";

const links = [
  { to: "/properties", label: "Properties" },
  { to: "/owners", label: "For owners" },
  { to: "/about", label: "About GEMCC3" },
  { to: "/contact", label: "Contact" },
];

const spring = { type: "spring", stiffness: 520, damping: 42, mass: 0.7 } as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [panelVisible, setPanelVisible] = useState(false);
  const [compact, setCompact] = useState(false);
  const { pathname, search } = useLocation();
  const { ids } = useSaved();
  const panelId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => setCompact(y > 24));

  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (open) {
      setPanelVisible(true);
      const bottom = bar.current?.getBoundingClientRect().bottom ?? 0;
      document.documentElement.style.setProperty("--menu-top", `${Math.round(bottom)}px`);
    }
    document.documentElement.classList.toggle("menu-open", open);
    return () => document.documentElement.classList.remove("menu-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !toggle.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const savedLabel = `Saved (${ids.length})`;
  const active = links.find((l) => (l.to === "/properties" ? pathname.startsWith(l.to) : pathname === l.to))?.to;

  return (
    <header ref={bar} className={`site-header on-dark ${compact ? "is-compact" : ""}`}>
      <div className="site-header__inner wrap">
        <Link to="/" className="brand">
          <span className="brand__logo">
            <img
              src="/images/logo-horizontal.webp"
              alt="GEMCC3 Brokerage & Realty Corp., home"
              width={978}
              height={240}
            />
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Main">
          <ul>
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className="nav-link" end={l.to !== "/properties"}>
                  {l.label}
                  {active === l.to && (
                    <motion.span className="nav-link__roof" layoutId="nav-roof" transition={spring} aria-hidden="true">
                      <svg viewBox="0 0 28 8" focusable="false">
                        <polyline points="0,7.5 14,1 28,7.5" />
                      </svg>
                    </motion.span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/properties?saved=1" className="nav-saved">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6.5 3.75h11a.75.75 0 0 1 .75.75v15.2a.4.4 0 0 1-.63.33L12 16.2l-5.62 3.83a.4.4 0 0 1-.63-.33V4.5a.75.75 0 0 1 .75-.75Z" />
            </svg>
            {savedLabel}
          </Link>
        </nav>

        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="menu-toggle__icon" aria-hidden="true" data-open={open}>
            <span />
            <span />
          </span>
          {open ? (
            <>
              Close<span className="visually-hidden"> menu</span>
            </>
          ) : (
            "Menu"
          )}
        </button>
      </div>

      <div ref={panel} id={panelId} className="nav-mobile draft" hidden={!panelVisible}>
        <AnimatePresence onExitComplete={() => setPanelVisible(false)}>
          {open && (
            <motion.nav
              aria-label="Main"
              className="nav-mobile__nav"
              initial="closed"
              animate="open"
              exit="closed"
              variants={{
                open: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.42, ease: [0.76, 0, 0.24, 1], staggerChildren: 0.05, delayChildren: 0.12 } },
                closed: { clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.28, ease: [0.76, 0, 0.24, 1] } },
              }}
            >
              <ul>
                <motion.li variants={item}>
                  <NavLink to="/properties" className="nav-mobile__link" end>
                    Properties
                  </NavLink>
                  <ul className="nav-mobile__sub">
                    <li>
                      <Link to="/properties?saved=1" className="nav-mobile__sublink">
                        {savedLabel}
                      </Link>
                    </li>
                  </ul>
                </motion.li>
                {links.slice(1).map((l) => (
                  <motion.li key={l.to} variants={item}>
                    <NavLink to={l.to} className="nav-mobile__link">
                      {l.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <motion.p className="nav-mobile__promise" variants={item}>
                Your Property Investment Is Our Commitment
              </motion.p>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

const item = {
  open: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  closed: { opacity: 0, y: 18, transition: { duration: 0.15 } },
} as const;
