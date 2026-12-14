/* pages/PortfolioPage.tsx: every photo, with sport filters.
   The grid is a masonry: each tile spans as many 4px rows as its photo is tall, so nothing jumps
   while the images load. Changing filter shuffles the tiles with a smooth move (FLIP). */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import { config } from "../content/config";
import type { PhotoRef } from "../content/types";
import { aspect } from "../lib/photos";
import { allPhotos, sportById } from "../lib/photos";
import { motion } from "../lib/motion";
import { useLightbox } from "../components/lightbox/Lightbox";
import { CtaSection } from "../components/ui/CtaSection";
import { PhotoTile } from "../components/ui/PhotoTile";
import { SplitText } from "../components/ui/SplitText";
import { Reveal } from "../components/ui/Reveal";

const ROW = 4; // must match grid-auto-rows in pages.css
const photos = allPhotos();
const total = photos.length;
const p = config.portfolio;

function visibleFor(filter: string): PhotoRef[] {
  return filter === "all" ? photos : photos.filter((x) => x.sport.id === filter);
}

export function PortfolioPage() {
  const [params, setParams] = useSearchParams();
  const wanted = params.get("sport");
  const start = sportById(wanted) ? (wanted as string) : "all";
  const [filter, setFilter] = useState(start);
  const [announcement, setAnnouncement] = useState("");
  const gridRef = useRef<HTMLUListElement>(null);
  const beforeRects = useRef<Map<HTMLElement, DOMRect> | null>(null);
  const previousFilter = useRef(filter);
  const open = useLightbox();

  /* masonry: measure the columns, then give every tile the right height in 4px rows */
  const layout = () => {
    const grid = gridRef.current;
    if (!grid) return;
    const cs = getComputedStyle(grid);
    const cols = cs.gridTemplateColumns.split(" ").length;
    const gap = parseFloat(cs.columnGap) || 0;
    const colW = (grid.clientWidth - gap * (cols - 1)) / cols;
    grid.querySelectorAll<HTMLElement>(".g-item").forEach((item) => {
      if (item.hidden) return;
      const ar = item.style.getPropertyValue("--ar").split("/");
      const height = colW * (parseFloat(ar[1]) / parseFloat(ar[0]));
      item.style.gridRowEnd = "span " + Math.ceil((height + gap) / ROW);
    });
  };

  useEffect(() => {
    layout();
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(layout);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* FLIP: tiles that stay glide from their old spot to the new one; new tiles fade up */
  useLayoutEffect(() => {
    layout();
    const grid = gridRef.current;
    const before = beforeRects.current;
    const showing = visibleFor(filter);
    setAnnouncement(
      "Showing " + showing.length + " " + (filter === "all" ? "" : sportById(filter)!.name.toLowerCase() + " ") +
        "photo" + (showing.length === 1 ? "" : "s"),
    );
    beforeRects.current = null;
    const previous = previousFilter.current;
    previousFilter.current = filter;
    if (!grid || !before || !motion.enabled || typeof grid.animate !== "function") return;

    let k = 0;
    grid.querySelectorAll<HTMLElement>(".g-item").forEach((item) => {
      if (item.hidden) return;
      const wasHidden = previous !== "all" && item.dataset.sport !== previous;
      const old = before.get(item);
      if (wasHidden) {
        item.animate(
          [
            { opacity: 0, transform: "translate3d(0,26px,0)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 520, delay: Math.min(k++, 10) * 40, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
        );
      } else if (old) {
        const now = item.getBoundingClientRect();
        const dx = old.left - now.left;
        const dy = old.top - now.top;
        if (dx || dy) {
          item.animate([{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: "none" }], {
            duration: 650,
            easing: "cubic-bezier(.76,0,.24,1)",
          });
        }
      }
    });
  }, [filter]);

  const change = (id: string) => {
    if (id === filter) return;
    const grid = gridRef.current;
    if (grid && motion.enabled) {
      const map = new Map<HTMLElement, DOMRect>();
      grid.querySelectorAll<HTMLElement>(".g-item").forEach((item) => {
        if (!item.hidden) map.set(item, item.getBoundingClientRect());
      });
      beforeRects.current = map;
    }
    setFilter(id);
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("sport");
    else next.set("sport", id);
    setParams(next, { replace: true });
  };

  const openPhoto = (sport: (typeof config.sports)[number], index: number) => {
    const list = visibleFor(filter);
    const at = list.findIndex((x) => x.sport.id === sport.id && x.index === index);
    open(
      list.map((x) => ({ photo: x.photo, sport: x.sport, index: x.index })),
      Math.max(0, at),
    );
  };

  return (
    <>
      <section className="page-hero">
        <SplitText as="h1" className="page-hero__title" text={p.heading} />
        {p.lead ? (
          <Reveal as="p" className="page-hero__lead">
            {p.lead}
          </Reveal>
        ) : null}
      </section>

      <section className="filters" aria-label="Portfolio filters">
        <div className="filters__inner" role="group" aria-label="Filter photos by sport">
          <button
            className="chip"
            type="button"
            data-filter="all"
            aria-pressed={filter === "all"}
            style={{ "--accent": "#ffffff" } as CSSProperties}
            onClick={() => change("all")}
          >
            <i className="chip__dot" aria-hidden="true" />
            <span className="chip__label">{p.allLabel}</span>
            <span className="chip__count">{total}</span>
          </button>
          {config.sports.map((s) => (
            <button
              key={s.id}
              className="chip"
              type="button"
              data-filter={s.id}
              aria-pressed={filter === s.id}
              style={{ "--accent": s.accent } as CSSProperties}
              onClick={() => change(s.id)}
            >
              <i className="chip__dot" aria-hidden="true" />
              <span className="chip__label">{s.name}</span>
              <span className="chip__count">{s.photos.length}</span>
            </button>
          ))}
        </div>
      </section>

      <p className="sr-only" id="gallery-status" aria-live="polite">
        {announcement}
      </p>

      <section className="gallery-wrap">
        <ul className="gallery" id="gallery" ref={gridRef}>
          {photos.map((item, n) => (
            <li
              key={item.sport.id + "-" + item.index}
              className="g-item"
              data-sport={item.sport.id}
              data-n={n}
              hidden={filter !== "all" && item.sport.id !== filter}
              style={{ "--accent": item.sport.accent, "--ar": aspect(item.photo) } as CSSProperties}
            >
              <PhotoTile
                sport={item.sport}
                index={item.index}
                sizes="(min-width: 1100px) 33vw, 50vw"
                onOpen={() => openPhoto(item.sport, item.index)}
              />
            </li>
          ))}
        </ul>
      </section>

      <CtaSection />
    </>
  );
}
