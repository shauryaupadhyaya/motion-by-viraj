/* components/layout/NavProvider.tsx: the page-transition curtain, and the link that uses it.
   Leaving: a panel wipes up over the page. Arriving: it wipes away upward.
   It is skipped when motion is off, for new tabs and modified clicks, and it always falls
   back to a normal link, so it can never trap anyone. */

import { createContext, useCallback, useContext, useRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "../../lib/motion";

const NavContext = createContext<(path: string) => void>(() => {});

export function useGo(): (path: string) => void {
  return useContext(NavContext);
}

export function NavProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const leaving = useRef(false);

  const go = useCallback(
    (path: string) => {
      if (leaving.current) return;
      if (!motion.enabled) {
        navigate(path);
        return;
      }
      leaving.current = true;
      const root = document.documentElement;
      root.classList.add("is-leaving");
      window.setTimeout(() => {
        navigate(path);
        root.classList.remove("is-leaving");
        root.classList.add("is-opened");
        window.setTimeout(() => {
          root.classList.remove("is-opened");
          leaving.current = false;
        }, 800);
      }, 520);
    },
    [navigate],
  );

  return <NavContext.Provider value={go}>{children}</NavContext.Provider>;
}

type SiteLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  children?: ReactNode;
};

/** A link to another page of this site. */
export function SiteLink({ to, children, onClick, ...rest }: SiteLinkProps) {
  const go = useGo();
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}
