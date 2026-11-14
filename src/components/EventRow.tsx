import { ageInDays, areaOf, describeAnimals, events, kindLabel, type MarineEvent } from "../lib/catalog";
import { newsIndexFor, useNews } from "../lib/news";
import { Link } from "../lib/router";
import { today } from "../lib/today";
import { describeAge, formatRange, recencyOf } from "../lib/time";
import { RecencyStatus } from "./RecencyStatus";

export function EventRow({ event }: { event: MarineEvent }) {
  const coverage = newsIndexFor(useNews(), events).byEvent.get(event.id)?.length ?? 0;
  const { start, end, precision } = event.occurred;
  const age = ageInDays(event, today);

  return (
    <article className="relative py-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-wide text-gray-600">
          {kindLabel[event.kind]} · <time dateTime={start}>{formatRange(start, end, precision)}</time>
        </p>
        <RecencyStatus recency={recencyOf(age)} />
      </div>
      <h3 className="mt-1.5 font-sans text-lg font-bold leading-snug text-black">
        <Link href={`/event/${event.id}`} className="after:absolute after:inset-0 hover:underline">
          {event.title}
        </Link>
      </h3>
      <p className="mt-1 font-text text-base text-black">
        {describeAnimals(event)} · {areaOf(event).shortName}
      </p>
      <p className="mt-1.5 font-text text-sm text-gray-600">
        {describeAge(age, precision)} · {event.sources.length} source{event.sources.length === 1 ? "" : "s"}
        {coverage > 0 && ` + ${coverage} news article${coverage === 1 ? "" : "s"}`}
        {event.certainty === "uncertain" && " · unconfirmed"}
      </p>
    </article>
  );
}
