# The Marshall House — marshallhouse.com

Static rebuild of marshallhouse.com (Era 2 brand), built with [Eleventy](https://www.11ty.dev/) and deployed on Cloudflare Workers (static assets). Netlify (`marshall2027.netlify.app`) stays as a standby preview until the move is settled. No framework, one small script, one inlined stylesheet.

```
npm install
npm run dev          # local preview at http://localhost:8080
npm run build        # outputs _site/
ERA=new npm run build   # build as if it were after January 1
```

## Where things live

| What | Where |
|---|---|
| Pages | `src/pages/*.njk` |
| Phone, email, IDs, the **January 1 switch date**, and **renovation messaging** | `src/_data/site.js` |
| FAQ | `src/_data/faq.js` |
| Rooms on the homepage slider | `src/_data/rooms.json` |
| Explore Savannah places (map pins) | `src/_data/destinations.json` |
| Offers & promo codes | `src/_data/offers.json` |
| Nightly entertainment | One JSON file per month in `calendars/`, made from the emailed PDF with `node scripts/calendar.mjs` (see `calendars/README.md`); standing weekly acts in `calendars/overrides.json` |
| Press & awards | `src/_data/press.json` |
| Styles | `src/assets/css/main.css` (inlined into every page at build) |
| Behavior | `src/assets/js/main.js` |
| Brand SVGs (logo, manicules, frames, ornaments) | `src/assets/svg/` |

## The January 1 amenity switch

Breakfast becomes grab-and-go and the wine reception becomes the Evening Tea Social at **midnight, January 1 (Savannah time)**. Both versions of the affected copy and photos are in the pages, wrapped in `{% era "current" %}` / `{% era "new" %}`. Every page checks the visitor's clock, so the switch happens on its own with no deploy. Until then, the December version carries a "Coming January 1" note.

- Preview either version on any page: `?era=current` or `?era=new`.
- `.github/workflows/new-year-rebuild.yml` triggers a Cloudflare rebuild at 12:10 am on January 1 so the pre-rendered HTML (what Google and link previews read) and the structured data match. It needs a Cloudflare Deploy Hook saved as the `CF_DEPLOY_HOOK` repository secret.
- After the switch has happened and settled, the `current` blocks can be deleted.

## Draft copy

New wording written during the rebuild is wrapped in `{% draft "id" %}…{% enddraft %}` and listed in [COPY-REVIEW.md](COPY-REVIEW.md). Add `?copy=review` to any URL to highlight it.

## Renovation messaging (week of January 4)

In `src/_data/site.js`, set `renovation.enabled: true` and paste the approved wording into `headline`, `banner`, `body`, and `bookingNote`. That turns on a slim notice above the header on every page, a section on the homepage directly below the hero, and a note above the booking widget on /rooms/.

## Images

Responsive AVIF + WebP files are generated from the originals in the OneDrive "Website" folder and committed to `src/assets/img`, with a manifest in `src/_data/images.json`. To add or replace one, add it to `SOURCES` in `scripts/images.mjs` and run:

```
ASSETS="/path/to/OneDrive/The Marshall House/Website" npm run images -- slug-name
```

Use it in a page with `{% img "slug-name", "alt text", { sizes: "100vw" } %}`. Images fade in from a blurred placeholder, are lazy-loaded below the fold, and the browser picks the right size.

## Fonts

Headlines use **Stilson** (`stilson` / `stilson-condensed`), falling back to Stilson Display until Stilson is added to an Adobe Fonts kit.

## Third parties (same accounts as the WordPress site)

- **Olive** booking engine: property `ol_pty_VKEo6CksGmXSt7pgsej`. Olive's own settings place the trip pill inside `#brxe-dbfefp` on the homepage (the hero) and the rooms widget right after `main#brx-content` on /rooms/ (clearing that element first, which is how the loading screen disappears). Those IDs come from the old WordPress build; keep them, or ask Olive to update the selectors if they change. Promo links use `/rooms/#/marshall-house-savannah/group?promo=CODE`.
- **Google Tag Manager** `GTM-KMDCZDQS`, loaded after the page is interactive, with Consent Mode v2 (denied until the visitor accepts; a browser Global Privacy Control signal counts as declining). It loads only on marshallhouse.com, so previews don't send test traffic to the live container; add `?gtm=1` to a preview URL to load it for that tab (for GTM Preview). Booking links carry the `book-now` class with `data-section` / `data-title`, which the container's booking-entrance triggers read. This replaces the Complianz WordPress plugin.
- **Klaviyo** company `YrmiiQ`, footer form `SDAenh`.
- **Mapbox** map on the homepage and Explore Savannah; the library loads only when the map is about to scroll into view. The public token is read from the `MAPBOX_TOKEN` environment variable (set it as a build variable in Cloudflare, and in Netlify while it remains a standby), since GitHub blocks committing it.
- **Tripleseat** event inquiry form (lead form 2791) on /events/.
- **Adobe Fonts** kits `rav2jwb` (Stilson, Craw Modern, Century Old Style, New Atlas) and `miu8lfv` (Rosella, Ohno Fatface, Ambroise, Alternate Gothic). Each kit must list the domains it's used on (including the workers.dev and Netlify preview domains) in Adobe Fonts → Web Projects.

## Hosting (Cloudflare Workers)

- `wrangler.jsonc` names the Worker (`marshallhouse`) and serves `_site` as static assets, with `404.html` for unknown pages and automatic trailing slashes.
- Redirects live in `src/pages/redirects.njk` (built to `_redirects`), including old WordPress photo URLs that other services still link to. Headers live in `src/static/_headers`. Cloudflare and Netlify both read these two files.
- Builds run in Savannah time (`TZ=America/New_York` in the build script) and Node 22 (`.node-version`).
- Cloudflare build settings: build command `npm run build`, deploy command `npx wrangler deploy`, build variable `MAPBOX_TOKEN`.

## Going live checklist

See the project doc *Marshall House — Cloudflare migration* for the full cutover steps.
