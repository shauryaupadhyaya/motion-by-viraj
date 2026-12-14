/* types for the site content.
   Everything the site shows comes from config.ts, which follows these shapes. */

export type SportId = string;

export interface Photo {
  src: string;
  alt: string;
  w: number;
  h: number;
  featured?: boolean;
  placeholder?: boolean;
}

export interface Sport {
  id: string;
  number: string;
  name: string;
  accent: string;
  blurb: string;
  layout: "a" | "b" | "c";
  photos: Photo[];
}

export interface SiteConfig {
  brand: {
    wordmark: string;
    byline: string;
    fullName: string;
    tagline: string;
    location: string;
  };
  instagram: {
    handle: string;
    profileUrl: string;
    dmUrl: string;
    buttonLabel: string;
  };
  home: {
    heroWord: string;
    heroLine: string;
    heroSub: string;
    heroPrimaryLabel: string;
    heroOrbit: string[];
    marquee: string[];
    introEyebrow: string;
    intro: string;
    indexLabel: string;
    seeAllLabel: string;
  };
  sports: Sport[];
  portfolio: {
    heading: string;
    lead: string;
    allLabel: string;
  };
  about: {
    heading: string;
    portrait: Photo;
    paragraphs: string[];
    shootHeading: string;
    bookHeading: string;
    bookText: string;
  };
  contact: {
    heading: string;
    big: string;
    lead: string;
    stepsHeading: string;
    steps: string[];
    note: string;
    email: string;
  };
  packages: {
    enabled: boolean;
    heading: string;
    intro: string;
    items: Package[];
  };
  footer: {
    copyright: string;
  };
  useSmallVersions: boolean;
}

export interface Package {
  name?: string;
  price?: string;
  description?: string;
  includes?: string[];
}

/** A photo with the sport it belongs to, in config order. */
export interface PhotoRef {
  photo: Photo;
  sport: Sport;
  index: number;
}
