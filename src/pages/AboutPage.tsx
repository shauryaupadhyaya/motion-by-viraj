/* pages/AboutPage.tsx: who is behind MOTION, what he shoots, and how booking works. */

import type { CSSProperties } from "react";
import { config } from "../content/config";
import { aspect, imgAttrs } from "../lib/photos";
import { SiteLink } from "../components/layout/NavProvider";
import { CtaSection } from "../components/ui/CtaSection";
import { PackagesSection } from "../components/ui/PackagesSection";
import { Reveal } from "../components/ui/Reveal";
import { SplitText } from "../components/ui/SplitText";

const a = config.about;

export function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <SplitText as="h1" className="page-hero__title" text={a.heading} />
      </section>

      <section className="about">
        <figure className="about__photo" data-parallax="-0.05">
          <Reveal kind="mask" className="about__frame" style={{ "--ar": aspect(a.portrait) } as CSSProperties}>
            <img {...imgAttrs(a.portrait, { eager: true, sizes: "(min-width: 900px) 40vw, 90vw" })} />
          </Reveal>
        </figure>
        <div className="about__text">
          {a.paragraphs.map((text, i) => (
            <Reveal as="p" key={i} delay={i} className={i === 0 ? "about__lead" : ""}>
              {text}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="shoot-title">
        <h2 className="h-section" id="shoot-title">
          {a.shootHeading}
        </h2>
        <ul className="shoot">
          {config.sports.map((s) => (
            <li key={s.id} style={{ "--accent": s.accent } as CSSProperties}>
              <SiteLink to={`/portfolio?sport=${s.id}`}>
                <span className="shoot__num">{s.number}</span>
                <span className="shoot__name">{s.name}</span>
                <span className="shoot__blurb">{s.blurb}</span>
                <span className="shoot__arrow" aria-hidden="true">
                  →
                </span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="block block--narrow" aria-labelledby="book-title">
        <h2 className="h-section" id="book-title">
          {a.bookHeading}
        </h2>
        <Reveal as="p" className="lead">
          {a.bookText}
        </Reveal>
      </section>

      <PackagesSection />
      <CtaSection />
    </>
  );
}
