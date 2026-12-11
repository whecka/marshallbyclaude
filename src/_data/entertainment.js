// Nightly entertainment for the Amenities page.
//
// calendars/YYYY-MM.json  one file per month, made from the emailed calendar PDF with
//                         `node scripts/calendar.mjs <pdf>` (Claude does this when handed
//                         the file). Edit a night directly to correct it.
// calendars/overrides.json standing weekly acts (Mike Mack's history talks) and optional
//                         one-off date fixes.

import fs from "node:fs";
import path from "node:path";

const DIR = path.resolve("calendars");
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n) => String(n).padStart(2, "0");

export default function () {
  const result = { months: [], days: {}, recurring: {} };
  if (!fs.existsSync(DIR)) return result;
  let overrides = {};
  try { overrides = JSON.parse(fs.readFileSync(path.join(DIR, "overrides.json"), "utf8")); } catch {}
  result.recurring = overrides.recurring || {};

  for (const f of fs.readdirSync(DIR).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).sort()) {
    const doc = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
    const [y, mo] = doc.month.split("-").map(Number);
    result.months.push({ key: doc.month, label: `${MONTHS[mo - 1]} ${y}` });
    const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    for (let d = 1; d <= last; d++) {
      const date = `${doc.month}-${pad(d)}`;
      const rec = result.recurring[DAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]];
      const acts = [...(rec ? [rec] : []), ...(doc.nights[date] || [])];
      if (acts.length) result.days[date] = acts;
    }
  }
  for (const [date, v] of Object.entries(overrides.dates || {})) {
    if (v === null) delete result.days[date];
    else result.days[date] = Array.isArray(v) ? v : [v];
  }
  return result;
}
