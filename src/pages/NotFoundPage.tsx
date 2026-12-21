import { Link } from "react-router";
import { Arrow, GemRoof } from "../components/Brand";
import { areas } from "../lib/properties";

export function NotFoundPage() {
  return (
    <div className="notfound draft on-dark">
      <div className="wrap notfound__inner">
        <div className="notfound__mark" data-reveal="draw" aria-hidden="true">
          <GemRoof />
        </div>
        <p className="notfound__code annot" aria-hidden="true">
          Sheet not found
        </p>
        <h1 className="h1 page-title">
          <span className="ln">
            <span>We couldn’t find that property or page.</span>
          </span>
        </h1>
        <p className="lede">The link may be from an older preview. All six sample properties are still here.</p>
        <div className="notfound__actions">
          <Link to="/properties" className="button button--light">
            Return to properties <Arrow />
          </Link>
          <Link to="/" className="text-link">
            Go to the homepage
          </Link>
        </div>
        <h2 className="h3 notfound__sub">Or start with an area</h2>
        <ul className="notfound__areas" role="list">
          {areas.map((a) => (
            <li key={a.slug}>
              <Link to={`/properties?area=${a.slug}`}>
                {a.name} <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
