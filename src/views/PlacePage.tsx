import { lazy, Suspense } from "react";
import { EventRow } from "../components/EventRow";
import { NewsRow } from "../components/NewsRow";
import { newsIndexFor, useNews } from "../lib/news";
import { WaterCheckPanel } from "../components/WaterCheckPanel";
import { Panel } from "../components/ui/Panel";
import { areas, events, type Area } from "../lib/catalog";
import { useObservations } from "../lib/observations";
import { Link } from "../lib/router";
import { today } from "../lib/today";
import { daysBetween, formatDate, MONTH_DAYS } from "../lib/time";
import { areaForPoint } from "../lib/waterCheck";

const MapView = lazy(() => import("../components/MapView"));

export function PlacePage({ area }: { area: Area }) {
  const here = events.filter((e) => e.area === area.id);
  const feed = useObservations();
  const news = useNews();
  const headlines = newsIndexFor(news, events).clusters.filter((c) => c.area === area.id);
  const observations =
    feed.state === "ok"
      ? feed.observations.filter((o) => areaForPoint(o.point, areas) === area.id)
      : [];
  const recentObservations = observations.filter((o) => daysBetween(o.observedOn, today) <= MONTH_DAYS);

  return (
    <div className="pb-8">
      <p className="font-text text-sm">
        <Link href="/#places" className="text-ocean-600 underline hover:text-gray-600">
          <span className="font-mono">↑</span> All waterfronts
        </Link>
      </p>
      <h1 className="mt-6 font-sans text-3xl font-bold tracking-tight text-black sm:text-4xl">{area.name}</h1>
      <p className="mt-3 max-w-prose font-text text-lg text-black">{area.description}</p>

      <div className="mt-8 space-y-6">
        <WaterCheckPanel area={area} />

        <Panel title="Documented here" meta={`${here.length} events, newest first`}>
          {here.length === 0 ? (
            <p className="p-4 font-text text-sm">No curated events for this area yet.</p>
          ) : (
            <div className="divide-y divide-gray-200 px-4">
              {here.map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
            </div>
          )}
        </Panel>

        {headlines.length > 0 && (
          <Panel title="In the news" meta="automatic · unreviewed">
            <div className="divide-y divide-gray-200 px-4">
              {headlines.map((c) => (
                <NewsRow key={c.id} cluster={c} />
              ))}
            </div>
          </Panel>
        )}

        <Panel title="Community observations" meta={`iNaturalist · past ${MONTH_DAYS} days`}>
          {feed.state === "loading" && <p className="p-4 font-mono text-xs text-gray-600">○ Loading…</p>}
          {feed.state === "unavailable" && (
            <p className="p-4 font-text text-sm text-red-600">
              <span className="font-mono">■</span> iNaturalist could not be reached ({feed.reason}). Curated events above
              are unaffected.
            </p>
          )}
          {feed.state === "ok" && recentObservations.length === 0 && (
            <p className="p-4 font-text text-sm">
              No public observations inside this area in the past {MONTH_DAYS} days. No reports does not mean no animals.
            </p>
          )}
          {recentObservations.length > 0 && (
            <ul className="divide-y divide-gray-200">
              {recentObservations.map((o) => (
                <li key={o.id} className="px-4 py-3">
                  <a href={o.url} target="_blank" rel="noreferrer" className="font-text text-base text-ocean-600 underline hover:text-gray-600">
                    {o.commonName ?? o.scientificName} <span className="font-mono">↗</span>
                  </a>
                  <p className="mt-0.5 font-text text-sm text-gray-600">
                    {formatDate(o.observedOn)} · {o.qualityGrade === "research" ? "research grade" : "needs ID"} · by {o.observer}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-gray-200 px-4 py-3 font-text text-sm text-gray-600">
            Submitted by the public to iNaturalist and not verified by us; identifications may change. Records with hidden or blurred locations (many sharks) and animals marked dead are left out.
          </p>
        </Panel>

        <Panel title="Map" meta="dashed box = area boundary used here">
          <Suspense fallback={<p className="p-4 font-mono text-xs text-gray-600">○ Loading map…</p>}>
            <MapView events={here} observations={recentObservations} focus={area} />
          </Suspense>
        </Panel>

        {area.seasonal.length > 0 && (
          <Panel title="Seasonal context" meta="sources">
            <ul className="divide-y divide-gray-200">
              {area.seasonal.map((note) => (
                <li key={note.text} className="px-4 py-4 font-text text-base">
                  {note.text}
                  <span className="mt-1 block font-text text-sm text-gray-600">
                    {note.sources.map((s, i) => (
                      <span key={s.url}>
                        {i > 0 && " · "}
                        <a href={s.url} target="_blank" rel="noreferrer" className="text-ocean-600 underline hover:text-gray-600">
                          {s.publisher}
                        </a>
                        {s.publishedOn && `, ${formatDate(s.publishedOn)}`}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}
