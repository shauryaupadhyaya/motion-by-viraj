/* pages/NotFoundPage.tsx: shown for a wrong address. */

import { Eyebrow, GhostLink } from "../components/ui/Buttons";
import { SplitText } from "../components/ui/SplitText";

export function NotFoundPage() {
  return (
    <section className="contact">
      <Eyebrow>404</Eyebrow>
      <SplitText as="h1" className="contact__title" text="Off the pitch" />
      <div className="contact__row">
        <p className="lead">That page does not exist.</p>
        <GhostLink to="/" label="Back to home" />
      </div>
    </section>
  );
}
