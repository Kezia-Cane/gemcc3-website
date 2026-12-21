import type { CSSProperties } from "react";
import { Link } from "react-router";
import { Arrow, Lines, RoofRule } from "../components/Brand";
import { TeamPortrait } from "../components/TeamPortrait";
import { Photo } from "../components/Photo";

export function AboutPage() {
  return (
    <div className="about">
      <header className="about__hero on-dark">
        <div className="wrap about__hero-inner">
          <h1 className="h1 page-title">
            <span className="ln">
              <span>Our team in</span>
            </span>{" "}
            <span className="ln">
              <span>Cagayan de Oro</span>
            </span>
          </h1>
          <p className="lede">
            GEMCC3 brings its property specialists together to recognize their work and celebrate the community they
            serve.
          </p>
          <p className="about__promise">
            <span className="annot">Our promise</span>
            Your Property Investment Is Our Commitment
          </p>
        </div>
      </header>

      <section id="team" className="about__team" aria-labelledby="team-tradition">
        <div className="wrap">
          <div className="about__portrait corners" data-reveal="clip">
            <TeamPortrait sizes="(min-width: 1440px) 1360px, 100vw" caption={false} />
          </div>
          <p className="caption">
            <span className="caption__gold" aria-hidden="true" />
            GEMCC3’s fifth-year celebration. Photo shared in March 2025. Shown for internal review, pending client
            approval.
          </p>

          <div className="about__split">
            <h2 id="team-tradition" className="h2">
              A team tradition
            </h2>
            <div>
              <p className="lede">
                Our fifth-year celebration brought the team together for a group portrait. Today our recognition posts
                highlight the people working across rentals, brokerage and company projects.
              </p>
              <ul className="about__cats" role="list">
                {["Brokerage", "Rental", "Team", "Company project", "Developer"].map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p className="about__note">
                Recognition categories from GEMCC3’s December 7, 2026 posts. Internal team recognition, not external
                awards.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about__timeline-wrap draft on-dark roof-top" aria-labelledby="timeline-title">
        <div className="wrap">
          <Lines id="timeline-title" className="h2" lines={["Moments the team", "has shared."]} />
          <ol className="about__timeline" role="list" data-reveal="stagger">
            <li style={{ "--i": 0 } as CSSProperties}>
              <time className="annot" dateTime="2025-03">March 2025</time>
              <p className="about__t-title">A fifth-year portrait</p>
              <p>The whole team gathers on stage beneath the “GEMCC3 @ 5th Year” sign.</p>
            </li>
            <li style={{ "--i": 1 } as CSSProperties}>
              <time className="annot" dateTime="2026-02-27">February 27, 2026</time>
              <p className="about__t-title">A sixth anniversary outreach</p>
              <p>The anniversary is marked with an outreach program in the community.</p>
            </li>
            <li style={{ "--i": 2 } as CSSProperties}>
              <time className="annot" dateTime="2026-12-07">December 2026</time>
              <p className="about__t-title">Recognition across five categories</p>
              <p>Brokerage, rental, team, company project and developer work, through December 5.</p>
            </li>
          </ol>
        </div>
      </section>

      <section id="community" className="about__community" aria-labelledby="community-title">
        <div className="wrap about__community-grid">
          <div className="about__community-text">
            <RoofRule />
            <h2 id="community-title" className="h2">
              A sixth anniversary shared with the community
            </h2>
            <p className="lede">
              On February 27, 2026, GEMCC3 marked its sixth anniversary with an outreach program. Before the room
              filled, bags were packed and lined up for the day’s activities.
            </p>
          </div>
          <figure className="about__outreach">
            <div className="about__outreach-frame" data-reveal="gable">
              <Photo
                src="/images/outreach-1290.jpg"
                srcSet="/images/outreach-720.jpg 720w, /images/outreach-1290.jpg 1290w"
                sizes="(min-width: 960px) 50vw, 100vw"
                width={1290}
                height={860}
                alt="Red tote bags printed for GEMCC3’s sixth anniversary, packed with supplies and lined up on the floor."
              />
            </div>
            <figcaption className="caption">
              Outreach preparations, February 2026. Cropped so that no one is identifiable. Shown for internal review,
              pending client approval.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="about__ask" aria-labelledby="ask-title">
        <div className="wrap about__ask-inner">
          <img src="/images/icons/chat.webp" alt="" width={320} height={320} loading="lazy" className="about__ask-icon" />
          <Lines id="ask-title" className="h2" lines={["What would you", "like to ask us?"]} />
          <Link to="/contact" className="button">
            Contact GEMCC3 <Arrow />
          </Link>
        </div>
      </section>
    </div>
  );
}
