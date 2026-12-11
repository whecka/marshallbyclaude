# Monthly entertainment calendars

1. On GitHub, open this `calendars` folder → **Add file → Upload files**.
2. Drop in the month's calendar PDF exactly as it was emailed (any file name works; a name like `2027-01 MH Music.pdf` keeps the folder tidy).
3. Click **Commit changes**. Netlify rebuilds in a minute or two and the Amenities page updates.

The site reads the month and year from the calendar's title, places each act by the grid, and checks that the 1st falls on the right weekday. If a PDF can't be read, the build still succeeds and the Netlify deploy log says which file was skipped and why.

`overrides.json` holds the standing weekly acts (Mike Mack's history talks on Mondays and Thursdays) and fixes for individual dates when the emailed calendar has a mistake, e.g.

```json
"dates": {
  "2026-12-08": { "kind": "Live Music", "act": "Singer & Guitarist", "name": "Ben Robbins" },
  "2027-01-14": null
}
```

Uploading a new PDF for a month that's already here replaces the older one. Old months can stay; the site only shows the coming week and the current month.
