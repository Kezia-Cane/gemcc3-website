import { Photo } from "./Photo";

/** The fifth-year portrait, always shown whole (2048 × 779), never cropped. */
export function TeamPortrait({ sizes, caption = true }: { sizes: string; caption?: boolean }) {
  return (
    <figure className="team-portrait">
      <Photo
        src="/images/team-1400.jpg"
        srcSet="/images/team-800.jpg 800w, /images/team-1400.jpg 1400w, /images/team-2048.jpg 2048w"
        sizes={sizes}
        width={2048}
        height={779}
        alt="The GEMCC3 team in formal dress, gathered on stage beneath a “GEMCC3 @ 5th Year” sign."
      />
      {caption && (
        <figcaption className="caption">
          <span className="caption__gold" aria-hidden="true" />
          GEMCC3’s fifth-year celebration. Photo shared in March 2025.
          <span className="caption__review"> Shown for internal review, pending client approval.</span>
        </figcaption>
      )}
    </figure>
  );
}
