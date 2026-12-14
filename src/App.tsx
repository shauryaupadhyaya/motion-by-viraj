/* src/App.tsx: the shell every page sits in. Header, main, footer, preloader, curtain and routes. */

import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { config } from "./content/config";
import { LightboxProvider } from "./components/lightbox/Lightbox";
import { NavProvider } from "./components/layout/NavProvider";
import { Preloader } from "./components/layout/Preloader";
import { RouteEffects } from "./components/layout/RouteEffects";
import { SiteFooter } from "./components/layout/SiteFooter";
import { SiteHeader } from "./components/layout/SiteHeader";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PortfolioPage } from "./pages/PortfolioPage";

const TITLES: Record<string, string> = {
  "/": config.brand.fullName + " · Sports photography in Singapore",
  "/portfolio": "Portfolio · " + config.brand.fullName,
  "/about": "About · " + config.brand.fullName,
  "/contact": "Contact · " + config.brand.fullName,
};

function pageFromPath(path: string): string {
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean === "/") return "home";
  return clean.slice(1).split("/")[0];
}

/** Every new page starts at the top, unless the address points at a section. */
function useScrollReset(pathname: string): void {
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.length > 1) {
      const section = document.getElementById(hash.slice(1));
      if (section) {
        section.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname]);
}

function Shell() {
  const location = useLocation();
  const page = pageFromPath(location.pathname);
  useScrollReset(location.pathname);

  useEffect(() => {
    document.title = TITLES[location.pathname] ?? "Not found · " + config.brand.fullName;
  }, [location.pathname]);

  return (
    <>
      <div id="app-shell">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader current={page} />
        <main id="main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <SiteFooter />
      </div>
      <div className="curtain" aria-hidden="true">
        <span className="curtain__word">{config.brand.wordmark}</span>
      </div>
      <RouteEffects route={location.pathname + location.search} />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <NavProvider>
        <LightboxProvider>
          <Preloader />
          <Shell />
        </LightboxProvider>
      </NavProvider>
    </BrowserRouter>
  );
}
