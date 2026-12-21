import type { CSSProperties, ElementType, ReactNode } from "react";

/** The supplied seal, unaltered, on a white disc. */
export function Seal({ size, className = "", alt = "" }: { size: number; className?: string; alt?: string }) {
  return (
    <span className={`seal ${className}`} style={{ width: size, height: size }}>
      <img src="/images/seal.jpg" alt={alt} width={500} height={500} />
    </span>
  );
}

/**
 * Section rule with a single fine roof angle, after the roofline inside the seal.
 * Draws itself in when it scrolls into view. Decorative.
 */
export function RoofRule({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <div className={`roof-rule roof-rule--${tone} ${className}`} aria-hidden="true" data-reveal="rule">
      <svg viewBox="0 0 72 16" width="72" height="16" focusable="false">
        <polyline points="0,15.5 36,1.5 72,15.5" pathLength={1} />
      </svg>
      <span className="roof-rule__line" />
    </div>
  );
}

/** Small sample marker used on every listing and detail view. */
export function SampleTag({ children = "Sample listing" }: { children?: ReactNode }) {
  return <span className="sample-tag">{children}</span>;
}

/**
 * Brand figure: a faceted gem with a roofline across it, drawn from the geometry of the seal.
 * A motif, not the corporate mark (the seal is always shown intact).
 */
export function GemRoof({ className = "", draw = true }: { className?: string; draw?: boolean }) {
  const d = draw ? "draw" : undefined;
  return (
    <svg className={`gem-roof ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <g className="gem-roof__gem">
        <path className={d} pathLength={1} style={{ "--i": 0 } as CSSProperties} d="M50 44H150L188 86L100 190L12 86Z" />
        <path className={d} pathLength={1} style={{ "--i": 1 } as CSSProperties} d="M12 86H188" />
        <path className={d} pathLength={1} style={{ "--i": 2 } as CSSProperties} d="M50 44L74 86L100 44L126 86L150 44" />
        <path className={d} pathLength={1} style={{ "--i": 3 } as CSSProperties} d="M74 86L100 190L126 86" />
      </g>
      <path className={`gem-roof__roof ${d ?? ""}`} pathLength={1} style={{ "--i": 4 } as CSSProperties} d="M44 128L100 98L156 128" />
    </svg>
  );
}

export function Arrow({ dir = "right", className = "arrow" }: { dir?: "right" | "left" | "up-right" | "down"; className?: string }) {
  const paths = {
    right: "M3 9h12M10 4l5 5-5 5",
    left: "M15 9H3M8 4 3 9l5 5",
    "up-right": "M5 13 13 5M6 5h7v7",
    down: "M9 3v12M4 10l5 5 5-5",
  } as const;
  return (
    <svg className={className} viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d={paths[dir]} />
    </svg>
  );
}

/**
 * Heading set as deliberate lines; each line rises out of its own mask when revealed.
 * Screen readers get the plain sentence.
 */
export function Lines({
  as: Tag = "h2",
  lines,
  className = "",
  id,
  reveal = true,
  tabIndex,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
  reveal?: boolean;
  tabIndex?: number;
}) {
  return (
    <Tag className={className} id={id} data-reveal={reveal ? "lines" : undefined} tabIndex={tabIndex}>
      {lines.map((line, i) => (
        <span className="ln" key={i} style={{ "--i": i } as CSSProperties}>
          <span>{line}</span>
          {i < lines.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

export function PreviewNotice() {
  return (
    <p className="preview-notice">
      <span className="preview-notice__dot" aria-hidden="true" />
      Private concept · Sample listings and generated property images.
    </p>
  );
}
