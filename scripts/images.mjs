// Responsive image pipeline.
// Reads originals from the asset folder (default: the staged OneDrive "Website" folder),
// writes AVIF + WebP at several widths into src/assets/img, and a manifest that the
// {% img %} shortcode uses for width/height, srcset and a tiny blurred placeholder.
//
//   node scripts/images.mjs                 # process anything missing
//   node scripts/images.mjs --force         # re-encode everything
//   ASSETS=/path/to/Website node scripts/images.mjs
//
// Generated files are committed, so Netlify builds never need the originals.

import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const ASSETS = process.env.ASSETS || "/mnt/user-data/uploads/Website";
const OUT = path.join(ROOT, "src/assets/img");
const MANIFEST = path.join(ROOT, "src/_data/images.json");
const FORCE = process.argv.includes("--force");
sharp.concurrency(2);

// slug: [source path relative to ASSETS, max display width class]
// classes: hero (to 2400), wide (to 1800), half (to 1400), card (to 1000), thumb (to 320)
const P = "Photography";
const W = `${P}/0 Wild`;
const S = `${P}/6 Savannah`;
const R = "Photography Rebuild/Rooms";
export const SOURCES = {
  // homepage hero
  "exterior-11": [`${W}/Exterior/Exterior 11.webp`, "hero"],
  "lobby-4": [`${W}/Lobby/Lobby 4.webp`, "hero"],
  "savannah-skyline": [`${S}/tyler-edic-xP1ySp_Nnjo-unsplash.webp`, "hero"],
  // then & now
  "history-1879": [`${P}/4 History/1879 fine.webp`, "half"],
  "history-1875": [`${P}/4 History/1875 alt.webp`, "half"],
  "history-gilbert": [`${P}/4 History/Gilbert.webp`, "half"],
  "history-letter": [`${P}/4 History/letter.webp`, "card"],
  "exterior-6": [`${W}/Exterior/Exterior 6.webp`, "half"],
  "exterior-7": [`${W}/Exterior/Exterior 7.webp`, "wide"],
  "exterior-8": [`${W}/Exterior/Exterior 8.webp`, "wide"],
  "exterior-14": [`${W}/Exterior/Exterior 14.webp`, "hero"],
  "mary-marshall-portrait": [`${W}/Lobby/Mary Marshall Portrait.webp`, "card"],
  // rooms (from the full-resolution originals)
  "room-balcony-king": [`${R}/Balcony King/2.jpg`, "wide"],
  "room-mary-marshall-suite": [`${R}/The Mary Marshall Suite/9.jpg`, "wide"],
  "room-luxury-king-suite": [`${R}/Luxury King Suite/3.jpg`, "wide"],
  "room-superior-king": [`${R}/Superior King/2.jpg`, "wide"],
  "room-classic-king": [`${R}/Classic King/1.jpg`, "wide"],
  "room-double-queen": [`${R}/Double Queen/1.jpg`, "wide"],
  "room-classic-queen": [`${R}/Classic Queen/2.jpg`, "wide"],
  "room-petite-queen": [`${R}/Petite Queen/1.jpg`, "wide"],
  "room-full-bed": [`${R}/Full Bed/2.jpg`, "wide"],
  "room-accessible-king": [`${R}/Accessible King/1.jpg`, "wide"],
  "balcony-king-veranda": [`${R}/Balcony King/4.jpg`, "card"],
  // amenities
  "social-wine": [`${P}/3 Amenities/MH 5-8-25 -16.webp`, "half"],
  "breakfast-buffet": [`${P}/3 Amenities/MH-Breakfast-6.webp`, "half"],
  "breakfast-table": [`${P}/3 Amenities/Breakfast-14.webp`, "half"],
  "breakfast-atrium": [`${P}/3 Amenities/SED00359.jpg`, "half"],
  "breakfast-coffee": [`${P}/3 Amenities/MH-Breakfast.webp`, "half"],
  "robe": [`${P}/3 Amenities/Robe-0279.webp`, "half"],
  "library-2": [`${W}/Library/Library 2.webp`, "half"],
  "library-4": [`${W}/Library/Library 4.webp`, "half"],
  "library-12": [`${W}/Library/Library 12.webp`, "card"],
  "library-20": [`${W}/Library/Library 20.webp`, "half"],
  "lobby-2": [`${W}/Lobby/Lobby 2.webp`, "wide"],
  "lobby-7": [`${W}/Lobby/Lobby 7.webp`, "card"],
  "lobby-10": [`${W}/Lobby/Lobby 10.webp`, "card"],
  "veranda-1": [`${W}/Veranda/Veranda 1.webp`, "card"],
  "veranda-3": [`${W}/Veranda/Veranda 3.webp`, "hero"],
  "atrium-1": [`${W}/Atrium 1.webp`, "card"],
  "atrium-2": [`${W}/Atrium 2.webp`, "hero"],
  "halls-1": [`${W}/Halls/Halls 1.webp`, "card"],
  "halls-3": [`${W}/Halls/Halls 3.webp`, "hero"],
  "banquet-hall": [`${W}/Banquet Hall 1.webp`, "half"],
  "boardroom": [`${P}/Conference Room.jpg`, "half"],
  // Savannah
  "forsyth-park": [`${S}/ron-dylewski-PSZUu9zjbQw-unsplash.webp`, "hero"],
  "forsyth-fountain": [`${S}/SED01136.webp`, "card"],
  "trolley": [`${S}/jimmy-woo-RtP8gyCoUy8-unsplash.webp`, "card"],
  "broughton-street": [`${S}/jimmy-woo-d-veh2oiXWQ-unsplash.webp`, "card"],
  "mossy-oaks": [`${S}/SED09196.webp`, "card"],
  "live-oak": [`${S}/SED09043.webp`, "hero"],
  "madison-square": [`${S}/SED01153.webp`, "card"],
  "square-monument": [`${S}/SED02396.webp`, "card"],
  "christmas-market": ["Offers/IMG_8695_Christmas-in-Savannah_1200x800_TNY.jpg", "card"],
  // texture
  "paper": ["Textures/MH Paper Light.webp", "raw"],
};

const MAPS = "Map/Map Photos";
for (const n of [
  "lucas theatre", "leopolds", "joe veras", "olde pink house", "owen thomas", "java burrito", "davenport",
  "colonial park cemetery", "collins quarter", "juliette gordon low", "b matthews", "jepson center",
  "city market", "telfair", "savannah theatre",
]) SOURCES["dest-" + n.replace(/\s+/g, "-")] = [`${MAPS}/${n}.webp`, "thumb"];

const CLASSES = {
  hero: [640, 1024, 1600, 2400],
  wide: [640, 1024, 1400, 1800],
  half: [480, 800, 1200, 1400],
  card: [400, 700, 1000],
  thumb: [160, 320],
};

async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

async function processOne(slug, [rel, cls], manifest) {
  const src = path.join(ASSETS, rel);
  if (cls === "raw") {
    const out = path.join(OUT, `${slug}.webp`);
    await fs.copyFile(src, out);
    const m = await sharp(src).metadata();
    manifest[slug] = { w: m.width, h: m.height, widths: [], raw: `/assets/img/${slug}.webp` };
    return;
  }
  const base = sharp(src, { failOn: "none" }).rotate();
  const meta = await base.metadata();
  const srcW = meta.autoOrient?.width || meta.width;
  const srcH = meta.autoOrient?.height || meta.height;
  const widths = [...new Set(CLASSES[cls].map((w) => Math.min(w, srcW)))];
  // a touch of sharpening only when shrinking large originals a lot
  const pipe = (w) => {
    let p = sharp(src, { failOn: "none" }).rotate().resize({ width: w, kernel: "lanczos3" });
    if (srcW >= w * 2.5) p = p.sharpen({ sigma: 0.45 });
    return p;
  };
  for (const w of widths) {
    const avif = path.join(OUT, `${slug}-${w}.avif`);
    const webp = path.join(OUT, `${slug}-${w}.webp`);
    if (FORCE || !(await exists(avif))) {
      await pipe(w).avif({ quality: w <= 400 ? 58 : 48, effort: 4, chromaSubsampling: "4:2:0" }).toFile(avif);
    }
    if (FORCE || !(await exists(webp))) {
      await pipe(w).webp({ quality: 74, effort: 5, smartSubsample: true }).toFile(webp);
    }
  }
  const lqip = await sharp(src).rotate().resize({ width: 24 }).blur(1.2).webp({ quality: 40 }).toBuffer();
  manifest[slug] = {
    w: srcW, h: srcH, widths,
    lqip: `data:image/webp;base64,${lqip.toString("base64")}`,
  };
}

await fs.mkdir(OUT, { recursive: true });
let manifest = {};
try { manifest = JSON.parse(await fs.readFile(MANIFEST, "utf8")); } catch {}
const t0 = Date.now();
const only = process.argv.filter((a) => !a.startsWith("--")).slice(2);
for (const [slug, def] of Object.entries(SOURCES)) {
  if (only.length && !only.includes(slug)) continue;
  if (!FORCE && manifest[slug] && manifest[slug].src === def[0]) continue;
  try {
    await processOne(slug, def, manifest);
    manifest[slug].src = def[0];
    process.stdout.write(`✓ ${slug} (${((Date.now() - t0) / 1000).toFixed(0)}s)\n`);
    await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
  } catch (e) {
    console.error(`✗ ${slug}: ${e.message}`);
  }
}
await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 1));
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
