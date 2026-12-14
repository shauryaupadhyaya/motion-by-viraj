/* components/layout/SiteFooter.tsx: fluid footer with three columns, right-badge, and centered copyright. */

import { config } from "../../content/config";
import { motion } from "../../lib/motion";
import { useMotionEnabled, useMotionSystemReduced } from "../../hooks/useMotion";
import { SiteLink } from "./NavProvider";

const brand = config.brand;
const ig = config.instagram;

export function SiteFooter() {
  const on = useMotionEnabled();
  const systemReduced = useMotionSystemReduced();
  const year = new Date().getFullYear();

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
              <li><a className="footer__ig" href="https://www.instagram.com/motionbyviraj.23/" target="_blank" rel="noopener noreferrer">Instagram<span className="sr-only"> on Instagram (opens in a new tab)</span></a></li>
              <li><a href="https://twitter.com/motionbyviraj" target="_blank" rel="noopener noreferrer">Twitter</a></li>
            </ul>
          </div>
          <div className="footer__col">
            <p className="footer__label">Contact</p>
            <ul className="footer__contact">
              <li>DM to book on Instagram</li>
              <li><a href={ig.dmUrl} target="_blank" rel="noopener noreferrer">{ig.buttonLabel} ↗</a></li>
            </ul>
          </div>
        </div>
        <div className="footer__badge">
          <span aria-hidden="true">W.</span>
          <span>Nominee</span>
        </div>
        <div className="footer__meta">
          <p className="footer__muted">© {year} {brand.fullName}. {config.footer.copyright}</p>
          <button type="button" role="switch" aria-checked={on} data-motion-switch disabled={systemReduced} onClick={() => motion.toggle()}>
            <span>Motion</span> <span>{systemReduced ? "Off (your device setting)" : on ? "On" : "Off"}</span>
          </button>
        </div>
        <p className="footer__big" aria-hidden="true" data-fit="">
          {brand.wordmark}
        </p>
      </div>
    </footer>
  );
}
