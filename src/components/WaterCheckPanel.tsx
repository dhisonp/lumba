import { areas, events, type Area } from "../lib/catalog";
import { cn } from "../lib/cn";
import { newsIndexFor, useNews } from "../lib/news";
import { useObservations } from "../lib/observations";
import { Link } from "../lib/router";
import { today } from "../lib/today";
import { formatDate, MONTH_DAYS } from "../lib/time";
import { toneBorder, toneGlyph, toneText } from "../lib/tone";
import { checkWater } from "../lib/waterCheck";
import { Status } from "./ui/Status";

export function WaterCheckPanel({ area }: { area: Area }) {
  const feed = useObservations();
  const news = useNews();
  const check = checkWater(area, events, feed, newsIndexFor(news, events).clusters, areas, today);
  return (
    <section aria-labelledby="water-check" className="border border-black bg-white p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="water-check" className="font-mono text-xs font-bold uppercase tracking-wide text-black">
          Keep an eye on the water?
        </h2>
        <span className="font-mono text-xs text-gray-600">{formatDate(today)}</span>
      </div>
      <div className="mt-4">
        <Status tone={check.status.tone}>{check.status.word}</Status>
        <p className="mt-1.5 font-sans text-xl font-bold leading-snug text-black">{check.headline}</p>
      </div>
      <ul className="mt-5 space-y-4">
        {check.lines.map((line, i) => (
          <li key={i} className={cn("border-l-2 pl-3", line.tone === "neutral" ? "border-gray-200" : toneBorder[line.tone])}>
            <p className={cn("font-mono text-xs font-bold uppercase tracking-wide", toneText[line.tone])}>
              <span aria-hidden="true">{toneGlyph[line.tone]} </span>
              {line.code}
            </p>
            <p className="mt-1 font-text text-base text-black">
              {line.text}{" "}
              {line.eventId && (
                <Link href={`/event/${line.eventId}`} className="whitespace-nowrap text-ocean-600 underline hover:text-gray-600">
                  Details <span className="font-mono">→</span>
                </Link>
              )}
              {line.url && (
                <a href={line.url} target="_blank" rel="noreferrer" className="whitespace-nowrap text-ocean-600 underline hover:text-gray-600">
                  Read <span className="font-mono">↗</span>
                </a>
              )}
            </p>
          </li>
        ))}
        {(feed.state === "loading" || news.state === "loading") && (
          <li className="font-mono text-xs text-gray-600">○ Loading live sources…</li>
        )}
      </ul>
      <p className="mt-5 border-t border-gray-200 pt-3 font-text text-sm text-gray-600">
        Built from curated reports dated within {MONTH_DAYS} days, automatic news headlines, iNaturalist observations
        and cited seasonal notes. A summary of what was reported — not a forecast, a live position, or a swimming-safety
        check.
      </p>
    </section>
  );
}
