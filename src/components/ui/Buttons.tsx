/* components/ui/Buttons.tsx: the solid "DM to book" button, the ghost button and the arrow link. */

import type { ReactNode } from "react";
import { config } from "../../content/config";
import { SiteLink } from "../layout/NavProvider";

const ig = config.instagram;

type Size = "small" | "xl" | "block";

function sizeClasses(size?: Size): string {
  if (size === "small") return "btn--small";
  if (size === "xl") return "btn--xl";
  return "";
}

/** Opens a new Instagram message. Booking happens in DMs. */
export function DmButton({ label, size, className = "" }: { label?: string; size?: Size; className?: string }) {
  return (
    <a
      className={`btn btn--solid ${sizeClasses(size)} ${size === "block" ? "btn--block" : ""} ${className}`.trim()}
      href={ig.dmUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-magnetic=""
      data-cursor="dm"
    >
      <span className="btn__label">{label ?? ig.buttonLabel}</span>
      <span className="btn__icon" aria-hidden="true">
        ↗
      </span>
      <span className="sr-only"> on Instagram (opens in a new tab)</span>
    </a>
  );
}

export function GhostLink({ to, label, className = "" }: { to: string; label: string; className?: string }) {
  return (
    <SiteLink className={`btn btn--ghost ${className}`.trim()} to={to} data-magnetic="">
      <span className="btn__label">{label}</span>
      <span className="btn__icon" aria-hidden="true">
        →
      </span>
    </SiteLink>
  );
}

export function ArrowLink({ to, text }: { to: string; text: string }) {
  return (
    <SiteLink className="link-arrow" to={to}>
      <span>{text}</span>
      <span className="link-arrow__a" aria-hidden="true">
        →
      </span>
    </SiteLink>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`.trim()}>{children}</p>;
}
