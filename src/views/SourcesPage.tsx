import { Panel } from "../components/ui/Panel";
import { Status } from "../components/ui/Status";
import { events } from "../lib/catalog";
import { useObservations } from "../lib/observations";
import { useNews } from "../lib/news";
import { formatDate, todayInNewYork } from "../lib/time";
import { Link } from "../lib/router";
import type { Tone } from "../lib/tone";

type Mode = "automatic" | "curated" | "unavailable";

const modeTone: Record<Mode, Tone> = { automatic: "neutral", curated: "neutral", unavailable: "error" };

/* Tested 2026-11-13. Update the date and rows when a source changes. */
const sources: { name: string; url: string; mode: Mode; how: string }[] = [
  { name: "iNaturalist", url: "https://www.inaturalist.org", mode: "automatic", how: "Public API, no key. Recent wild, living whales, dolphins, porpoises, seals, sharks, rays, sea turtles and sunfish in the NYC box, cached 30 minutes. Records with blurred locations or marked dead are dropped." },
  { name: "Gotham Whale", url: "https://gothamwhale.org", mode: "curated", how: "No feed. Reports and social posts are linked by hand." },
  { name: "Atlantic Marine Conservation Society", url: "https://www.amseas.org", mode: "curated", how: "RSS feeds exist but stopped updating (2019, 2023). Stranding and necropsy reports linked by hand." },
  { name: "New York Marine Rescue Center", url: "https://nymarinerescue.org", mode: "curated", how: "RSS works but carries mostly events and fundraising. Rescue and release stories linked by hand." },
  { name: "NOAA Fisheries", url: "https://www.fisheries.noaa.gov", mode: "curated", how: "No news feed. Slow-zone and stranding map layers are public and could be automated next." },
  { name: "NYS DEC", url: "https://dec.ny.gov", mode: "curated", how: "RSS feed is empty. Press releases linked by hand." },
  { name: "WHOI / WCS listening buoys", url: "https://robots4whales.whoi.edu", mode: "curated", how: "Daily detections are published as an HTML table only, with no stated license. Cited by hand; automation waits on permission from WHOI." },
  { name: "Google News search", url: "https://news.google.com", mode: "automatic", how: "Two marine-life searches scoped to NYC and Long Island, read hourly as RSS. Headline, publisher and link only." },
  { name: "Local publishers' RSS", url: "https://gothamist.com", mode: "automatic", how: "Gothamist, ABC7, NY Post, amNY, West Side Rag, Brooklyn Paper, QNS, Rockaway Times, SILive, Patch, Long Island Press, Riverhead News-Review: read hourly, keyword-filtered. Curated events summarize in our own words; paywalled sources are marked." },
  { name: "WhaleMap", url: "https://whalemap.org", mode: "unavailable", how: "Data may not be reused without contributor permission." },
  { name: "Whale Alert", url: "https://www.ifaw.org", mode: "unavailable", how: "No public API; reports go to NOAA, not the public." },
  { name: "Happywhale", url: "https://happywhale.com", mode: "unavailable", how: "No documented public API." },
];

export function SourcesPage() {
  const feed = useObservations();
  const news = useNews();
  const publishers = new Set(events.flatMap((e) => e.sources.map((s) => s.publisher)));
  const links = events.reduce((n, e) => n + e.sources.length, 0);

  return (
    <div className="space-y-6 pb-8">
      <p className="font-text text-sm">
        <Link href="/" className="text-ocean-600 underline hover:text-gray-600">
          <span className="font-mono">↑</span> Home
        </Link>
      </p>
      <h1 className="font-sans text-3xl font-bold tracking-tight text-black sm:text-4xl">Sources and method</h1>
      <p className="max-w-prose font-text text-lg text-black">
        Lumba has two layers. <strong>Curated events</strong> are written up by hand from public reports, with dates
        checked and links to the originals — {events.length} events citing {links} links from {publishers.size}{" "}
        publishers. <strong>Automatic headlines</strong> are collected every hour from news feeds, matched to NYC marine
        life by keyword rules, and shown with their publication date and an “unreviewed” label. Nothing here is a live
        animal position.
      </p>

      <Panel title="Live feed status">
        <p className="p-4 font-text text-base">
          {feed.state === "loading" && <Status tone="neutral">Checking</Status>}
          {feed.state === "ok" && (
            <>
              <Status tone="success">Connected</Status> iNaturalist returned {feed.observations.length} usable
              observations from the past {feed.windowDays} days.
            </>
          )}
          {feed.state === "unavailable" && (
            <>
              <Status tone="error">Unavailable</Status> iNaturalist could not be reached ({feed.reason}). Curated
              events are unaffected.
            </>
          )}
        </p>
      </Panel>

      <Panel title="Automatic news feeds" meta="checked hourly">
        {news.state === "loading" && <p className="p-4 font-mono text-xs text-gray-600">○ Loading…</p>}
        {news.state === "unavailable" && (
          <p className="p-4 font-text text-base">
            <Status tone="error">Unavailable</Status> The headline store could not be read ({news.reason}).
          </p>
        )}
        {news.state === "ok" && news.runs.length === 0 && (
          <p className="p-4 font-text text-base">No ingestion has run yet. The first run happens within the hour after deploy.</p>
        )}
        {news.state === "ok" && news.runs.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {news.runs.map((run) => (
              <li key={run.feed} className="flex items-baseline justify-between gap-3 px-4 py-3">
                <span className="font-text text-base text-black">
                  {run.feed}
                  <span className="block text-sm text-gray-600">
                    {run.ok ? `${run.fetched} items read, ${run.accepted} marine headlines kept` : run.error} · {formatDate(todayInNewYork(new Date(run.ranAt)))}
                  </span>
                </span>
                <Status tone={run.ok ? "neutral" : "error"}>{run.ok ? "OK" : "Failed"}</Status>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Sources" meta="tested Nov 13, 2026">
        <ul className="divide-y divide-gray-200">
          {sources.map((s) => (
            <li key={s.name} className="px-4 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <a href={s.url} target="_blank" rel="noreferrer" className="font-text text-sm font-bold text-ocean-600 underline hover:text-gray-600">
                  {s.name}
                </a>
                <Status tone={modeTone[s.mode]}>{s.mode}</Status>
              </div>
              <p className="mt-1 font-text text-base text-black">{s.how}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="How to read an event">
        <dl className="divide-y divide-gray-200 font-text text-base">
          {[
            ["Date", "When the animal was seen or the event happened, not when an article ran. Coarser dates are labeled “month only”."],
            ["Location", "“Named place” means the source names a landmark, and the map point is that landmark. “Approximate area” means the source gives only a general area."],
            ["Status", "Documented: photos, video, responders, or an official record. Reported: a credible account without that. Unconfirmed: the identification or details are uncertain."],
            ["Same story", "Several reports about one animal are linked as one story. They are not separate animals."],
            ["Recent", `Within the past 14 days. Everything older stays in the archive, labeled with its age.`],
          ].map(([term, text]) => (
            <div key={term} className="px-4 py-3">
              <dt className="font-mono text-xs font-bold uppercase tracking-wide text-gray-600">{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Corrections and additions">
        <p className="p-4 font-text text-base">
          Each event is one JSON file in <code className="font-mono text-sm">content/events/</code>, checked against a
          schema on every build. See the README for the format.
        </p>
      </Panel>
    </div>
  );
}
