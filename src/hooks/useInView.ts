/* hooks/useInView.ts: call back once when an element first comes into view.
   The caller says which element to watch, because a fully clipped (masked) element
   is reported as not visible; its unclipped parent must be watched instead. */

import { useEffect } from "react";

export function useInView(
  getTarget: () => Element | null,
  onEnter: () => void,
  opts: { margin?: string; threshold?: number } = {},
): void {
  useEffect(() => {
    const node = getTarget();
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      onEnter();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        onEnter();
      },
      { rootMargin: opts.margin ?? "0px 0px -8% 0px", threshold: opts.threshold ?? 0.12 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [getTarget, onEnter, opts.margin, opts.threshold]);
}
