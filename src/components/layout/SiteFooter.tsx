/* components/layout/SiteFooter.tsx: footer columns, the meta line, and the big word cropped at the bottom. */

import { config } from "../../content/config";
import { NAV } from "../../lib/site";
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
            <SiteLink className="footer__name" to="/">
              {brand.wordmark}
              <sup>{brand.byline}</sup>
            </SiteLink>
            <p className="footer__muted">{[brand.tagline, brand.location].filter(Boolean).join(" · ")}</p>
          </div>
          <nav className="footer__col" aria-label="Footer">
            <p className="footer__label">Explore</p>
            <ul className="footer__nav">
              {NAV.map((n) => (
                <li key={n.page}>
                  <SiteLink to={n.path}>{n.label}</SiteLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer__col">
            <p className="footer__label">Follow</p>
            <a className="footer__ig" href={ig.profileUrl} target="_blank" rel="noopener noreferrer">
              @{ig.handle}
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
            <a className="footer__dm" href={ig.dmUrl} target="_blank" rel="noopener noreferrer">
              {ig.buttonLabel}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="footer__meta">
          <p className="footer__muted">
            © {year} {brand.fullName}. {config.footer.copyright}
          </p>
          <button
            className="motion-switch"
            type="button"
            role="switch"
            aria-checked={on}
            data-motion-switch=""
            disabled={systemReduced}
            onClick={() => motion.toggle()}
          >
            <span className="motion-switch__label">Motion</span>
            <span className="motion-switch__state">{systemReduced ? "Off (your device setting)" : on ? "On" : "Off"}</span>
          </button>
        </div>
      </div>
      <p className="footer__big" aria-hidden="true" data-fit="">
        {brand.wordmark}
      </p>
    </footer>
  );
}
