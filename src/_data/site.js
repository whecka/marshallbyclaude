// Site-wide settings. Most day-to-day edits happen here or in the other files in src/_data.

// ── The amenity switch ───────────────────────────────────────────────────────
// Grab-and-go breakfast and the Evening Tea Social begin at midnight Savannah time
// on this date. Before it, the site shows the current breakfast and wine reception
// (with a "beginning January 1" note); from it, the new offerings. The browser
// checks the clock on every visit, so the switch happens on its own; a rebuild on
// January 1 (see .github/workflows/new-year-rebuild.yml) also updates the HTML
// that search engines and link previews read.
// Preview either version any time with ?era=current or ?era=new.
const AMENITY_SWITCH = "2027-01-01T00:00:00-05:00";

const buildEra = process.env.ERA || (Date.now() >= Date.parse(AMENITY_SWITCH) ? "new" : "current");

export default {
  name: "The Marshall House",
  tagline: "Historic hospitality in the icon at Savannah's heart",
  description:
    "An icon of Savannah hospitality since 1851, where rich history, a perfect location, and warm Southern guest service come together for a one-of-a-kind stay",
  url: "https://marshallhouse.com",

  phone: "912-644-7896",
  phoneHref: "tel:+19126447896",
  email: "marshallhouse@theindigoroad.com",
  innkeeperEmail: "innkeeper@marshallhouse.com",
  address: "123 E. Broughton Street, Savannah GA",
  addressFull: { street: "123 E. Broughton Street", city: "Savannah", region: "GA", zip: "31401" },
  mapsUrl: "https://maps.app.goo.gl/mvvigsyrWjYXAziv9",
  geo: { lat: 32.0783086, lng: -81.0903888 },
  instagram: "https://www.instagram.com/themarshallhouse/",
  facebook: "https://www.facebook.com/themarshallhouse/",
  parent: "https://www.theindigoroad.com/",
  careers: "https://www.theindigoroad.com/careers/",

  amenityFee: "$40",
  amenitySwitch: AMENITY_SWITCH,
  buildEra,

  // ── Integrations (same accounts as the current site) ──────────────────────
  gtm: "GTM-KMDCZDQS",
  // Tag Manager loads only on these hosts, so test addresses (workers.dev, netlify.app)
  // don't send data to the live container. Add ?gtm=1 to a test URL to load it anyway
  // (for GTM Preview); it stays on for that browser tab.
  productionHosts: ["marshallhouse.com", "www.marshallhouse.com"],
  klaviyoCompany: "YrmiiQ",
  klaviyoForm: "SDAenh",
  olivePropertyId: "ol_pty_VKEo6CksGmXSt7pgsej",
  bookingBase: "/rooms/#/marshall-house-savannah/group",
  // Public Mapbox token (pk.…). Set MAPBOX_TOKEN as a build variable in Cloudflare
  // (Worker → Settings → Builds → Variables) and in Netlify while it remains a standby.
  mapboxToken: process.env.MAPBOX_TOKEN || "",
  tripleseat: { formId: "2791", publicKey: "c44a37ef1ae5c1dbd7dcb99975da784bd6b6c5f2" },
  adobeFontKits: ["rav2jwb", "miu8lfv"],

  // ── Renovation messaging ─────────────────────────────────────────────────
  // Off until the public announcement (week of January 4). Turn on, paste the
  // approved wording, and redeploy. Shows a slim notice on every page, a section
  // on the homepage just below the hero, and a note above the booking widget.
  renovation: {
    enabled: false,
    kicker: "A New Chapter",
    headline: "[Approved headline]",
    banner: "[One-line notice shown at the top of every page]",
    body: "[Approved paragraph about the renovation, what guests can expect during their stay, and the arrival of Luminare.]",
    bookingNote: "[Short note shown above the booking widget so guests know before they book.]",
    link: null, // e.g. { label: "Learn more", href: "/renovation/" }
  },
};
