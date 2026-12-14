/* hero/CameraHero.tsx: the home page hero.
   Brand word on the left, one interactive camera on the right.
   Drag the stage to turn the camera; it also drifts slowly by itself and turns with the scroll.
   Drag left or right as far as you like, in both directions. Click it to open the gallery.

   three.js is used on screens 900 px and wider. Smaller screens, and browsers without WebGL,
   keep the CSS camera; the drag still works there through --spin-deg and --scatter. */

import { useEffect, useRef, type CSSProperties } from "react";
import { config } from "../content/config";
import { motion } from "../lib/motion";
import { asset } from "../lib/site";
import { useTicker } from "../hooks/useTicker";
import { DmButton, GhostLink } from "../components/ui/Buttons";
import { SiteLink } from "../components/layout/NavProvider";

const brand = config.brand;
const home = config.home;

const RAD_PER_PX = (2 * Math.PI) / 480; // 480 px of drag is one full turn
const AUTO = (2 * Math.PI) / 150; // one slow turn in two and a half minutes
const SCROLL = 0.0022; // extra radians for each pixel scrolled

/* [photo index, left %, top %, base angle, side sway, spread px, rise px, tilt deg]
   The photos fan out only when the back of the camera faces you. */
const PEEKS: Array<[number, number, number, number, number, number, number, number]> = [
  [0, 40, 47, -6, 1.1, -92, -34, -16],
  [1, 45, 61, 5, 1.6, -58, 66, 12],
  [2, 62, 46, 7, -0.9, 104, -26, 18],
];

/** 0 at the front, 1 at the back, back to 0 after a full turn. */
function backness(a: number): number {
  const b = (1 - Math.cos(a)) * 0.5;
  return b * b;
}

export function CameraHero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  const spin = useRef(0);
  const target = useRef(0);
  const dragging = useRef(false);
  const moved = useRef(0);
  const startX = useRef(0);
  const startY = useRef(0);
  const base = useRef(0);
  const shown = useRef(0);
  const running = useRef(true);
  const swallowClick = useRef(false);
  const onTurn = useRef<((angle: number) => void) | null>(null);

  /* ---------- turn ---------- */
  useTicker((dtMs) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!running.current || document.hidden) return;

    const dt = Math.min(0.05, dtMs / 1000);
    if (!dragging.current && motion.enabled) {
      const auto = AUTO * dt;
      spin.current += auto;
      target.current += auto;
    }
    spin.current += (target.current - spin.current) * Math.min(1, dt * 12);

    if (Math.abs(spin.current - shown.current) <= 0.0004) return;
    shown.current = spin.current;
    const s = spin.current;
    stage.style.setProperty("--spin-deg", ((s * 180) / Math.PI).toFixed(1));
    stage.style.setProperty("--scatter", backness(s).toFixed(3));
    stage.style.setProperty("--drift", Math.sin(s).toFixed(3));
    onTurn.current?.(s);
  });

  /* scroll turns it as well */
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = (y - lastScrollY) * SCROLL;
      lastScrollY = y;
      spin.current += delta;
      target.current += delta;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* drag: limited to the stage, but the move and up listeners sit on the window */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const down = (e: PointerEvent) => {
      if (e.button > 0) return;
      dragging.current = true;
      moved.current = 0;
      startX.current = e.clientX;
      startY.current = e.clientY;
      base.current = spin.current;
      stage.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - startX.current;
      moved.current = Math.max(moved.current, Math.abs(dx) + Math.abs(e.clientY - startY.current));
      target.current = base.current + dx * RAD_PER_PX;
    };
    const release = () => {
      if (!dragging.current) return;
      dragging.current = false;
      stage.classList.remove("is-dragging");
      /* a drag must not open the gallery: the click that follows it is dropped once */
      swallowClick.current = moved.current > 8;
      if (swallowClick.current) window.setTimeout(() => (swallowClick.current = false), 250);
    };

    stage.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    const io = new IntersectionObserver((entries) => (running.current = entries[0].isIntersecting), {
      rootMargin: "80px 0px 80px 0px",
    });
    io.observe(stage);

    return () => {
      stage.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      io.disconnect();
    };
  }, []);

  /* ---------- the 3D model (wide screens only) ---------- */
  useEffect(() => {
    const stage = stageRef.current;
    const host = hostRef.current;
    if (!stage || !host || window.innerWidth < 900) return;

    let alive = true;
    let scene: { turn: (angle: number) => void; dispose: () => void } | null = null;

    import("./mountCamera")
      .then(({ mountCamera }) => {
        if (!alive) return;
        scene = mountCamera(host, stage);
        /* the drag loop in this component tells the model its angle */
        if (scene) onTurn.current = scene.turn;
      })
      .catch(() => {
        /* keep the CSS camera */
      });

    return () => {
      alive = false;
      scene?.dispose();
      scene = null;
      onTurn.current = null;
    };
  }, []);


  return (
    <section className="hero" data-hero="" aria-labelledby="hero-title">
      <div className="hero__grid">
        <div className="hero__text">
          <p className="hero__kicker">{[brand.tagline, brand.location].filter(Boolean).join(" · ")}</p>
          <h1 className="hero__title" id="hero-title">
            <span className="hero__display">{home.heroWord}</span>
            {home.heroLine ? <span className="hero__tagline">{home.heroLine}</span> : null}
          </h1>
          <p className="hero__lead">{home.heroSub}</p>
          <div className="hero__ctas">
            <GhostLink to="/portfolio" label={home.heroPrimaryLabel} />
            <DmButton />
          </div>
        </div>

        <div className="hero__visual">
          <div className="hero__stage" data-hero-stage="" ref={stageRef}>
            <div className="hero__glow" />
            <div className="hero__peeks" aria-hidden="true">
              {PEEKS.map((p) => {
                const src = home.heroOrbit[p[0]];
                if (!src) return null;
                return (
                  <div
                    key={p[0]}
                    className="hero__peek"
                    style={
                      {
                        "--l": p[1] + "%",
                        "--t": p[2] + "%",
                        "--rot": p[3] + "deg",
                        "--kx": p[4],
                        "--spread": p[5] + "px",
                        "--rise": p[6] + "px",
                        "--tilt": p[7] + "deg",
                      } as CSSProperties
                    }
                  >
                    <img src={asset(src)} alt="" loading="eager" decoding="async" draggable={false} />
                  </div>
                );
              })}
            </div>

            {/* the CSS camera: used while the 3D one loads, on phones, or when WebGL is unavailable */}
            <div className="cam" aria-hidden="true">
              <div className="cam__body">
                <span className="cam__hump" />
                <span className="cam__dial" />
                <span className="cam__flash" />
                <div className="cam__lens">
                  <span className="cam__glint" />
                  <span className="cam__glass" />
                  <span className="cam__inner" aria-hidden="true" />
                </div>
                <span className="cam__label">motion</span>
              </div>
            </div>

            <div className="cam3d" data-cam3d="" aria-hidden="true" ref={hostRef} />

            <SiteLink
              className="hero__camlink"
              to="/portfolio"
              draggable={false}
              aria-label="Open the gallery"
              onClick={(e) => {
                if (!swallowClick.current) return;
                swallowClick.current = false;
                e.preventDefault();
                e.stopPropagation();
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
