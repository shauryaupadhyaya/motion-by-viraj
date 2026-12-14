/* components/ui/LitWords.tsx: a paragraph whose words light up one by one as it moves up the screen. */

import { Fragment, useEffect, useRef } from "react";
import { clamp } from "../../lib/dom";
import { motion } from "../../lib/motion";
import { scroll } from "../../lib/ticker";
import { useTicker } from "../../hooks/useTicker";

export function LitWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const frameRef = useRef<(() => void) | null>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useTicker(() => frameRef.current?.());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".w"));
    if (!motion.enabled) {
      spans.forEach((s) => s.classList.add("is-lit"));
      return;
    }
    let lit = -1;
    let on = false;
    const io = new IntersectionObserver(
      (entries) => {
        on = entries[0].isIntersecting;
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    io.observe(el);

    const off = motion.subscribe(() => {
      if (motion.enabled) return;
      spans.forEach((s) => s.classList.add("is-lit"));
      lit = spans.length;
    });

    frameRef.current = () => {
      if (!on || !motion.enabled) return;
      const rect = el.getBoundingClientRect();
      const vh = scroll.vh;
      /* the words light up as the paragraph moves from the lower to the upper part of the screen */
      const p = clamp((vh * 0.88 - rect.top) / (vh * 0.5 + rect.height * 0.6), 0, 1);
      const n = Math.round(p * spans.length);
      if (n === lit) return;
      for (let k = 0; k < spans.length; k++) spans[k].classList.toggle("is-lit", k < n);
      lit = n;
    };

    return () => {
      io.disconnect();
      off();
      frameRef.current = null;
    };
  }, []);

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">{w}</span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </p>
  );
}
