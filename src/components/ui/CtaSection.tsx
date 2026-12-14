/* components/ui/CtaSection.tsx: the "DM to book" block at the end of a page. */

import { config } from "../../content/config";
import { DmButton, Eyebrow } from "./Buttons";
import { Reveal } from "./Reveal";
import { SplitText } from "./SplitText";

export function CtaSection() {
  const c = config.contact;
  return (
    <section className="cta" aria-labelledby="cta-title">
      <Eyebrow>Book a shoot</Eyebrow>
      <SplitText as="h2" className="cta__title" id="cta-title" text={c.big} max={112} />
      <div className="cta__row">
        <Reveal as="p" className="cta__lead">
          {c.lead}
        </Reveal>
        <DmButton size="xl" />
      </div>
    </section>
  );
}
