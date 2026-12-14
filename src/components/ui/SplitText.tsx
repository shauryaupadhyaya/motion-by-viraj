/* components/ui/SplitText.tsx: a heading that fits its box exactly and rises in letter by letter.
   Screen readers get one plain label; the moving letters are hidden from them. */

import {
  createElement,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
} from "react";
import { useInView } from "../../hooks/useInView";
import { debounce } from "../../lib/dom";

type SplitTextProps = {
  text: string;
  className?: string;
  as?: ElementType;
  id?: string;
  /** shrink or grow the type so it fills the width (default on) */
  fit?: boolean;
  /** upper limit in px for the fitted size */
  max?: number;
};

function fitToBox(el: HTMLElement, max: number): number {
  const avail = el.clientWidth;
  if (!avail) return 0;
  const wrap = el.firstElementChild as HTMLElement | null;
  if (!wrap) return 0;
  el.style.fontSize = "100px";
  const width = wrap.getBoundingClientRect().width;
  if (!width) return 0;
  const size = Math.min(max, (100 * avail) / width);
  el.style.fontSize = size + "px";
  return size;
}

export function SplitText({ text, className = "", as = "h2", id, fit = true, max = Infinity }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  const target = useCallback(() => ref.current, []);
  useInView(target, () => setShown(true));

  const words = useMemo(() => text.split(" "), [text]);
  const chars = useMemo(() => {
    const total = words.join("").length;
    let n = 0;
    return words.map((word) =>
      word.split("").map((ch) => {
        const i = n++;
        return { ch, i, centre: (i - (total - 1) / 2).toFixed(2) };
      }),
    );
  }, [words]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fit) return;
    const run = () => fitToBox(el, max);
    run();
    const onResize = debounce(run, 120);
    window.addEventListener("resize", onResize);
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) run();
    });
    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
    };
  }, [fit, max, text]);

  return createElement(
    as,
    {
      ref,
      id,
      className: (className + " has-letters" + (shown ? " is-in" : "")).trim(),
      "data-fit": fit ? "" : undefined,
      "data-fit-max": fit && Number.isFinite(max) ? String(max) : undefined,
      "data-letters": "",
      "aria-label": text,
    },
    <span className="letters" aria-hidden="true">
      {words.map((_, wi) => (
        <Fragment key={wi}>
          <span className="lw">
            {chars[wi].map((c) => (
              <span key={c.i} className="ch" style={{ "--i": c.i, "--c": c.centre } as CSSProperties}>
                <span className="ch__i">{c.ch}</span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>,
  );
}
