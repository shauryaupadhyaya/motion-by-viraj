/* components/ui/Marquee.tsx: the moving text band. It drifts, it leans with the scroll speed,
   and it slows down when the pointer is over it. A button stops it. */

import { Fragment, useEffect, useRef } from "react";
import { config } from "../../content/config";
import { clamp, lerp } from "../../lib/dom";
import { motion } from "../../lib/motion";
import { scroll } from "../../lib/ticker";
import { useTicker } from "../../hooks/useTicker";
import { useMotionEnabled, useMotionSystemReduced } from "../../hooks/useMotion";

function accentFor(word: string): string {
  const match = config.sports.find((s) => s.name.toUpperCase() === word.toUpperCase());
  return match ? match.accent : "#ffffff";
}

function Group({ words }: { words: string[] }) {
  return (
    <div className="marquee__group">
      {words.map((w, i) => (
        <Fragment key={w + i}>
          <span className={`marquee__word ${i % 2 ? "is-outline" : "is-solid"}`}>{w}</span>
          <span className="marquee__dot" style={{ background: accentFor(w) }} />
        </Fragment>
      ))}
    </div>
  );
}

export function Marquee({ words }: { words: string[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const state = useRef({ pos: 0, dirS: 1, skew: 0, hover: false, visible: true, gw: 0 });
  const motionOn = useMotionEnabled();
  const systemReduced = useMotionSystemReduced();

  useTicker((dt) => {
    const track = trackRef.current;
    const group = track?.firstElementChild as HTMLElement | null;
    if (!track || !group) return;
    if (!motion.enabled) {
      track.style.transform = "";
      return;
    }
    const s = state.current;
    if (!s.gw) s.gw = group.getBoundingClientRect().width;
    if (!s.visible || !s.gw) return;
    s.dirS = lerp(s.dirS, scroll.dir, 0.05);
    const step = (0.135 + Math.min(Math.abs(scroll.vy), 40) * 0.0975) * dt * (s.hover ? 0.25 : 1);
    s.pos -= step * s.dirS;
    if (s.pos <= -s.gw) s.pos += s.gw;
    if (s.pos > 0) s.pos -= s.gw;
    s.skew = lerp(s.skew, clamp(scroll.vy * 0.18, -5, 5), 0.12);
    track.style.transform = `translate3d(${s.pos.toFixed(1)}px,0,0) skewX(${(-s.skew).toFixed(2)}deg)`;
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const s = state.current;
    const measure = () => {
      const group = trackRef.current?.firstElementChild as HTMLElement | null;
      if (group) s.gw = group.getBoundingClientRect().width;
    };
    measure();
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(measure);
    const enter = () => (s.hover = true);
    const leave = () => (s.hover = false);
    section.addEventListener("pointerenter", enter);
    section.addEventListener("pointerleave", leave);
    const io = new IntersectionObserver((e) => (s.visible = e[0].isIntersecting));
    io.observe(section);
    return () => {
      window.removeEventListener("resize", onResize);
      section.removeEventListener("pointerenter", enter);
      section.removeEventListener("pointerleave", leave);
      io.disconnect();
    };
  }, []);

  return (
    <section className="marquee" aria-label="Sports covered" ref={sectionRef}>
      <ul className="sr-only">
        {words.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
      <div className="marquee__window">
        <div className="marquee__track" aria-hidden="true" ref={trackRef}>
          <Group words={words} />
          <Group words={words} />
        </div>
      </div>
      <div className="marquee__bar">
        <button
          className="marquee__toggle"
          type="button"
          aria-pressed={!motionOn}
          hidden={systemReduced}
          onClick={() => motion.toggle()}
        >
          {motionOn ? "Pause motion" : "Play motion"}
        </button>
      </div>
    </section>
  );
}
