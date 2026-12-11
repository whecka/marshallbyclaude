# The Marshall House — marshallhouse.com

Static rebuild of marshallhouse.com (Era 2 brand), built with [Eleventy](https://www.11ty.dev/) and deployed on Netlify. No framework, one small script, one inlined stylesheet.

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
- `.github/workflows/new-year-rebuild.yml` triggers a Netlify rebuild at 12:10 am on January 1 so the pre-rendered HTML (what Google and link previews read) and the structured data match. It needs a Netlify build hook saved as the `NETLIFY_BUILD_HOOK` repository secret.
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
- **Google Tag Manager** `GTM-KMDCZDQS`, loaded after the page is interactive, with Consent Mode v2 (denied until the visitor accepts). This replaces the Complianz WordPress plugin.
- **Klaviyo** company `YrmiiQ`, footer form `SDAenh`.
- **Mapbox** map on the homepage and Explore Savannah; the library loads only when the map is about to scroll into view. The public token is read from the `MAPBOX_TOKEN` environment variable (set it in Netlify), since GitHub blocks committing it.
- **Tripleseat** event inquiry form (lead form 2791) on /events/.
- **Adobe Fonts** kits `rav2jwb` (Stilson, Craw Modern, Century Old Style, New Atlas) and `miu8lfv` (Rosella, Ohno Fatface, Ambroise, Alternate Gothic). Each kit must list the domains it's used on (including the Netlify preview domain) in Adobe Fonts → Web Projects.

## Going live checklist

1. Add the Netlify site domain(s) to both Adobe Fonts web projects.
2. Ask Olive to allow the new domain/preview domain, and confirm the pill and rooms widget mount.
3. Confirm GTM tags fire (GA4, Bing, PostHog) after accepting cookies.
4. Point marshallhouse.com DNS at Netlify; keep `www` redirecting to the apex.
5. Add the `NETLIFY_BUILD_HOOK` secret for the January 1 rebuild.
