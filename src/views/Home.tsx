import { lazy, Suspense, useMemo, useState } from "react";
import { animalGroups } from "../../content/vocabulary";
import { EventRow } from "../components/EventRow";
import { NearestPlace } from "../components/NearestPlace";
import { NewsRow } from "../components/NewsRow";
import { ShoreGuidance } from "../components/ShoreGuidance";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { Panel } from "../components/ui/Panel";
import { Section } from "../components/ui/Section";
import { Select } from "../components/ui/Select";
import { Status } from "../components/ui/Status";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../components/ui/Table";
import { areas, events, groupLabel, groupsOf, lastDay, type AnimalGroup, type AreaId, type MarineEvent } from "../lib/catalog";
import { applyFilters, filtersToHref, noFilters, periodParam, type Filters, type Period } from "../lib/filters";
import { newsIndexFor, useNews, type NewsCluster } from "../lib/news";
import { useObservations } from "../lib/observations";
import { Link, navigate } from "../lib/router";
import { today } from "../lib/today";
import { daysBetween, formatDate, formatMonthKey, monthKey, MONTH_DAYS, RECENT_DAYS, YEAR_DAYS, yearOf, type IsoDate } from "../lib/time";
import { areaForPoint, checkWater } from "../lib/waterCheck";

const MapView = lazy(() => import("../components/MapView"));

const PAGE = 20;

/* One timeline of curated events and automatic news, each dated by what it actually knows. */
type Entry = { type: "event"; date: IsoDate; event: MarineEvent } | { type: "news"; date: IsoDate; cluster: NewsCluster };

function clusterMatches(cluster: NewsCluster, filters: Filters): boolean {
  const age = daysBetween(cluster.date, today);
  const period = filters.period;
  return (
    (filters.area === null || cluster.area === filters.area) &&
    (filters.animal === null || cluster.groups.includes(filters.animal)) &&
    (period.kind === "all" ||
      (period.kind === "month" && age <= MONTH_DAYS) ||
      (period.kind === "year" && age <= YEAR_DAYS) ||
      (period.kind === "calendar-year" && yearOf(cluster.date) === period.year))
  );
}

function useTimeline(filters: Filters) {
  const news = useNews();
  const index = newsIndexFor(news, events);
  return useMemo(() => {
    const entries: Entry[] = [
      ...applyFilters(events, filters, today).map((event): Entry => ({ type: "event", date: lastDay(event), event })),
      ...index.clusters.filter((c) => clusterMatches(c, filters)).map((cluster): Entry => ({ type: "news", date: cluster.date, cluster })),
    ];
    entries.sort((a, b) => b.date.localeCompare(a.date));
    return { entries, newsState: news.state };
  }, [filters, index, news.state]);
}

function EntryRow({ entry }: { entry: Entry }) {
  return entry.type === "event" ? (
    <EventRow event={entry.event} />
  ) : (
    <NewsRow cluster={entry.cluster} />
  );
}

const entryKey = (entry: Entry) => (entry.type === "event" ? entry.event.id : `news-${entry.cluster.id}`);

export function Home({ filters }: { filters: Filters }) {
  return (
    <>
      <Latest />
      <AtTheWater />
      <Feed filters={filters} />
      <Browse />
      <Section id="shore" title="On the shore" lede="How to watch without disturbing anything.">
        <ShoreGuidance />
      </Section>
    </>
  );
}

function Latest() {
  const { entries } = useTimeline(noFilters);
  const recent = entries.filter((e) => daysBetween(e.date, today) <= MONTH_DAYS);
  const shown = (recent.length > 0 ? recent : entries).slice(0, 3);
  return (
    <Section
      id="latest"
      title="Latest"
      lede={recent.length > 0 ? undefined : `Nothing new in the past ${MONTH_DAYS} days. The most recent, with their real dates:`}
    >
      <div className="divide-y divide-gray-200 border-y border-black">
        {shown.map((entry) => (
          <EntryRow key={entryKey(entry)} entry={entry} />
        ))}
      </div>
    </Section>
  );
}

function AtTheWater() {
  const feed = useObservations();
  const news = useNews();
  const clusters = newsIndexFor(news, events).clusters;
  return (
    <Section id="places" title="At the water" lede="Pick a waterfront to see what has been reported nearby, and how long ago.">
      <ul className="grid gap-3 sm:grid-cols-2">
        {areas.map((area) => {
          const check = checkWater(area, events, feed, clusters, areas, today);
          return (
            <li key={area.id}>
              <Link href={`/place/${area.id}`} className="block h-full border border-black bg-white p-4 hover:bg-gray-50">
                <span className="block font-sans text-lg font-bold text-black">{area.name}</span>
                <span className="mt-1 block">
                  <Status tone={check.status.tone}>{check.status.word}</Status>
                </span>
                <span className="mt-2 block font-text text-base text-black">
                  {check.headline} <span className="font-mono text-ocean-600">→</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <NearestPlace />
    </Section>
  );
}

function Feed({ filters }: { filters: Filters }) {
  const [view, setView] = useState<"list" | "map">("list");
  const [limit, setLimit] = useState(PAGE);
  const feed = useObservations();
  const { entries, newsState } = useTimeline(filters);
  const shown = entries.slice(0, limit);
  const filtered = filters.area !== null || filters.animal !== null || filters.period.kind !== "all";
  const curated = entries.filter((e) => e.type === "event").length;

  const update = (next: Partial<Filters>) => {
    setLimit(PAGE);
    navigate(filtersToHref({ ...filters, ...next }), { replace: true, keepScroll: true });
  };

  const mapEvents = entries.flatMap((e) => (e.type === "event" ? [e.event] : []));
  const mapObservations =
    feed.state === "ok"
      ? feed.observations.filter(
          (o) =>
            (filters.area === null || areaForPoint(o.point, areas) === filters.area) &&
            (filters.animal === null || o.group === filters.animal)
        )
      : [];

  const byMonth = new Map<string, Entry[]>();
  for (const entry of shown) {
    const key = monthKey(entry.date);
    byMonth.set(key, [...(byMonth.get(key) ?? []), entry]);
  }
  const years = [...new Set(events.map((e) => yearOf(lastDay(e))))].sort((a, b) => b - a);

  return (
    <Section id="feed" title="News and sightings" lede="Curated reports with sources, plus headlines collected automatically every hour.">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="Waters">
          {(control) => (
            <Select {...control} value={filters.area ?? ""} onChange={(e) => update({ area: (e.target.value || null) as AreaId | null })}>
              <option value="">All waters</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Animals">
          {(control) => (
            <Select {...control} value={filters.animal ?? ""} onChange={(e) => update({ animal: (e.target.value || null) as AnimalGroup | null })}>
              <option value="">All animals</option>
              {animalGroups.map((g) => (
                <option key={g} value={g}>
                  {groupLabel[g].many}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="When">
          {(control) => (
            <Select
              {...control}
              value={periodParam(filters.period) ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                const period: Period =
                  v === "30d" ? { kind: "month" } : v === "12m" ? { kind: "year" } : v ? { kind: "calendar-year", year: Number(v) } : { kind: "all" };
                update({ period });
              }}
            >
              <option value="">Any time</option>
              <option value="30d">Past 30 days</option>
              <option value="12m">Past 12 months</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-text text-sm text-gray-600" aria-live="polite">
          <span className="font-bold text-black">{entries.length}</span> results · {curated} curated, {entries.length - curated} automatic
          {newsState === "unavailable" && " (news feed unavailable)"}
          {filtered && (
            <>
              {" · "}
              <Link href={filtersToHref(noFilters, "#feed")} className="text-ocean-600 underline hover:text-gray-600">
                Clear filters
              </Link>
            </>
          )}
        </p>
        <div role="group" aria-label="View" className="flex border border-black">
          {(["list", "map"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={
                view === v
                  ? "min-h-11 bg-black px-4 font-mono text-xs font-bold uppercase tracking-wide text-white"
                  : "min-h-11 bg-white px-4 font-mono text-xs uppercase tracking-wide text-gray-600 hover:bg-gray-100"
              }
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {view === "map" ? (
          <div className="border border-black">
            <Suspense fallback={<p className="p-4 font-mono text-xs text-gray-600">○ Loading map…</p>}>
              <MapView events={mapEvents} observations={mapObservations} focus={areas.find((a) => a.id === filters.area) ?? null} />
            </Suspense>
            <p className="border-t border-gray-200 px-4 py-3 font-text text-sm text-gray-600">
              Points mark landmarks named in reports, not where animals are now. Black = past {RECENT_DAYS} days. Automatic
              headlines have no map position and appear in the list only.
            </p>
          </div>
        ) : entries.length === 0 ? (
          <p className="border-y border-black py-6 font-text text-base text-black">
            Nothing reported for this combination. Try a wider time range or “All waters”. No reports does not mean no animals.
          </p>
        ) : (
          [...byMonth].map(([key, list]) => (
            <div key={key} className="mb-6">
              <h3 className="border-b border-black pb-2 font-mono text-xs font-bold uppercase tracking-wide text-black">
                {formatMonthKey(key)}
              </h3>
              <div className="divide-y divide-gray-200">
                {list.map((entry) => (
                  <EntryRow key={entryKey(entry)} entry={entry} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
      {view === "list" && entries.length > limit && (
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="font-text text-sm text-gray-600">
            Showing {shown.length} of {entries.length}
          </span>
          <Button variant="secondary" onClick={() => setLimit(limit + PAGE)}>
            Show {Math.min(PAGE, entries.length - limit)} more
          </Button>
        </div>
      )}
    </Section>
  );
}

function Browse() {
  const href = (next: Partial<Filters>) => filtersToHref({ ...noFilters, ...next }, "#feed");
  const latestOf = (list: readonly MarineEvent[]) => (list[0] ? formatDate(lastDay(list[0]), list[0].occurred.precision) : "—");
  const animals = animalGroups
    .map((g) => ({ group: g, list: events.filter((e) => groupsOf(e).includes(g)) }))
    .filter((row) => row.list.length > 0);
  const years = [...new Set(events.map((e) => yearOf(lastDay(e))))].sort((a, b) => b - a);

  return (
    <Section id="browse" title="Browse the archive" lede="Every curated event stays here with its real date, back to 2016.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Panel title="By animal">
          <Table label="Events by animal" framed={false}>
            <TableHead>
              <tr>
                <TableHeaderCell>Animal</TableHeaderCell>
                <TableHeaderCell align="right">Events</TableHeaderCell>
                <TableHeaderCell align="right">Latest</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {animals.map(({ group, list }) => (
                <TableRow key={group}>
                  <TableCell variant="text">
                    <Link href={href({ animal: group })} className="text-ocean-600 underline hover:text-gray-600">
                      {groupLabel[group].many}
                    </Link>
                  </TableCell>
                  <TableCell align="right">{list.length}</TableCell>
                  <TableCell align="right">{latestOf(list)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
        <Panel title="By year">
          <Table label="Events by year" framed={false}>
            <TableHead>
              <tr>
                <TableHeaderCell>Year</TableHeaderCell>
                <TableHeaderCell align="right">Events</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {years.map((y) => (
                <TableRow key={y}>
                  <TableCell variant="text">
                    <Link href={href({ period: { kind: "calendar-year", year: y } })} className="text-ocean-600 underline hover:text-gray-600">
                      {y}
                    </Link>
                  </TableCell>
                  <TableCell align="right">{applyFilters(events, { ...noFilters, period: { kind: "calendar-year", year: y } }, today).length}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
      <div className="mt-4">
        <Panel title="By place">
          <Table label="Events by place" framed={false}>
            <TableHead>
              <tr>
                <TableHeaderCell>Place</TableHeaderCell>
                <TableHeaderCell align="right">Events</TableHeaderCell>
                <TableHeaderCell align="right">Latest</TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {areas.map((a) => {
                const list = events.filter((e) => e.area === a.id);
                return (
                  <TableRow key={a.id}>
                    <TableCell variant="text">
                      <Link href={`/place/${a.id}`} className="text-ocean-600 underline hover:text-gray-600">
                        {a.shortName}
                      </Link>
                    </TableCell>
                    <TableCell align="right">{list.length}</TableCell>
                    <TableCell align="right">{latestOf(list)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </Section>
  );
}
