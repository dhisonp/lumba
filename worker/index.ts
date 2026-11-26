import type { FeedRun, NewsItem, NewsResponse, Observation, ObservationGroup, ObservationsResponse } from "./api";
import { isExcludedHeadline } from "./classify";
import { ingestAll } from "./ingest";

/*
 * /api/observations — recent public iNaturalist observations, normalized and cached.
 * /api/news         — automatically ingested headlines from D1, refreshed hourly by the cron trigger.
 * Static assets are served by the platform before this runs.
 */

interface Env {
  DB: D1Database;
}

const WINDOW_DAYS = 60;
const CACHE_SECONDS = 1800;
const BBOX = { swlat: 40.45, swlng: -74.3, nelat: 41.35, nelng: -71.85 };
/* Cetacea, pinnipeds (Phocoidea), sharks and rays (Elasmobranchii), sea turtles (Chelonioidea), ocean sunfish. */
const TAXA = "152871,372843,47273,372234,49601";

/* Most specific first. Ids verified against api.inaturalist.org/v1/taxa on 2026-11-13. */
const GROUP_BY_ANCESTOR: [number, ObservationGroup][] = [
  [41479, "dolphin"], // Delphinidae
  [41437, "porpoise"], // Phocoenidae
  [152871, "whale"], // Cetacea (remaining: baleen, sperm, beaked whales)
  [372843, "seal"], // Phocoidea
  [448201, "ray"], // Batoidea
  [551307, "shark"], // Selachii
  [372234, "turtle"], // Chelonioidea
];

const DEAD = { term: 17, value: 19 };
const MAX_ACCURACY_METERS = 5000;

interface INatObservation {
  id: number;
  uri: string;
  observed_on: string | null;
  obscured: boolean;
  positional_accuracy: number | null;
  place_guess: string | null;
  quality_grade: "research" | "needs_id" | "casual";
  license_code: string | null;
  geojson: { type: "Point"; coordinates: [number, number] } | null;
  user: { login: string };
  taxon: { name: string; preferred_common_name?: string; ancestor_ids: number[] } | null;
  annotations?: { controlled_attribute_id: number; controlled_value_id: number }[];
}

function groupOf(ancestors: number[]): ObservationGroup {
  return GROUP_BY_ANCESTOR.find(([id]) => ancestors.includes(id))?.[1] ?? "other";
}

/*
 * Kept: dated, alive-or-unannotated, publicly located to within 5 km. Obscured records are dropped
 * because iNaturalist randomizes them across ~28 km, which would put animals in the wrong area.
 */
function normalize(raw: INatObservation): Observation | null {
  if (!raw.observed_on || !raw.geojson || !raw.taxon || raw.obscured) return null;
  if (raw.positional_accuracy !== null && raw.positional_accuracy > MAX_ACCURACY_METERS) return null;
  if (raw.annotations?.some((a) => a.controlled_attribute_id === DEAD.term && a.controlled_value_id === DEAD.value)) return null;
  const [lng, lat] = raw.geojson.coordinates;
  return {
    id: raw.id,
    url: raw.uri,
    observedOn: raw.observed_on,
    commonName: raw.taxon.preferred_common_name ?? null,
    scientificName: raw.taxon.name,
    group: groupOf([...raw.taxon.ancestor_ids]),
    point: [lat, lng],
    accuracyMeters: raw.positional_accuracy,
    placeGuess: raw.place_guess,
    qualityGrade: raw.quality_grade,
    observer: raw.user.login,
    license: raw.license_code,
  };
}

async function fetchObservations(now: Date): Promise<ObservationsResponse> {
  const since = new Date(now.getTime() - WINDOW_DAYS * 86_400_000).toISOString().slice(0, 10);
  const params = new URLSearchParams({
    ...Object.fromEntries(Object.entries(BBOX).map(([k, v]) => [k, String(v)])),
    taxon_id: TAXA,
    captive: "false",
    quality_grade: "research,needs_id",
    d1: since,
    order_by: "observed_on",
    order: "desc",
    per_page: "200",
  });
  const fetchedAt = now.toISOString();
  try {
    const response = await fetch(`https://api.inaturalist.org/v1/observations?${params}`, {
      headers: { "User-Agent": "Lumba/0.1 (NYC marine-life news app; cached proxy, ~2 requests/hour)" },
    });
    if (!response.ok) return { status: "unavailable", source: "iNaturalist", fetchedAt, reason: `iNaturalist HTTP ${response.status}` };
    const body = (await response.json()) as { results: INatObservation[] };
    const observations = body.results.map(normalize).filter((o): o is Observation => o !== null);
    return { status: "ok", source: "iNaturalist", fetchedAt, windowDays: WINDOW_DAYS, observations };
  } catch (error) {
    return { status: "unavailable", source: "iNaturalist", fetchedAt, reason: error instanceof Error ? error.message : "fetch failed" };
  }
}

interface NewsRow {
  id: string;
  url: string;
  title: string;
  publisher: string;
  published_at: string;
  area: string | null;
  groups: string;
  kind: NewsItem["kind"];
}

interface RunRow {
  feed: string;
  ran_at: string;
  ok: number;
  fetched: number;
  accepted: number;
  error: string | null;
}

async function readNews(db: D1Database): Promise<NewsResponse> {
  try {
    const items = await db
      .prepare("SELECT id, url, title, publisher, published_at, area, groups, kind FROM news_items ORDER BY published_at DESC LIMIT 500")
      .all<NewsRow>();
    const runs = await db.prepare("SELECT feed, ran_at, ok, fetched, accepted, error FROM ingest_runs ORDER BY feed").all<RunRow>();
    return {
      status: "ok",
      items: items.results.filter((r) => !isExcludedHeadline(r.title)).map((r) => ({
        id: r.id,
        url: r.url,
        title: r.title,
        publisher: r.publisher,
        publishedAt: r.published_at,
        area: r.area,
        groups: JSON.parse(r.groups) as ObservationGroup[],
        kind: r.kind,
      })),
      runs: runs.results.map(
        (r): FeedRun => ({ feed: r.feed, ranAt: r.ran_at, ok: r.ok === 1, fetched: r.fetched, accepted: r.accepted, error: r.error })
      ),
    };
  } catch (error) {
    return { status: "unavailable", reason: error instanceof Error ? error.message : "database error" };
  }
}

/* Responses are cached at the edge; failures only briefly, so an outage is not pinned for long. */
async function cached(request: Request, ctx: ExecutionContext, okSeconds: number, produce: () => Promise<{ status: string }>): Promise<Response> {
  const url = new URL(request.url);
  const key = new Request(url.origin + url.pathname);
  const hit = await caches.default.match(key);
  if (hit) return hit;
  const body = await produce();
  const maxAge = body.status === "ok" ? okSeconds : 60;
  const response = new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, max-age=${maxAge}` },
  });
  ctx.waitUntil(caches.default.put(key, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/observations") return cached(request, ctx, CACHE_SECONDS, () => fetchObservations(new Date()));
    if (pathname === "/api/news") return cached(request, ctx, 300, () => readNews(env.DB));
    return new Response("Not found", { status: 404 });
  },

  async scheduled(_controller, env, ctx): Promise<void> {
    ctx.waitUntil(ingestAll(env.DB).then(() => undefined));
  },
} satisfies ExportedHandler<Env>;
