# MOTION by Viraj

A dark, cinematic portfolio site for **MOTION by Viraj**, a Singapore sports photography brand (football, basketball, volleyball).
Planned domain: **motionbyviraj.com** · Instagram: **@motionbyviraj.23**

The site is now a **React + TypeScript app built with Vite**, styled with the project's own CSS plus **Tailwind CSS**.
Nothing is sent to third parties: the font and the 3D library are served from the site itself. Booking is by Instagram
DM only. There is no shop, cart, payment or booking system.

```
index.html, package.json      the app entry and its dependencies
src/                          the app: pages, components, helpers, styles, content
public/                       files served as they are: photos, fonts, favicon, robots.txt, _headers
tools/                        helper scripts (photo prep, content checker, local preview)
dist/                         the built website (made by `npm run build`)
```

Everything the public sees is built from `src/`. `tools/` is for you only.

> **Status: first version with PLACEHOLDER content.** Every photo you see is a clearly labelled placeholder graphic, not a photograph.
> Nothing here is anyone's real work. Replace them with Viraj's own photos before publishing (see section 3).

---

## 1. Look at it on your computer

Open a terminal in this folder and run:

```
npm install     (the first time only)
npm run dev
```

Your browser opens at `http://127.0.0.1:5173`. Edit a file and the page updates by itself. Press Ctrl+C to stop.
Only your computer can see it. You need Node.js (nodejs.org) for this.

To look at the built version instead, run `npm run build`, then `python3 tools/preview.py` (port 8000).
That server serves `dist/`, so rebuild after every change you want to see.

## Moving the site to another computer

The whole website is this one folder, and it has no installs or accounts tied to it. To move it:

1. Copy the **`motion-by-viraj`** folder (or the `motion-by-viraj.zip` made from it) to the other computer: USB drive, AirDrop, or your own personal cloud storage.
2. On the new computer, unzip it anywhere (Desktop or Documents is fine).
3. Get Node.js (nodejs.org), then run `npm install` once and `npm run dev` to view and edit the site.
4. Only the photo helper needs one extra tool (see section 3). Set it up on the new computer the same way.

Keep your **original photos** with you separately: they are deliberately not inside the folder.
Because the folder is the whole site, a second copy is also your backup. Copy it somewhere safe now and then, especially after adding real photos.

## 2. Change the words, links and details

Everything you can edit is in **one file: `src/content/config.ts`**. It is organised in numbered sections with comments.
Text goes between "double quotes". Do not rename the keys:

| Section | What it controls |
|---|---|
| 1. brand | The name, tagline, location |
| 2. instagram | The handle, profile link and the DM link used by every "DM to book" button |
| 3. home | The hero photo, the moving text band, the introduction paragraph |
| 4. sports | The three sports, their accent colours, short lines, and **all photos** |
| portfolio / 5. about | Page headings, About text and portrait |
| 6. contact | Contact heading, "what to put in your DM" list, optional email |
| 7. packages | Hidden until you switch it on (see below) |
| 8. footer | Copyright line |

Keep the quote marks and commas. After editing, run `python3 tools/check_site.py`: it lists missing photo files, missing alt text,
and anything still a placeholder.

**The About text:** the first paragraph only says what is known (Viraj is the photographer behind MOTION, in Singapore, covering
three sports). The second is a bracketed prompt, `[Replace this paragraph ...]`. Replace it with Viraj's own words. Do not add
experience, teams, results or awards unless they are true.

**Packages:** the Packages section stays hidden. To show it you need real details: set `enabled: true` in section 7 and add items
with a real name, price and description. Never put in invented prices.

**Accent colours:** each sport has one (`accent` in section 4). The site-wide colours are at the top of `src/styles/base.css`.

## 3. Replace the placeholders with real photos

Only publish photos Viraj has permission to use. For sport that usually means: his own photos, and, where people are clearly
identifiable (especially anyone under 18), the OK of the player, parent/guardian, club, school or organiser. Remove a photo
promptly if someone asks.

1. **Keep your originals outside this folder**, for example `~/Pictures/football-originals`. The website folder is what you publish;
   do not put full-size originals in it.
2. Set up the one helper it needs, **once** (a private Python environment, so nothing else on your Mac is touched):
   ```
   python3 -m venv ~/motion-venv
   ~/motion-venv/bin/pip install pillow
   ```
3. For each sport run, for example:
   ```
   cd ~/motion-by-viraj
   ~/motion-venv/bin/python tools/prepare_photos.py ~/Pictures/football-originals --sport football
   ```
   It makes three web-sized versions of each photo (large, 1200 px and 800 px wide), **removes hidden camera data including GPS
   location**, saves them in `public/images/football/`, and prints the lines to paste into the config.
4. In `src/content/config.ts`, replace that sport's placeholder photo lines with the printed lines. **Write a real `alt` text for each
   photo**, a plain description for people using screen readers, such as
   `"Striker in a red kit jumps to head the ball past a defender"`. Add `featured: true` to the four you want in the big layout on the home page.
5. Swap the **hero photo** (section 3) and the **About portrait** (section 5, only with Viraj's OK). Delete `placeholder: true` from both.
6. Add `public/assets/img/og-card.jpg` (1200 × 630). It is the picture shown when the site link is shared. Use a photo you may publish.
   (There is no such file yet, so the share card has no picture.)
7. Run `python3 tools/check_site.py` to list missing photo files and missing alt text, then delete the folder
   `public/images/placeholders/` when the real photos are in.

Photo tips: landscape shots suit the hero. A mix of landscape, portrait and square looks best in the gallery. 8 or more per sport is plenty.
The site shows however many you add; the home page uses four per sport.

## 4. Publish to motionbyviraj.com

Nothing here has been published, and no domain has been bought. When you are ready, these are the steps.

**A. Build the site:** run `npm run build`. It writes the finished website into **`dist/`** (a few files plus the photos).

**B. Pick a host (all have a free plan; any of them works):** Cloudflare Pages, Netlify, or GitHub Pages.
Upload the **`dist`** folder and set it as the publish directory. On Netlify and Cloudflare Pages you can drag the folder into the dashboard. Do not upload your originals or `tools/`.
The pages are a single-page app, so a wrong address must return `index.html`: `public/_headers` sets caching, and `public/_redirects`
does that job on Netlify and Cloudflare Pages.

**C. Buy the domain** (about US$10–15 a year) from a domain registrar. Registrars require an adult to hold the account, so a
parent/guardian should own the registrar and hosting accounts. Turn on **domain privacy (WHOIS protection)** so personal
contact details are not published.

**D. Connect them.** In the host's dashboard choose *Add custom domain* → `motionbyviraj.com`, then add the DNS records it shows you at
your registrar (or move the domain's name servers to Cloudflare if you use Cloudflare Pages). Set `www.motionbyviraj.com` to redirect to
`motionbyviraj.com`. HTTPS turns on automatically after a few minutes to a few hours.
*GitHub Pages only:* also add a file named `CNAME` containing `motionbyviraj.com` to `public/`.

**E. After it is live:** put the link in the Instagram bio; open the site on a phone; paste the link into a chat to check the preview card.
If you use a different address than `motionbyviraj.com`, change it in the `<link rel="canonical">` / `og:` tags at the top of each page,
and in `sitemap.xml` and `robots.txt`.

`_headers` (cache and safety settings) is understood by Netlify and Cloudflare Pages. Photos are cached for a day, so a replaced photo
shows up quickly.

**Payments** are arranged separately by a parent; the site has no payment features and publishes no private family details. Keep it that way:
do not add a parent's name, phone or email to `config.js`. The optional `email` field is empty and hidden by default.

## 5. What's inside

```
index.html            page shell: meta tags, the pre-paint motion check, the noscript note
src/main.tsx          starts React
src/App.tsx           header + page + footer, the four routes, the loading panel, the page curtain
src/pages/            HomePage  PortfolioPage  AboutPage  ContactPage  NotFoundPage
src/components/layout/ SiteHeader (with the phone menu), SiteFooter, Preloader, NavProvider (page curtain + SiteLink),
                      RouteEffects (parallax, magnetic buttons, in-page links)
src/components/ui/    buttons, PhotoTile, SplitText (fitted heading + letters), Reveal, FitText, LitWords, Marquee,
                      CtaSection, PackagesSection
src/components/lightbox/ Lightbox.tsx (full-screen photo viewer)
src/hero/             CameraHero.tsx (the drag), mountCamera.ts (three.js scene, loaded only on wide screens), cameraModel.ts
src/content/          config.ts  <- the ONE file you edit        types.ts
src/lib/              ticker.ts (one shared animation loop + scroll state), motion.ts (is motion allowed?),
                      photos.ts (paths + srcset), site.ts (asset paths, nav), dom.ts (small helpers)
src/styles/           index.css loads Tailwind, then base.css (colours, type, reveals), components.css, pages.css
public/images/ the photos the site shows
public/assets/fonts/  Archivo (variable), SIL Open Font License (OFL.txt)
tools/                prepare_photos.py  check_site.py  preview.py  generate_placeholders.py
```

Only `dist/` is published. Keep full-size originals outside this folder; they are never uploaded.

**How the motion works (no animation library):** letters slide up out of masks; photos reveal with a wipe; photos drift at
slightly different speeds while you scroll (parallax) and overlap in staggered columns; the intro paragraph lights up word by word as you
scroll; the sport band follows your scroll direction and leans slightly (capped); on a mouse, a ring cursor says VIEW or DM and the booking
buttons are slightly magnetic; pages wipe in and out. Everything uses transform / opacity / clip-path, reads layout once per frame, and
does nothing off-screen. Scrolling itself is never intercepted or smoothed.

**Comfort and accessibility:**
- If a device is set to *reduce motion*, or the visitor turns **Animations** off (footer button, remembered), the site switches to a calm
  version: nothing moves, nothing is hidden, the sport band becomes a still list. The band also has its own *Pause motion* button.
- No flashing, no autoplay audio, no scroll-hijacking. The full-screen viewer has a big **Close** button, Esc, arrow keys, swipe
  (swipe down to close), and returns focus to the photo you opened.
- Keyboard focus is always visible, there is a "Skip to content" link, text contrast is well above the AA standard, and photos have alt text and set sizes
  (so the page does not jump while they load). Photos below the first screen load lazily.
- Phones get the hamburger menu, a two-column touch gallery, bigger tap targets, and a lighter set of effects (no cursor effects).

## 6. Honest notes

- **Tested in Chrome only** (desktop and phone-sized windows, mouse, keyboard, touch/swipe, reduced motion, no-JavaScript fallback). I could not
  test Safari or Firefox here. Please look at the site once in Safari on an iPhone and in Firefox before launch.
- The site is a single-page app: the first paint needs JavaScript. A visitor without JavaScript sees a short note and an Instagram
  link instead of the portfolio. Search engines run JavaScript, but pre-rendered HTML would be slightly stronger for search ranking.
- The design is not written in Tailwind classes. The look depends on custom type settings, masks and keyframes, so it stays in the
  three CSS files. Tailwind is installed and its utility classes work in any component.
- Placeholder images are abstract graphics, deliberately not photo-like. Layouts will feel different with real photos (especially overlaps, since real photos are busier).
- The "Instagram DM" link uses `ig.me/m/motionbyviraj.23`. It opens a new message to that account on phones and in the browser for people who are logged in.

Font: **Archivo** by the Archivo Project Authors, SIL Open Font License 1.1 (see `public/assets/fonts/OFL.txt`).
