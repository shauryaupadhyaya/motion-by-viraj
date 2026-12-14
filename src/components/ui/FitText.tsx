/* components/ui/FitText.tsx: one line of type that is resized to fill its box, whatever the screen.
   Used by the big word at the bottom of the footer. */

import { createElement, useEffect, useRef, type ElementType } from "react";
import { debounce } from "../../lib/dom";

type FitTextProps = {
  text: string;
  className?: string;
  as?: ElementType;
  max?: number;
};

export function FitText({ text, className = "", as = "p", max = Infinity }: FitTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const run = () => {
      const avail = el.clientWidth;
      if (!avail) return;
      el.style.fontSize = "100px";
      const range = document.createRange();
      range.selectNodeContents(el);
      const width = range.getBoundingClientRect().width;
      if (!width) return;
      el.style.fontSize = Math.min(max, (100 * avail) / width) + "px";
    };
    run();
    const onResize = debounce(run, 120);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(run);
    return () => window.removeEventListener("resize", onResize);
  }, [max, text]);

  return createElement(as, { ref, className, "data-fit": "" }, text);
}
