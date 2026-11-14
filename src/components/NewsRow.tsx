import { findArea } from "../lib/catalog";
import { publishedDate, type NewsCluster } from "../lib/news";
import { today } from "../lib/today";
import { daysBetween, describeAge, formatDate } from "../lib/time";

/* Automatically collected headlines, shown with their publication date and labeled as unreviewed. */
export function NewsRow({ cluster }: { cluster: NewsCluster }) {
  const [lead, ...rest] = cluster.items;
  if (!lead) return null;
  const area = cluster.area ? findArea(cluster.area) : undefined;
  return (
    <article className="py-5">
      <p className="font-mono text-xs uppercase tracking-wide text-gray-600">
        In the news · published {formatDate(cluster.date)}
      </p>
      <h3 className="mt-1.5 font-sans text-lg font-bold leading-snug text-black">
        <a href={lead.url} target="_blank" rel="noreferrer" className="hover:underline">
          {lead.title} <span className="font-mono text-base">↗</span>
        </a>
      </h3>
      <p className="mt-1 font-text text-base text-black">
        {lead.publisher}
        {area ? ` · ${area.shortName}` : " · NYC area"}
      </p>
      <p className="mt-1.5 font-text text-sm text-gray-600">
        {describeAge(daysBetween(cluster.date, today))} · collected automatically, not yet reviewed
      </p>
      {rest.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer font-text text-sm text-ocean-600 underline">
            {rest.length} more article{rest.length === 1 ? "" : "s"} on this story
          </summary>
          <ul className="mt-2 space-y-2 border-l-2 border-gray-200 pl-3">
            {rest.map((item) => (
              <li key={item.id} className="font-text text-sm">
                <a href={item.url} target="_blank" rel="noreferrer" className="text-ocean-600 underline hover:text-gray-600">
                  {item.title}
                </a>
                <span className="text-gray-600"> — {item.publisher}, {formatDate(publishedDate(item))}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
