import { Fragment, type CSSProperties } from "react";
import { Link } from "react-router";
import { GemRoof, Seal } from "./Brand";

const promise = ["Your", "Property", "Investment", "Is", "Our", "Commitment"];

export function Footer() {
  return (
    <footer className="site-footer on-dark draft roof-top">
      <div className="wrap site-footer__inner">
        <div className="site-footer__top">
          <p className="site-footer__promise" data-reveal="lines">
            {promise.map((w, i) => (
              <Fragment key={w}>
                <span className="ln" style={{ "--i": i } as CSSProperties}>
                  <span>{w}</span>
                </span>{" "}
              </Fragment>
            ))}
          </p>
          <div className="site-footer__mark" data-reveal="draw" aria-hidden="true">
            <GemRoof />
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Seal size={72} />
            <p>
              <strong>GEMCC3 Brokerage &amp; Realty</strong>
              <br />
              Cagayan de Oro City, Philippines
            </p>
          </div>
          <nav aria-label="Footer" className="site-footer__nav">
            <ul role="list">
              <li>
                <Link to="/properties">Properties</Link>
              </li>
              <li>
                <Link to="/owners">For owners</Link>
              </li>
              <li>
                <Link to="/about">Our story</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
            </ul>
          </nav>
          <div className="site-footer__office">
            <p className="annot">Office · details pending confirmation</p>
            <p>2nd floor, Pauline’s Place, Vamenta Boulevard corner Camia Street, Carmen, Cagayan de Oro City</p>
          </div>
        </div>

        <div className="site-footer__notes">
          <div>
            <p>Private concept · Sample listings and generated property images.</p>
            <p>This preview uses example data. Your inquiry stays on this screen.</p>
            <p>Team and community photographs are shown for internal review, pending client approval.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
