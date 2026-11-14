import { EventRow } from "../components/EventRow";
import { RecencyStatus } from "../components/RecencyStatus";
import { ShoreGuidance } from "../components/ShoreGuidance";
import { Callout } from "../components/ui/Callout";
import { Panel } from "../components/ui/Panel";
import {
  ageInDays,
  areaOf,
  certaintyLabel,
  events,
  evidenceLabel,
  groupLabel,
  kindLabel,
  storyOf,
  type MarineEvent,
} from "../lib/catalog";
import { newsIndexFor, publishedDate, useNews } from "../lib/news";
import { Link } from "../lib/router";
import { today } from "../lib/today";
import { describeAge, formatDate, formatRange, recencyOf } from "../lib/time";

const accessLabel = { open: null, paywalled: "Paywalled", "login-required": "Login required" } as const;

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-xs uppercase tracking-wide text-gray-600">{term}</dt>
      <dd className="mt-0.5 font-text text-base text-black">{children}</dd>
    </div>
  );
}

export function EventPage({ event }: { event: MarineEvent }) {
  const area = areaOf(event);
  const { start, end, precision } = event.occurred;
  const age = ageInDays(event, today);
  const related = storyOf(event);
  const coverage = newsIndexFor(useNews(), events).byEvent.get(event.id) ?? [];
  const distress = event.kind === "stranding" || event.kind === "rescue";
  const counts = event.animals.filter((a) => a.count !== null);

  return (
    <article className="pb-8">
      <p className="font-text text-sm">
        <Link href="/#feed" className="text-ocean-600 underline hover:text-gray-600">
          <span className="font-mono">↑</span> All news and sightings
        </Link>
      </p>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wide text-gray-600">
        <span>{kindLabel[event.kind]}</span>
        <RecencyStatus recency={recencyOf(age)} />
      </p>
      <h1 className="mt-2 font-sans text-3xl font-bold tracking-tight text-black sm:text-4xl">{event.title}</h1>
      <p className="mt-3 font-text text-base text-gray-600">
        {formatRange(start, end, precision)} · {describeAge(age, precision)} · {area.name}
      </p>
      <p className="mt-6 max-w-prose font-text text-lg text-black">{event.summary}</p>

      {distress && (
        <div className="mt-6">
          <Callout tone="neutral" code="NOT A VIEWING CUE">
            This is about an animal in distress. Please don’t go looking for it. Report stranded animals to the NY Marine
            Rescue Center hotline, 631-369-9829.
          </Callout>
        </div>
      )}
      {age <= 14 && event.kind === "sighting" && (
        <div className="mt-6">
          <Callout tone="info" code="WHERE IS IT NOW?">
            Unknown. This is where and when the animal was documented. Animals move — watch from shore and keep your distance.
          </Callout>
        </div>
      )}

      <section aria-labelledby="facts" className="mt-8 border-t border-black pt-6">
        <h2 id="facts" className="font-sans text-xl font-bold text-black">
          What we know
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <Fact term="Animals">{event.animals.map((a) => a.species ?? groupLabel[a.group].one).join(", ")}</Fact>
          <Fact term="How many">{counts.length === 0 ? "Not stated by sources" : counts.map((a) => a.count).join(", ")}</Fact>
          <Fact term="When">
            {formatRange(start, end, precision)}
            {precision !== "day" && <span className="text-gray-600"> ({precision} only)</span>}
          </Fact>
          <Fact term="Where">
            {event.place.label}
            <span className="block text-sm text-gray-600">
              {event.place.precision === "area" ? "Approximate — sources give only the general area" : "A landmark named by the source"}
            </span>
          </Fact>
          <Fact term="Evidence">{evidenceLabel[event.evidence]}</Fact>
          <Fact term="Status">{certaintyLabel[event.certainty]}</Fact>
        </dl>
        <dl className="mt-5 space-y-4">
          {event.animals.some((a) => a.countNote) && (
            <Fact term="About the count">{event.animals.map((a) => a.countNote).filter(Boolean).join(" ")}</Fact>
          )}
          <Fact term="Based on">{event.basis}</Fact>
          {event.caveats && (
            <div className="border-l-2 border-goldenrod-500 pl-3">
              <Fact term="▲ Caveats">{event.caveats}</Fact>
            </div>
          )}
        </dl>
        <p className="mt-4 font-text text-sm text-gray-600">Added to the archive {formatDate(event.addedOn)}.</p>
      </section>

      <section aria-labelledby="sources" className="mt-8 border-t border-black pt-6">
        <h2 id="sources" className="font-sans text-xl font-bold text-black">
          Sources
        </h2>
        <ul className="mt-4 space-y-4">
          {event.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="font-text text-base text-ocean-600 underline hover:text-gray-600">
                {s.title} <span className="font-mono">↗</span>
              </a>
              <p className="mt-0.5 font-text text-sm text-gray-600">
                {s.publisher}
                {s.publishedOn ? ` · ${formatDate(s.publishedOn)}` : ""}
                {accessLabel[s.access] && ` · ${accessLabel[s.access]}`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {coverage.length > 0 && (
        <section aria-labelledby="coverage" className="mt-8 border-t border-black pt-6">
          <h2 id="coverage" className="font-sans text-xl font-bold text-black">
            More coverage
          </h2>
          <p className="mt-1 font-text text-sm text-gray-600">Headlines collected automatically around the same time. Not reviewed.</p>
          <ul className="mt-4 space-y-4">
            {coverage.map((item) => (
              <li key={item.id}>
                <a href={item.url} target="_blank" rel="noreferrer" className="font-text text-base text-ocean-600 underline hover:text-gray-600">
                  {item.title} <span className="font-mono">↗</span>
                </a>
                <p className="mt-0.5 font-text text-sm text-gray-600">
                  {item.publisher} · {formatDate(publishedDate(item))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="story" className="mt-8 border-t border-black pt-6">
          <h2 id="story" className="font-sans text-xl font-bold text-black">
            Same story
          </h2>
          <p className="mt-1 font-text text-sm text-gray-600">These reports are about the same animal or episode — not separate animals.</p>
          <div className="divide-y divide-gray-200">
            {related.map((e) => (
              <EventRow key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8">
        <Panel title="On the shore">
          <div className="p-4">
            <ShoreGuidance />
          </div>
        </Panel>
      </div>
    </article>
  );
}
