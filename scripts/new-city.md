# Adding a city page (TruckParkTonight)

Used by the nightly city-page routine. One metro per night, quality over speed.

1. Pick a freight-heavy metro not yet in `data/cities/` (candidates: Chicago IL, Dallas–Fort Worth TX, Inland Empire CA, Columbus OH, Memphis TN, Indianapolis IN, Harrisburg PA, Northern NJ).
2. Find truck stops on the interstates around it using the operators' own pages only:
   - TA / Petro: `https://www.ta-petro.com/location/<st>/` → location page (address, "N truck parking spaces", Reserve-It!).
   - Pilot / Flying J: `https://pilotcompany.com/locations/us/<st>/<city>/<address-slug>` ("N general parking spaces", Prime Parking count and listed price).
   - Love's: `https://www.loves.com/locations/<st>/<city>/loves-travel-stop-<city>-<store#>` ("Truck Parking : N", store hours).
   - Independent stops or public rest areas only if they publish their own page (state DOT pages are fine).
3. Copy only what the page says. No live availability. Any price is written "as listed on <date>".
4. Create `data/cities/<st>-<city-slug>.json` from `scripts/city.template.json` (file name must match `state` + `citySlug`). Every listing needs `sources` (https) and `lastChecked`.
5. `npm run check` must pass. Commit as the site identity (no personal names), push to `main`, then ping IndexNow for the new URL.
