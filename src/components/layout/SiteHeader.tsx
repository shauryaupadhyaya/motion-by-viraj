/* components/layout/SiteHeader.tsx: the fixed header, the burger button and the full-screen phone menu. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { config } from "../../content/config";
import { NAV } from "../../lib/site";
import { scroll } from "../../lib/ticker";
import { useTicker } from "../../hooks/useTicker";
import { DmButton } from "../ui/Buttons";
import { RollText } from "../ui/RollText";
import { SiteLink } from "./NavProvider";

const brand = config.brand;
const ig = config.instagram;

export function SiteHeader({ current }: { current: string }) {
  const headerRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const wasScrolled = useRef(false);

  useTicker(() => {
    const isScrolled = scroll.y > 24;
    if (isScrolled === wasScrolled.current) return;
    wasScrolled.current = isScrolled;
    headerRef.current?.classList.toggle("is-scrolled", isScrolled);
  });

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) {
      const first = menuRef.current?.querySelector("a");
      window.setTimeout(() => first?.focus({ preventScroll: true }), 60);
    }
    return () => document.documentElement.classList.remove("menu-open");
  }, [open]);

  /* Escape closes; Tab stays inside the open menu */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const items = [burgerRef.current, ...Array.from(menuRef.current.querySelectorAll<HTMLElement>("a"))].filter(
        (n): n is HTMLElement => !!n,
      );
      const i = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        items[items.length - 1].focus();
      } else if (!e.shiftKey && i === items.length - 1) {
        e.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  /* a wide screen closes the phone menu */
  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      if (window.innerWidth >= 900) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  return (
    <>
      <header className="site-header" id="site-header" ref={headerRef}>
        <SiteLink className="brand" to="/" aria-label={brand.fullName + ", home"} data-cursor="link">
          <span className="brand__mark">{brand.wordmark}</span>
          <span className="brand__by">{brand.byline}</span>
        </SiteLink>
        <nav className="nav" aria-label="Main">
          <ul className="nav__list">
            {NAV.map((n) => (
              <li key={n.page}>
                <SiteLink className="nav__link" to={n.path} aria-current={current === n.page ? "page" : undefined}>
                  <RollText text={n.label} />
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className="btn btn--small btn--solid header__dm"
          href={ig.dmUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="dm"
        >
          <span className="btn__label">{ig.buttonLabel}</span>
          <span className="sr-only"> on Instagram (opens in a new tab)</span>
        </a>
        <button
          className={`burger${open ? " is-open" : ""}`}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          ref={burgerRef}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="burger__bar" aria-hidden="true" />
          <span className="burger__bar" aria-hidden="true" />
          <span className="burger__label" aria-hidden="true" aria-live="polite">
            {open ? "Close" : "Menu"}
          </span>
        </button>
      </header>

      <div className={`menu${open ? " is-open" : ""}`} id="mobile-menu" aria-label="Menu" inert={!open} ref={menuRef}>
        <nav aria-label="Mobile">
          <ul className="menu__list">
            {NAV.map((n, i) => (
              <li key={n.page} style={{ "--i": i } as CSSProperties}>
                <SiteLink
                  className="menu__link"
                  to={n.path}
                  aria-current={current === n.page ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="menu__num" aria-hidden="true">
                    {"0" + (i + 1)}
                  </span>
                  <span className="menu__text">{n.label}</span>
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot">
          <DmButton size="block" />
          <a className="menu__ig" href={ig.profileUrl} target="_blank" rel="noopener noreferrer">
            @{ig.handle}
            <span className="sr-only"> on Instagram (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </>
  );
}
