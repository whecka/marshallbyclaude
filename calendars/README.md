# Monthly entertainment calendars

Each month has one file here, `YYYY-MM.json`, listing every night's act. The Amenities page shows the coming week and the full month from these files, and adds the standing weekly acts in `overrides.json` (Mike Mack's history talks on Mondays and Thursdays).

**Adding a month:** hand the emailed calendar PDF to Claude, which runs

```
node scripts/calendar.mjs "path/to/Jan MH Music Calendar.pdf"
```

checks the printed month against the PDF, applies any corrections, and commits. Cloudflare deploys on push.

**Correcting a night:** edit that date in the month's file, e.g.

```json
"2026-12-08": [{ "kind": "Live Music", "act": "Singer & Guitarist", "name": "Ben Robbins" }]
```

Delete a date's line to leave that night as "To be announced".
