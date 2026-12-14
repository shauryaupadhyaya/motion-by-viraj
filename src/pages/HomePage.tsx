/* pages/HomePage.tsx: the home page.
   Hero, moving band, introduction, the three sports with a staggered photo layout, and a call to action. */

import { useRef, type CSSProperties } from "react";
import { config } from "../content/config";
import type { Sport } from "../content/types";
import { lerp } from "../lib/dom";
import { motion } from "../lib/motion";
import { sized } from "../lib/photos";
import { asset } from "../lib/site";
import { useTicker } from "../hooks/useTicker";
import { CameraHero } from "../hero/CameraHero";
import { useLightbox } from "../components/lightbox/Lightbox";
import { ArrowLink } from "../components/ui/Buttons";
import { CtaSection } from "../components/ui/CtaSection";
import { LitWords } from "../components/ui/LitWords";
import { Marquee } from "../components/ui/Marquee";
import { PhotoTile } from "../components/ui/PhotoTile";
import { ProcessTimeline } from "../components/ui/ProcessTimeline";
import { Reveal } from "../components/ui/Reveal";
import { SplitText } from "../components/ui/SplitText";

const home = config.home;
const sports = config.sports;


/* How the featured photos are split into overlapping columns, per layout letter. */
const LANES: Record<Sport["layout"], number[][]> = {
  a: [[1, 3], [2, 4]],
  b: [[1, 3], [2, 4]],
  c: [[2], [1, 4], [3]],
};
const SPEEDS = [0.07, -0.1, 0.05, -0.08];

/** The four featured photos of one sport, topped up with the first photos so the layout is always full. */
function featuredIndexes(sport: Sport): number[] {
  const picked = sport.photos.map((p, i) => ({ p, i })).filter((x) => x.p.featured);
  if (picked.length < 4) {
    sport.photos.forEach((p, i) => {
      if (picked.length < 4 && !p.featured) picked.push({ p, i });
    });
  }
  return picked.slice(0, 4).map((x) => x.i);
}

function SportSection({ sport }: { sport: Sport }) {
  const open = useLightbox();
  const featured = featuredIndexes(sport);
  const lanes = LANES[sport.layout] ?? LANES.a;

  return (
    <section
      className={`sport sport--${sport.layout}`}
      id={sport.id}
      style={{ "--accent": sport.accent } as CSSProperties}
      aria-labelledby={sport.id + "-title"}
    >
      <div className="sport__head">
        <Reveal as="p" className="sport__num">
          {sport.number}
        </Reveal>
        <SplitText as="h2" className="sport__title" id={sport.id + "-title"} text={sport.name} />
        <Reveal className="sport__meta">
          <p className="sport__blurb">{sport.blurb}</p>
          <ArrowLink
            to={`/portfolio?sport=${sport.id}`}
            text={`${home.seeAllLabel} ${sport.name.toLowerCase()}`}
          />
        </Reveal>
      </div>

      <div className="sport__photos">
        {lanes.map((slots, laneIndex) => (
          <div className={`lane lane--${laneIndex + 1}`} key={laneIndex}>
            {slots.map((slot) => {
              const index = featured[slot - 1];
              if (index === undefined) return null;
              return (
                <div
                  key={slot}
                  className={`sp sp--${slot}`}
                  data-parallax={String(SPEEDS[slot - 1])}
                >
                  <PhotoTile
                    sport={sport}
                    index={index}
                    sizes="(min-width: 900px) 40vw, 90vw"
                    onOpen={() =>
                      open(
                        sport.photos.map((photo, i) => ({ photo, sport, index: i })),
                        index,
                      )
                    }
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The three big rows. A small photo follows the pointer while it is over them. */
function IndexList() {
  const boxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const state = useRef({ x: 0, y: 0, tx: 0, ty: 0, on: false });

  useTicker(() => {
    const box = boxRef.current;
    if (!box || !state.current.on) return;
    const s = state.current;
    s.x = lerp(s.x, s.tx, 0.14);
    s.y = lerp(s.y, s.ty, 0.14);
    box.style.transform = `translate3d(${(s.x + 24).toFixed(1)}px,${(s.y - 90).toFixed(1)}px,0)`;
  });

  return (
    <>
      <div className="preview" ref={boxRef} aria-hidden="true">
        <img alt="" width={800} height={533} ref={imgRef} />
      </div>
      <section className="index" aria-labelledby="index-title">
        <h2 className="eyebrow" id="index-title">
          {home.indexLabel}
        </h2>
        <ul
          className="index__list"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            state.current.tx = e.clientX;
            state.current.ty = e.clientY;
          }}
        >
          {sports.map((s) => (
            <li key={s.id} style={{ "--accent": s.accent } as CSSProperties}>
              <a
                className="index__row"
                href={"#" + s.id}
                data-preview={asset(sized(s.photos[0].src, 800))}
                data-cursor="none"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse" || !motion.enabled || !imgRef.current || !boxRef.current) return;
                  imgRef.current.src = e.currentTarget.getAttribute("data-preview") || "";
                  state.current.on = true;
                  state.current.x = state.current.tx = e.clientX;
                  state.current.y = state.current.ty = e.clientY;
                  boxRef.current.classList.add("is-on");
                  boxRef.current.style.setProperty("--accent", getComputedStyle(e.currentTarget).getPropertyValue("--accent"));
                }}
                onPointerLeave={() => {
                  state.current.on = false;
                  boxRef.current?.classList.remove("is-on");
                }}
              >
                <span className="index__num">{s.number}</span>
                <span className="index__name">{s.name}</span>
                <span className="index__count">{s.photos.length} photos</span>
                <span className="index__arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function HomePage() {
  return (
    <>
      <CameraHero />

      <Marquee words={home.marquee.length ? home.marquee : ["MOTION"]} />

      <section className="intro" aria-labelledby="intro-title">
        <h2 className="eyebrow" id="intro-title">
          {home.introEyebrow}
        </h2>
        <LitWords className="intro__text" text={home.intro} />
      </section>

      <ProcessTimeline />

      <IndexList />

      {sports.map((s) => (
        <SportSection sport={s} key={s.id} />
      ))}

      <CtaSection />
    </>
  );
}
