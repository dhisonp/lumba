# Lumba — NYC marine log

A mobile-first web app that tells New Yorkers what marine life has been documented in the city's
waters, when it happened, where (as precisely as the sources allow), and who reported it. No
accounts, ads, cookies or analytics.

- **Feed**: one timeline of two layers, filterable by place, animal and period (list or map):
  - **Curated events** — hand-checked, source-linked records with the date the event happened.
  - **Automatic headlines** — collected hourly from Google News search and 12 local publishers'
    RSS feeds, kept only if keyword rules match an NYC marine animal and place. Shown with their
    publication date and an "unreviewed" label. Articles about a curated event are folded into it
    ("More coverage"); other articles on the same animal, place and few days are grouped as one story.
- **At the water**: a per-waterfront readout of the past 30 days — curated sightings, offshore
  acoustic detections, strandings, advisories, automatic headlines, live iNaturalist observations
  and cited seasonal notes. It says "no reports does not mean no animals" when that is the case.
- **Archive**: every event keeps its own URL and real date forever; browse by animal, place or year.

UI uses Ardent Design's typography, palette and hairline/flat surfaces (`ARDENT_DESIGN.md`,
`tokens.json`), with deliberately looser spacing and larger tap targets than Ardent's dense defaults.

## Run

Requires Node 22+.

```sh
npm install
npx wrangler d1 migrations apply lumba --local   # once: creates the local headline store
npm run dev        # http://localhost:5173 — app + Worker (/api/observations) via the Cloudflare Vite plugin
npm run check      # type-check + unit tests (content is validated as part of the tests)
npm run build      # validated content + client bundle + Worker into dist/
npm run preview    # serve the production build locally on workerd

# Run the hourly news ingestion once against the local dev server:
curl "http://localhost:5173/cdn-cgi/handler/scheduled?cron=17+*+*+*+*"
```

## Deploy (Cloudflare Workers, free tier)

```sh
npx wrangler login                                  # once
npx wrangler d1 create lumba                        # once; paste the printed database_id into wrangler.jsonc
npx wrangler d1 migrations apply lumba --remote     # once, and after adding a migration
npm run deploy                                      # build + wrangler deploy
```

`wrangler.jsonc` serves `dist/client` as static assets with SPA fallback, runs the Worker only for
`/api/*`, binds the D1 database `DB`, and schedules ingestion hourly (`17 * * * *`). The first
headlines appear after the first cron run. No secrets or paid services are needed; Workers, D1 and
Cron Triggers all fit the free tier at this volume.

### How the automatic news works

1. **Cron (hourly)** — `worker/ingest.ts` fetches each feed in `feeds` (Bing and Google News searches plus publisher RSS), parses RSS
   (`worker/rss.ts`), drops items older than 45 days, and runs `worker/classify.ts` on the headline:
   it needs a marine animal *in the headline* and an NYC place (or "NYC"/"Long Island") in the
   headline or description, and rejects sports teams, Navy SEALs, other coasts, etc.
2. **Store** — accepted items go into D1 `news_items` (headline, link, publisher, publication time,
   area, animal tags, kind). The same headline from two feeds is one row; a publisher's own link
   replaces a Google News redirect. Article text is never fetched or stored. Per-feed results go to
   `ingest_runs` and are shown on `/sources`.
3. **Serve** — `/api/news` returns the newest 500 items, edge-cached for 5 minutes.
4. **Display** — the client folds articles into matching curated events and clusters the rest.

To tune relevance, edit the patterns in `worker/classify.ts` and add a case to
`worker/ingest.test.ts`. Re-ingestion re-tags stored items. To promote an automatic headline to a
curated event, write it up as a JSON file (below); it then absorbs the headline as coverage.

## Add or correct an event

Each event is one file: `content/events/<yyyy-mm-dd>-<slug>.json`. The file name is the event's
permanent URL (`/event/<file-name>`), so don't rename published files.

```json
{
  "title": "Young humpback whale swims up the Hudson past Pier 45",
  "summary": "Two or three sentences in your own words. Never paste article text.",
  "kind": "sighting",
  "animals": [{ "group": "whale", "species": "Humpback whale", "count": 1, "countNote": null }],
  "occurred": { "start": "2026-11-12", "end": null, "precision": "day" },
  "area": "hudson-west-side",
  "place": { "precision": "named-place", "label": "Hudson River off Pier 45", "point": [40.7331, -74.0113] },
  "evidence": "photo-video",
  "basis": "What the report rests on, e.g. video confirmed by Gotham Whale.",
  "certainty": "confirmed",
  "caveats": "What the sources leave unclear, or null.",
  "story": "humpback-harbor-hudson-2026-11",
  "sources": [
    { "publisher": "FOX Weather", "title": "…", "url": "https://…", "publishedOn": "2026-11-13", "type": "news", "access": "open" }
  ],
  "addedOn": "2026-11-13"
}
```

Rules the schema (`content/schema.ts`) enforces or the reviewer must:

- `occurred` is when it **happened**, not when it was published. Use `precision` `month`/`season`/
  `year` when that is all the sources give; the UI then never shows a day-level age.
- `count` is `null` unless a source states it. Sighting tallies go in `countNote`, not `count`.
- `place.precision: "named-place"` only when a source names a landmark; `point` is that landmark,
  never an inferred animal position. Otherwise use `"area"` (no point). A test checks the point
  falls inside the event's area.
- Reports about the same animal or episode share a `story` id, so one whale counts once.
- `kind`: `sighting | stranding | rescue | incident | research | conservation | advisory | acoustic`.
  Strandings and rescues are shown as news, never as viewing cues.
- `area`: `hudson-west-side | rockaway-jamaica-bay | harbor | li-sound | li-south-shore | ny-bight`
  (defined, with boundaries and cited seasonal notes, in `content/areas.json`).

Invalid content fails `npm run dev` (error overlay), `npm run check` and `npm run build`, with the
file and field named. Commit and deploy to publish.

## Sources: what actually works (tested 2026-11-13)

| Source | Status | How it's used |
| --- | --- | --- |
| iNaturalist API | **Automatic** | Worker fetches wild, living whales/dolphins/porpoises/seals/sharks/rays/sea turtles/sunfish in the NYC box for the past 60 days, caches 30 min. Obscured-location records (many sharks) and records annotated dead are dropped. Observers credited, records linked. |
| Gotham Whale | Curated | No feed (all feed paths 404). Linked by hand. |
| Atlantic Marine Conservation Society | Curated | RSS exists but stale (2019/2023). |
| NY Marine Rescue Center | Curated | RSS works but is mostly events/fundraising. Hotline verified on their site. |
| NOAA Fisheries | Curated | No news feed. ArcGIS slow-zone and stranding layers are public (CORS) — the most promising next automation. |
| NYS DEC | Curated | RSS feed is empty. |
| WHOI/WCS NY Bight buoys | Curated | Daily detections are an HTML table only, no license stated. Automate only with WHOI's permission. |
| Bing News search RSS | **Automatic** | Nine short marine-life queries (e.g. "whale New York", "shark Rockaway"), hourly; Bing ignores long OR queries. Free, no key; links unwrap to the original article. Works from Cloudflare Workers. I have not verified Bing's terms for this use. |
| Google News search RSS | **Automatic, blocked in production** | Two marine-life searches (NYC, Long Island), hourly. Works from a home connection but returns HTTP 503 to Cloudflare Workers, so in production it records a failed run each hour and Bing carries the load. Free, no key, publicly offered by Google. I have not verified Google's terms for this use — check them before relying on it, especially for anything commercial. Links are Google redirects to the original article. |
| Local publishers' RSS | **Automatic** | Gothamist, ABC7, NY Post, amNY, West Side Rag, Brooklyn Paper, QNS, Rockaway Times, SILive, Patch, Long Island Press, Riverhead News-Review, NYMRC — hourly, keyword-filtered. Hell Gate, News 12, 27east and FOX Weather feeds returned 404. |
| GDELT DOC API | Unavailable | Free, but rate-limited this machine with HTTP 429 on every request; too unreliable from shared Worker IPs. |
| WhaleMap | Unavailable | Data reuse requires contributor permission. |
| Whale Alert | Unavailable | No public API. |
| Happywhale | Unavailable | No documented public API. |
| OBIS / GBIF | Not used yet | Open APIs, useful for long-run seasonal context; licenses vary per dataset. |

All 79 cited links were checked on 2026-11-13: 76 returned 200 to a scripted request; three
(Inside Climate News, NY State Parks, Phys.org) returned 403 bot-walls and Phys.org was dropped.
The NYT article and X posts given as starting references are cited and labeled paywalled/login-required;
their content was corroborated through FOX Weather, the NY Post and Hell Gate.

## Map tiles

The map uses OpenStreetMap's standard tiles (grayscaled), which are free with attribution for light
use under the [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/). CARTO's
basemaps now require an API key. If traffic grows, move to a keyed provider or self-host
Protomaps tiles on Cloudflare R2.

## Layout

```
content/           schema.ts (zod), vocabulary.ts, areas.json, events/*.json, plugin.ts (virtual:content)
migrations/        D1 schema for automatic headlines
worker/            index.ts — /api/observations, /api/news, cron; ingest.ts, rss.ts, classify.ts; api.ts — wire types
src/lib/           catalog, time, filters, news (folding + clustering), waterCheck (the "keep an eye on the water" logic), router
src/components/    Ardent primitives (ui/), EventRow, MapView (lazy Leaflet), WaterCheckPanel
src/views/         Home, EventPage, PlacePage, SourcesPage
```
