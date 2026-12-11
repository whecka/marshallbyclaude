// Nightly entertainment, built from the monthly music calendar PDFs in /calendars.
//
// Each month: upload the emailed calendar PDF to the /calendars folder on GitHub
// (Add file → Upload files). Netlify rebuilds, this file reads every PDF, and the
// Amenities page shows the coming week plus the full month.
//
// /calendars/overrides.json adds the standing weekly acts (history talks) and
// corrects individual dates when the emailed calendar has a mistake.

import fs from "node:fs";
import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const DIR = path.resolve("calendars");
const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const pad = (n) => String(n).padStart(2, "0");

// "CC WItt" → "CC Witt"; leaves initials ("CC") and normal names alone
const tidyName = (s) => s.replace(/\s+/g, " ").trim().split(" ").map((w) => (/^[A-Z]{2}[a-z]+$/.test(w) ? w[0] + w.slice(1).toLowerCase() : w)).join(" ");
const tidyAct = (s) => s.replace(/[,\s]+$/, "").replace(/\s*\/\s*/g, " & ").replace(/\s+/g, " ").trim();

async function parsePdf(file) {
  const data = new Uint8Array(fs.readFileSync(file));
  const doc = await getDocument({ data, verbosity: 0, isEvalSupported: false }).promise;
  const page = await doc.getPage(1);
  const items = (await page.getTextContent()).items
    .filter((it) => it.str && it.str.trim())
    .map((it) => ({ s: it.str.trim(), x: it.transform[4], y: it.transform[5], w: it.width, h: it.height, cx: it.transform[4] + it.width / 2 }));

  // Column centers from the weekday headings
  const heads = DAYS.map((d) => items.find((i) => i.s.toUpperCase() === d));
  if (heads.some((h) => !h)) throw new Error("couldn't find all seven weekday headings");
  const centers = heads.map((h) => h.cx);
  const headY = Math.min(...heads.map((h) => h.y));
  const colOf = (cx) => centers.reduce((best, c, i) => (Math.abs(c - cx) < Math.abs(centers[best] - cx) ? i : best), 0);

  // Month and year from the title (fall back to the file name, e.g. "2027-01 …pdf")
  const all = items.map((i) => i.s).join(" ");
  let month = MONTHS.findIndex((m) => new RegExp(`\\b${m}\\b`, "i").test(all));
  let year = +((all.match(/\b(20\d\d)\b/) || [])[1] || 0);
  const fm = path.basename(file).match(/(20\d\d)[-_ ]?(\d\d)/);
  if (fm) { year = year || +fm[1]; if (month < 0) month = +fm[2] - 1; }
  if (month < 0 || !year) throw new Error("couldn't tell which month and year this calendar is for");

  // Day numbers sit in the top corner of each cell
  const nums = items.filter((i) => /^\d{1,2}$/.test(i.s) && i.y < headY && i.h >= 14);
  const rows = [...new Set(nums.map((n) => Math.round(n.y)))].sort((a, b) => b - a);
  const cell = new Map(); // "row|col" → day
  for (const n of nums) cell.set(`${Math.round(n.y)}|${colOf(n.cx)}`, +n.s);

  // Sanity check: the 1st must fall in the right weekday column
  const first = nums.find((n) => +n.s === 1);
  const expectCol = new Date(Date.UTC(year, month, 1)).getUTCDay();
  if (!first || colOf(first.cx) !== expectCol) throw new Error(`day 1 isn't under ${DAYS[expectCol]} for ${MONTHS[month]} ${year}`);

  // Everything else in the grid is act text; drop it into its cell
  const byDay = {};
  const text = items.filter((i) => i.y < headY && !nums.includes(i));
  for (const t of text) {
    const row = rows.filter((r) => r >= t.y - 6).pop();
    if (row === undefined) continue;
    const day = cell.get(`${row}|${colOf(t.cx)}`);
    if (!day) continue;
    (byDay[day] ||= []).push(t);
  }
  const out = {};
  for (const [day, parts] of Object.entries(byDay)) {
    const lines = parts.sort((a, b) => b.y - a.y || a.x - b.x).map((p) => p.s);
    const [act, ...rest] = lines;
    const date = `${year}-${pad(month + 1)}-${pad(day)}`;
    out[date] = [{ kind: "Live Music", act: tidyAct(act), name: tidyName(rest.join(" ")) }];
  }
  return { key: `${year}-${pad(month + 1)}`, year, month, entries: out };
}

export default async function () {
  const result = { months: [], days: {}, recurring: {}, warnings: [] };
  if (!fs.existsSync(DIR)) return result;

  let overrides = {};
  try { overrides = JSON.parse(fs.readFileSync(path.join(DIR, "overrides.json"), "utf8")); }
  catch (e) { result.warnings.push(`overrides.json: ${e.message}`); }
  result.recurring = overrides.recurring || {};

  const pdfs = fs.readdirSync(DIR).filter((f) => f.toLowerCase().endsWith(".pdf")).sort();
  for (const f of pdfs) {
    try {
      const m = await parsePdf(path.join(DIR, f));
      // a newer upload of the same month replaces the older one
      result.months = result.months.filter((x) => x.key !== m.key);
      for (const k of Object.keys(result.days)) if (k.startsWith(m.key)) delete result.days[k];
      result.months.push({ key: m.key, label: `${MONTHS[m.month][0].toUpperCase()}${MONTHS[m.month].slice(1)} ${m.year}`, file: f });
      Object.assign(result.days, m.entries);
    } catch (e) {
      const msg = `${f}: ${e.message}`;
      result.warnings.push(msg);
      console.warn(`[entertainment] Skipped ${msg}`);
    }
  }
  result.months.sort((a, b) => a.key.localeCompare(b.key));

  // Standing weekly acts (e.g. history talks), added to every covered date
  for (const m of result.months) {
    const [y, mo] = m.key.split("-").map(Number);
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    for (let d = 1; d <= last; d++) {
      const date = `${m.key}-${pad(d)}`;
      const wd = DAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
      const rec = result.recurring[wd[0] + wd.slice(1).toLowerCase()];
      if (rec) result.days[date] = [rec, ...(result.days[date] || [])];
    }
  }
  // One-off corrections
  for (const [date, v] of Object.entries(overrides.dates || {})) {
    if (v === null) delete result.days[date];
    else result.days[date] = Array.isArray(v) ? v : [v];
  }
  for (const k of Object.keys(result.days)) if (!result.days[k].length) delete result.days[k];
  result.days = Object.fromEntries(Object.entries(result.days).sort(([a], [b]) => a.localeCompare(b)));
  if (result.warnings.length) console.warn(`[entertainment] ${result.warnings.length} warning(s)`);
  console.log(`[entertainment] ${result.months.map((m) => m.label).join(", ") || "no calendars"} · ${Object.keys(result.days).length} nights`);
  return result;
}
