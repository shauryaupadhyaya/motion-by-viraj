/* components/layout/Preloader.tsx: the loading panel. It counts up and the page fades in behind it. */

import { useEffect, useState } from "react";

export function Preloader() {
  const [value, setValue] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let n = 0;
    let done: ReturnType<typeof setTimeout> | undefined;
    const tick = window.setInterval(() => {
      n = Math.min(100, n + Math.round(Math.random() * 10 + 4));
      setValue(n);
      if (n >= 100) {
        window.clearInterval(tick);
        done = window.setTimeout(() => setHidden(true), 300);
      }
    }, 110);
    return () => {
      window.clearInterval(tick);
      if (done) window.clearTimeout(done);
    };
  }, []);

  return (
    <div className={`preloader${hidden ? " is-hidden" : ""}`} aria-live="polite" aria-busy={!hidden}>
      <div className="preloader__content">
        <span className="preloader__label">Loading</span>
        <span className="preloader__value">{value}%</span>
      </div>
    </div>
  );
}
