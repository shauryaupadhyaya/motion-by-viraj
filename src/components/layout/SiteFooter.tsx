/* components/layout/SiteFooter.tsx: footer with three columns and white MOTION text. */

import { SiteLink } from "./NavProvider";
import { ParticleText } from "../ui/ParticleText";

const ig = {
  profileUrl: "https://www.instagram.com/motionbyviraj.23/",
  handle: "motionbyviraj.23",
  dmUrl: "https://ig.me/m/motionbyviraj.23",
  buttonLabel: "DM to book",
};

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer__inner">
        <div className="footer__cols">
          <div className="footer__col">
            <p className="footer__label">Menu</p>
            <nav className="footer__nav" aria-label="Footer menu">
              <ul>
                <li><SiteLink to="/">Work</SiteLink></li>
                <li><SiteLink to="/about">Studio</SiteLink></li>
                <li><SiteLink to="/contact">Contact</SiteLink></li>
              </ul>
            </nav>
          </div>
          <div className="footer__col">
            <p className="footer__label">Follow</p>
            <ul className="footer__social" aria-label="Social links">
              <li>
                <a className="footer__ig" href={ig.profileUrl} target="_blank" rel="noopener noreferrer">
                  @{ig.handle}
                  <span className="sr-only"> on Instagram (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
          <div className="footer__col">
            <p className="footer__label">Contact</p>
            <ul className="footer__contact">
              <li>DM to book on Instagram</li>
              <li>
                <a href={ig.dmUrl} target="_blank" rel="noopener noreferrer">
                  {ig.buttonLabel} ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__meta">
          <span className="footer__muted">All photographs by Viraj unless stated otherwise. Please ask before using them.</span>
        </div>
      </div>

      <ParticleText text="MOTION" />
    </footer>
  );
}