/* lib/site.ts: where the files are and what the pages are called. */

/** "/" in production, but works under a sub-path too. */
export const ROOT = import.meta.env.BASE_URL;

/** Turn a config path ("images/x.jpg") into a URL the browser can use. */
export function asset(path: string): string {
  return ROOT.replace(/\/$/, "") + "/" + path.replace(/^\//, "");
}

export type PageName = "home" | "portfolio" | "about" | "contact";

export const NAV: Array<{ label: string; page: PageName; path: string }> = [
  { label: "Portfolio", page: "portfolio", path: "/portfolio" },
  { label: "About", page: "about", path: "/about" },
  { label: "Contact", page: "contact", path: "/contact" },
];

export function pathFor(page: PageName): string {
  return page === "home" ? "/" : "/" + page;
}
