# Copy review

The Era 2 brand book asks that guest-facing writing not be produced by AI. Everything below was drafted during the rebuild so the site is accurate on January 1; **each passage is a placeholder for a human rewrite.** It's written in a warm, third-person house voice (not the Innkeeper's first person).

**See them in place:** open any page with `?copy=review` (drafts are highlighted) and add `&era=new` or `&era=current` to see the January or December version, e.g. `/amenities/?copy=review&era=new`.

**Where to edit:** page copy lives in `src/pages/*.njk` (search for the ID), FAQ copy in `src/_data/faq.js`. When a passage is final, remove its `{% draft %}…{% enddraft %}` wrapper (or the `draft:` key in the FAQ file).

Everything not listed here is the live site's wording, carried over as-is, apart from the factual edits listed at the bottom.

## January (new) versions

| ID | Page | Draft |
|---|---|---|
| `home-socials` | Home, "Breakfast & Nightly Socials" | At The Marshall House, every stay comes with more than just a beautiful room. Each morning brings a grab-and-go breakfast of thoughtfully curated, locally made fare and freshly brewed coffee, ready before a day on Savannah's squares. Each evening, guests gather in the Library for the Evening Tea Social, with premium teas, pastries, finger sandwiches, and the live entertainment that has become a house tradition. No visit to Savannah would be complete without these classic touches of Southern hospitality. |
| `amenities-intro` | Amenities, intro | Start your day with a grab-and-go breakfast and a cup of freshly brewed coffee, then head out to discover the charm of Savannah. Each evening, unwind at the Evening Tea Social with premium teas, pastries, finger sandwiches, and live music, trivia, or local history. |
| `amenities-breakfast` | Amenities, "Grab-and-Go Breakfast" | Each morning, a thoughtfully curated selection of locally made breakfast offerings is set out alongside freshly brewed coffee: easy to enjoy in the atrium, or to carry along on a morning stroll through the squares. |
| `amenities-tea` | Amenities, "Evening Tea Social" | Ease into each evening in the Library on the first floor, where premium teas, pastries, and finger sandwiches are served alongside the live nightly entertainment guests have come to know and love. |
| (sign) | Amenities, typeset signs | "The Marshall House wishes you the most Excellent Morning" (taken from the breakfast menu) and "All guests are heartily Welcomed to the nightly Evening Tea Social" (adapted from the wine & cheese sign, without "The Innkeeper… our"). Also the line "Tea at 5, entertainment at 5:30". |
| `faq-tours` | FAQ | Every evening brings a complimentary Evening Tea Social, and twice a week a local historian gives a talk… |
| `faq-included` | FAQ | Your stay's $40 amenity fee covers complimentary Wi-Fi, a daily grab-and-go breakfast with freshly brewed coffee, bottled water, and the nightly Evening Tea Social, with a variety of complimentary entertainment. |
| `faq-breakfast` | FAQ | Yes. Each morning from 7–10 am, a grab-and-go breakfast of thoughtfully curated, locally made offerings and freshly brewed coffee is set out for guests. It's included in the $40+tax nightly amenity fee. |
| `faq-social` | FAQ (question renamed "What is the Evening Tea Social…?") | Each evening from 5–6:30 pm, premium teas, pastries, and finger sandwiches are served in the Library, with nightly entertainment… starting at 5:30 pm. |
| `faq-dietary` | FAQ | The grab-and-go selection aims to include a variety of options. If you have specific dietary needs, please let our staff know ahead of time so we can do our best to accommodate you. |
| `faq-fee` | FAQ | …Included in the fee are a daily grab-and-go breakfast with freshly brewed coffee, the nightly Evening Tea Social, professional concierge services, and WiFi throughout the hotel. |
| `faq-other-fees` | FAQ | …which includes a grab-and-go breakfast, the Evening Tea Social, unlimited WiFi access, and more. |

## December (current) versions: notes about the change

| ID | Page | Draft |
|---|---|---|
| `home-note` | Home, "Coming January 1" | Breakfast becomes a grab-and-go selection of locally made fare with freshly brewed coffee, and the evening wine reception becomes an Evening Tea Social, with premium teas, pastries, finger sandwiches, and the same nightly entertainment. Hours and the nightly amenity fee stay the same. |
| `amenities-note` | Amenities, "Coming January 1" | Same message, plus "the front desk will share the details at check-in." |
| `rooms-note` | Rooms, above the booking widget ("Staying after January 1?") | Same message, shorter. |
| `faq-breakfast-dec` | FAQ | Adds "Beginning January 1…" to the breakfast answer (and moves breakfast from "45 Bistro" to "the atrium"). |
| `faq-social-dec` | FAQ | Adds "Beginning January 1…" to the evening reception answer. |

These notes disappear automatically at midnight on January 1.

## Restaurant closure (both versions)

| ID | Page | Draft |
|---|---|---|
| `faq-restaurant` | FAQ, "Does The Marshall House have an on-site restaurant?" | Not at this time. Some of Savannah's best restaurants are just a few minutes' walk away, and the front desk team is always glad to recommend a table and make the reservation. |
| `events-intro` | Events, intro | Removed "as well as the award winning restaurant, 45 Bistro". |
| `events-atrium` | Events, The Atrium | "…equal access to the hotel and restaurant…" → "A sunlight-kissed courtyard at the heart of the hotel, for a quite-suitably tasteful gathering." |
| `a11y-route`, `a11y-doors` | Accessibility | Removed "restaurant" and "bar" from the accessible routes and doorway lists. **Please confirm with operations.** |

## Small new lines

| ID | Page | Draft |
|---|---|---|
| `explore-intro` | Explore Savannah, intro (trimmed; concierge reference removed) | Savannah’s the perfect place for a few days away, and The Marshall House puts you right in the center of everything you’ll want to see. Here are a few favorites close by. Need a dinner reservation or a tour? Just ask at the front desk. |
| `rooms-loading` | Rooms, loading screen | Gathering rooms & rates… (and, after 12 seconds, a note to refresh or call) |
| `delights-help` | Amenities, Marshall Delights (replaces "Concierge and itinerary assistance") | Recommendations, and help booking select tours and activities |
| `faq-tours-q` | FAQ question (replaces "…concierge or tour booking services?") | Can The Marshall House help me plan tours and reservations? |
| `faq-fee-dec` | FAQ, amenity fee (December) | "professional concierge services" → "recommendations and help booking select tours and activities" (same change in the January version, `faq-fee`) |
| `lineup-note` | Amenities, under the weekly lineup | The lineup changes from time to time; the front desk always has the latest. |
| `404` | Not-found page | The page you were after has wandered off, as guests in a 175-year-old hotel sometimes do. |
| (consent) | Cookie notice | "This site uses cookies to understand how it's used and to show relevant offers…" |

## Factual edits to existing copy (not drafts, but please confirm)

- "45 Bistro" removed everywhere breakfast is mentioned (home, amenities, FAQ); breakfast is described as "in the atrium" for December.
- Amenities: typo "hors d'ouevres" fixed; "in the library… in the Library on our first floor" de-duplicated; "15.95" → "$15.95".
- FAQ: "accomodate" → "accommodate".
- `llms.txt` (for AI crawlers): updated for the new amenities and to match the site (social hours 5–6:30 pm rather than 4:30–6; airport ~12 miles; valet from $43); the old SynXis booking link was replaced with /rooms/.
- Structured data (Google): amenity names now follow the date ("Nightly Evening Tea Social" from January 1); the broken `/reservations` booking URL and logo path were fixed.

## Questions to settle before January 1

1. Will non-guests / additional guests still be able to buy breakfast, and at what price? (Currently $15.95 on Amenities and $20 in the FAQ.) The January copy leaves price out.
2. Do children under 13 still "eat free" in the new format? Left out of the January copy.
3. The entertainment lineup comes from one JSON file per month in `/calendars`, made from the emailed PDF (see `calendars/README.md`).
4. New photography for the grab-and-go breakfast and the tea social. Stand-ins for now: coffee being poured at breakfast, and the Library.
