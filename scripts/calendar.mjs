// Turn an emailed monthly music calendar (PDF) into calendars/YYYY-MM.json.
//
//   node scripts/calendar.mjs "path/to/Jan MH Music Calendar.pdf"
//
// Reads the month and year from the title, places each act by the calendar grid,
// checks that the 1st falls on the right weekday, writes the JSON, and prints the
// month so it can be checked against the PDF. Corrections go straight into the JSON.

import fs from "node:fs";
import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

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


const file = process.argv[2];
if (!file) { console.error("Usage: node scripts/calendar.mjs <calendar.pdf>"); process.exit(1); }
const m = await parsePdf(file);
const out = path.resolve("calendars", `${m.key}.json`);
const doc = { month: m.key, source: path.basename(file), nights: Object.fromEntries(Object.entries(m.entries).sort(([a], [b]) => a.localeCompare(b))) };
fs.writeFileSync(out, JSON.stringify(doc, null, 2) + "\n");
console.log(`Wrote ${path.relative(process.cwd(), out)}  (${MONTHS[m.month]} ${m.year}, ${Object.keys(m.entries).length} nights)`);
for (const [date, acts] of Object.entries(doc.nights)) {
  const wd = DAYS[new Date(date + "T00:00:00Z").getUTCDay()].slice(0, 3);
  console.log(`  ${wd} ${date.slice(8)}  ${acts.map((x) => `${x.name} (${x.act})`).join(" + ")}`);
}
