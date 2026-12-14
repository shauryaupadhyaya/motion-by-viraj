/* components/ui/PhotoTile.tsx: a photo that opens the viewer. The label shows the sport and the number. */

import type { CSSProperties } from "react";
import { pad2 } from "../../lib/dom";
import { aspect, imgAttrs } from "../../lib/photos";
import type { Sport } from "../../content/types";
import { Reveal } from "./Reveal";

type PhotoTileProps = {
  sport: Sport;
  index: number;
  sizes?: string;
  onOpen: () => void;
};

export function PhotoTile({ sport, index, sizes, onOpen }: PhotoTileProps) {
  const photo = sport.photos[index];
  return (
    <button
      className="photo"
      type="button"
      aria-haspopup="dialog"
      data-open=""
      data-cursor="view"
      data-sport={sport.id}
      data-index={index}
      onClick={onOpen}
    >
      <Reveal as="span" kind="mask" className="photo__mask" style={{ "--ar": aspect(photo) } as CSSProperties}>
        <img {...imgAttrs(photo, { sizes })} />
        <span className="photo__label" aria-hidden="true">
          <i className="photo__dot" />
          {sport.name}
          <b>{pad2(index + 1)}</b>
        </span>
      </Reveal>
    </button>
  );
}
