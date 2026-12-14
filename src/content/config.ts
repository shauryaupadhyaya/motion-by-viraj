/* ==========================================================================
   MOTION by Viraj: the ONE file you edit to change the site.
   --------------------------------------------------------------------------
   Everything you can see (words, photos, links) comes from here.
   Edit, save, and the page reloads. No other file needs to change.

   RULES
   - Keep the quote marks and commas. Text goes between "double quotes".
   - Only use photos Viraj has permission to publish.
   - Do not add prices, clients, reviews, awards or statistics unless they are
     real and agreed.
   - Photo paths start at the website root (the folder with index.html).
   ========================================================================== */

import type { SiteConfig } from "./types";

export const config: SiteConfig = {
  brand: {
    wordmark: "MOTION",
    byline: "by Viraj",
    fullName: "MOTION by Viraj",
    tagline: "Sports photography",
    location: "Singapore",
  },

  instagram: {
    handle: "motionbyviraj.23",
    profileUrl: "https://www.instagram.com/motionbyviraj.23/",
    dmUrl: "https://ig.me/m/motionbyviraj.23",
    buttonLabel: "DM to book",
  },

  home: {
    heroWord: "motionbyviraj",
    heroLine: "sport, held still.",
    heroSub:
      "Sports photography built around the split second: the strike, the save, the celebration. " +
      "Football, basketball and volleyball in Singapore.",
    heroPrimaryLabel: "View portfolio",

    /* The photos that float around the 3D camera. Use 6 to 9 landscape photos. */
    heroOrbit: [
      "images/placeholders/football-03.jpg",
      "images/placeholders/basketball-02.jpg",
      "images/placeholders/volleyball-03.jpg",
      "images/placeholders/football-06.jpg",
      "images/placeholders/basketball-04.jpg",
      "images/placeholders/volleyball-01.jpg",
      "images/placeholders/football-04.jpg",
      "images/placeholders/basketball-08.jpg",
    ],

    marquee: ["FOOTBALL", "BASKETBALL", "VOLLEYBALL", "MOTION BY VIRAJ"],

    introEyebrow: "motion",
    intro:
      "Motion by Viraj is sports photography built around the split second - the strike, the save, the celebration. " +
      "Based in Singapore, covering school games, club matches, tournaments and events.",

    indexLabel: "The work",
    seeAllLabel: "See all",
  },

  sports: [
    {
      id: "football",
      number: "01",
      name: "Football",
      accent: "#1ad167",
      blurb: "The sprint, the tackle and the half-second before the goal.",
      layout: "a",
      photos: [
        { src: "images/football/reyansh xwa.jpeg", alt: "Football players contesting the ball during training", w: 1280, h: 1600, featured: true },
        { src: "images/football/anugya training.jpeg", alt: "Football training session", w: 1280, h: 1600, featured: true },
        { src: "images/placeholders/football-03.jpg", alt: "Placeholder football photo 3. Replace with a real photo.", w: 1600, h: 1067, featured: true },
        { src: "images/placeholders/football-04.jpg", alt: "Placeholder football photo 4. Replace with a real photo.", w: 1500, h: 1500, featured: true },
        { src: "images/football/reyansh training.jpeg", alt: "Football training session", w: 1600, h: 1067 },
        { src: "images/placeholders/football-05.jpg", alt: "Placeholder football photo 5. Replace with a real photo.", w: 1067, h: 1600 },
        { src: "images/placeholders/football-06.jpg", alt: "Placeholder football photo 6. Replace with a real photo.", w: 1600, h: 900 },
        { src: "images/placeholders/football-07.jpg", alt: "Placeholder football photo 7. Replace with a real photo.", w: 1280, h: 1600 },
      ],
    },
    {
      id: "basketball",
      number: "02",
      name: "Basketball",
      accent: "#ff8c1a",
      blurb: "The drive, the jump and the sound of the ball on the hardwood.",
      layout: "b",
      photos: [
        { src: "images/placeholders/basketball-01.jpg", alt: "Placeholder basketball photo 1. Replace with a real photo.", w: 1280, h: 1600, featured: true },
        { src: "images/placeholders/basketball-02.jpg", alt: "Placeholder basketball photo 2. Replace with a real photo.", w: 1600, h: 1067, featured: true },
        { src: "images/placeholders/basketball-03.jpg", alt: "Placeholder basketball photo 3. Replace with a real photo.", w: 1067, h: 1600, featured: true },
        { src: "images/placeholders/basketball-04.jpg", alt: "Placeholder basketball photo 4. Replace with a real photo.", w: 1600, h: 1067, featured: true },
        { src: "images/placeholders/basketball-05.jpg", alt: "Placeholder basketball photo 5. Replace with a real photo.", w: 1500, h: 1500 },
        { src: "images/placeholders/basketball-06.jpg", alt: "Placeholder basketball photo 6. Replace with a real photo.", w: 1280, h: 1600 },
        { src: "images/placeholders/basketball-07.jpg", alt: "Placeholder basketball photo 7. Replace with a real photo.", w: 1600, h: 900 },
        { src: "images/placeholders/basketball-08.jpg", alt: "Placeholder basketball photo 8. Replace with a real photo.", w: 1600, h: 1067 },
      ],
    },
    {
      id: "volleyball",
      number: "03",
      name: "Volleyball",
      accent: "#ffe600",
      blurb: "Serve, set and spike: the height, the timing and the block.",
      layout: "c",
      photos: [
        { src: "images/placeholders/volleyball-01.jpg", alt: "Placeholder volleyball photo 1. Replace with a real photo.", w: 1600, h: 1067, featured: true },
        { src: "images/placeholders/volleyball-02.jpg", alt: "Placeholder volleyball photo 2. Replace with a real photo.", w: 1280, h: 1600, featured: true },
        { src: "images/placeholders/volleyball-03.jpg", alt: "Placeholder volleyball photo 3. Replace with a real photo.", w: 1600, h: 900, featured: true },
        { src: "images/placeholders/volleyball-04.jpg", alt: "Placeholder volleyball photo 4. Replace with a real photo.", w: 1067, h: 1600, featured: true },
        { src: "images/placeholders/volleyball-05.jpg", alt: "Placeholder volleyball photo 5. Replace with a real photo.", w: 1600, h: 1067 },
        { src: "images/placeholders/volleyball-06.jpg", alt: "Placeholder volleyball photo 6. Replace with a real photo.", w: 1500, h: 1500 },
        { src: "images/placeholders/volleyball-07.jpg", alt: "Placeholder volleyball photo 7. Replace with a real photo.", w: 1280, h: 1600 },
        { src: "images/placeholders/volleyball-08.jpg", alt: "Placeholder volleyball photo 8. Replace with a real photo.", w: 1600, h: 1067 },
      ],
    },
  ],

  portfolio: {
    heading: "Portfolio",
    lead: "Football, basketball and volleyball. Pick a sport, tap a photo to see it full screen.",
    allLabel: "All",
  },

  about: {
    heading: "About",
    portrait: {
      src: "images/placeholders/about-portrait.jpg",
      alt: "Placeholder for a portrait of Viraj. Replace with a real photo.",
      w: 1280,
      h: 1600,
      placeholder: true,
    },
    paragraphs: [
      "Viraj is the photographer behind MOTION, a sports photography brand in Singapore covering football, basketball and volleyball.",
      "[Replace this paragraph with Viraj's own words: how he got into photography, what he enjoys about shooting sport, and the moments he looks for. A few honest sentences are enough.]",
    ],
    shootHeading: "What I shoot",
    bookHeading: "Booking",
    bookText: "Booking is done in Instagram DMs. There is no online shop, cart or payment on this website.",
  },

  contact: {
    heading: "Contact",
    big: "DM to book",
    lead: "The quickest way to reach Viraj is a message on Instagram.",
    stepsHeading: "What to put in your DM",
    steps: [
      "The sport, and the date or dates",
      "The venue or location",
      "What you would like photographed (a match, a team, a tournament, individual shots)",
      "How you plan to use the photos",
    ],
    note: "Details about payment are sorted out in the conversation after you get in touch. Nothing is paid on this website.",
    email: "",
  },

  /* Hidden until real packages exist. Set enabled to true AND add real items. */
  packages: {
    enabled: false,
    heading: "Packages",
    intro: "",
    items: [],
  },

  footer: {
    copyright: "All photographs by Viraj unless stated otherwise. Please ask before using them.",
  },

  /* true: the site looks for "NAME-800.jpg" and "NAME-1200.jpg" next to each "NAME.jpg". */
  useSmallVersions: true,
};

/** The three sport photos used in the hero, in the order they appear. */
export const orbitPhotos = config.home.heroOrbit.slice(0, 8);
