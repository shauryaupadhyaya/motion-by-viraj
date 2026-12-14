/* components/ui/PackagesSection.tsx: only shown when real packages are added to the config. */

import type { CSSProperties } from "react";
import { config } from "../../content/config";
import { Reveal } from "./Reveal";

export function PackagesSection() {
  const p = config.packages;
  if (!p.enabled || !p.items.length) return null;

  return (
    <section className="packages" aria-labelledby="packages-title">
      <h2 id="packages-title" className="h-section">
        {p.heading}
      </h2>
      {p.intro ? <p className="lead">{p.intro}</p> : null}
      <div className="packages__grid">
        {p.items.map((item, i) => (
          <Reveal as="article" key={i} className="package" delay={i} style={{ "--i": i } as CSSProperties}>
            <h3>{item.name ?? ""}</h3>
            {item.price ? <p className="package__price">{item.price}</p> : null}
            {item.description ? <p>{item.description}</p> : null}
            {item.includes?.length ? (
              <ul className="packages__inc">
                {item.includes.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
