import fs from "node:fs";
import crypto from "node:crypto";
import site from "./src/_data/site.js";

const images = () => {
  try { return JSON.parse(fs.readFileSync("./src/_data/images.json", "utf8")); }
  catch { return {}; }
};

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets/img": "assets/img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/svg": "assets/svg" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/icons": "/" });
  eleventyConfig.addPassthroughCopy({ "src/static/_headers": "_headers" });
  // Version stamp for main.js so a long browser cache never serves an old script
  eleventyConfig.addGlobalData("jsVersion", () => crypto.createHash("sha1").update(fs.readFileSync("./src/assets/js/main.js")).digest("hex").slice(0, 10));
  eleventyConfig.addWatchTarget("src/assets/css");

  // Inline the stylesheet: one fewer render-blocking request, and it is small.
  eleventyConfig.addShortcode("inlineCss", () => fs.readFileSync("./src/assets/css/main.css", "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n"));

  // Inline an SVG file from src/assets/svg (so it can inherit currentColor).
  eleventyConfig.addShortcode("svg", (name, cls = "", label = "") => {
    let s = fs.readFileSync(`./src/assets/svg/${name}.svg`, "utf8").replace(/<\?xml[^>]*>\s*/, "");
    const a11y = label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true" focusable="false"`;
    return s.replace("<svg", `<svg class="${cls}" ${a11y}`);
  });

  // Responsive <picture> from the image manifest: AVIF + WebP, real dimensions,
  // a blurred placeholder, and lazy loading unless told otherwise.
  eleventyConfig.addShortcode("img", (slug, alt = "", opts = {}) => {
    const m = images()[slug];
    if (!m) return `<!-- missing image: ${slug} -->`;
    const { sizes = "100vw", cls = "", eager = false, ratio = "", pos = "" } = opts;
    const set = (ext) => m.widths.map((w) => `/assets/img/${slug}-${w}.${ext} ${w}w`).join(", ");
    const fallbackW = m.widths.find((w) => w >= 1000) || m.widths[m.widths.length - 1];
    const h = Math.round((m.h / m.w) * fallbackW);
    const style = [`--lqip:url(${m.lqip})`, ratio && `aspect-ratio:${ratio}`, pos && `--pos:${pos}`].filter(Boolean).join(";");
    return `<picture class="pic ${cls}" style="${style}">` +
      `<source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">` +
      `<source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">` +
      `<img src="/assets/img/${slug}-${fallbackW}.webp" width="${fallbackW}" height="${h}" alt="${esc(alt)}"` +
      ` ${eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async"></picture>`;
  });

  // Plain image URL (for meta tags, map popups, etc.)
  eleventyConfig.addFilter("imgUrl", (slug, want = 1200) => {
    const m = images()[slug];
    if (!m) return "";
    const w = m.widths.find((x) => x >= want) || m.widths[m.widths.length - 1];
    return `/assets/img/${slug}-${w}.webp`;
  });

  // Era blocks: content that changes with the January 1 amenity switch.
  // Both versions are rendered; <html data-era> (set at build, corrected in the
  // browser by the clock) decides which one shows.
  eleventyConfig.addPairedShortcode("era", (content, which, tag = "div") =>
    `<${tag} class="era" data-era="${which}">${content}</${tag}>`);


  eleventyConfig.addFilter("slug", (s) => String(s).toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  eleventyConfig.addFilter("cats", (list) => [...new Set(list.map((x) => x.cat).filter(Boolean))].sort());
  // Seven nights starting today (Savannah time), for the entertainment card
  eleventyConfig.addFilter("week", (days = {}, start) => {
    const fmt = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(d);
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(start ? new Date(start) : new Date());
    const base = new Date(today + "T00:00:00Z");
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base.getTime() + i * 864e5);
      const key = d.toISOString().slice(0, 10);
      return { key, weekday: fmt(d, { weekday: "long" }), short: fmt(d, { weekday: "short" }), label: fmt(d, { month: "short", day: "numeric" }), acts: days[key] || [] };
    });
  });
  // Offers with an "ends" date (last day, Savannah time) drop out of the build after it;
  // pages built earlier hide them in the browser from midnight that night.
  const offerEnd = (day) => new Date(Date.parse(`${day}T00:00:00-05:00`) + 864e5).toISOString();
  eleventyConfig.addFilter("offerEnd", offerEnd);
  eleventyConfig.addFilter("activeOffers", (list) => list.filter((o) => !o.ends || Date.now() < Date.parse(offerEnd(o.ends))));
  // Links to other websites open in a new tab
  eleventyConfig.addTransform("externalLinks", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/<a\s[^>]*href="(https?:\/\/[^"]+)"[^>]*>/g, (tag, href) => {
      let host = "";
      try { host = new URL(href).hostname; } catch (e) { return tag; }
      if (/(^|\.)marshallhouse\.com$/.test(host) || /\starget=/.test(tag)) return tag;
      tag = /\srel="/.test(tag)
        ? tag.replace(/\srel="([^"]*)"/, (m, r) => ` rel="${/noopener/.test(r) ? r : (r + " noopener").trim()}"`)
        : tag.replace(/>$/, ' rel="noopener">');
      return tag.replace(/>$/, ' target="_blank">');
    });
  });
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  eleventyConfig.addGlobalData("buildEra", site.buildEra);

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
