/* pages/ContactPage.tsx: how to get in touch, and what to put in the message. */

import type { CSSProperties } from "react";
import { config } from "../content/config";
import { DmButton, Eyebrow } from "../components/ui/Buttons";
import { PackagesSection } from "../components/ui/PackagesSection";
import { Reveal } from "../components/ui/Reveal";
import { SplitText } from "../components/ui/SplitText";

const c = config.contact;
const ig = config.instagram;

export function ContactPage() {
  return (
    <>
      <section className="contact">
        <Eyebrow>{c.heading}</Eyebrow>
        <SplitText as="h1" className="contact__title" text={c.big} />
        <div className="contact__row">
          <div className="contact__copy">
            <Reveal as="p" className="lead">
              {c.lead}
            </Reveal>
            <Reveal as="p" className="contact__handle">
              <a href={ig.profileUrl} target="_blank" rel="noopener noreferrer">
                @{ig.handle}
                <span className="sr-only"> on Instagram (opens in a new tab)</span>
              </a>
            </Reveal>
            {c.email ? (
              <p className="contact__mail">
                Email: <a href={"mailto:" + c.email}>{c.email}</a>
              </p>
            ) : null}
          </div>
          <DmButton size="xl" />
        </div>
      </section>

      <section className="block" aria-labelledby="steps-title">
        <h2 className="h-section" id="steps-title">
          {c.stepsHeading}
        </h2>
        <ol className="steps">
          {c.steps.map((step, i) => (
            <Reveal as="li" key={step} delay={i} style={{ "--i": i } as CSSProperties}>
              <span className="steps__n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{step}</span>
            </Reveal>
          ))}
        </ol>
        {c.note ? (
          <Reveal as="p" className="note">
            {c.note}
          </Reveal>
        ) : null}
      </section>

      <PackagesSection />
    </>
  );
}
