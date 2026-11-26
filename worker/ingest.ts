import type { FeedRun } from "./api";
import { classify } from "./classify";
import { parseRss, type FeedItem } from "./rss";

/*
 * Hourly ingestion: read each feed, keep NYC marine-life headlines, store them in D1. Only the
 * headline, link, publisher and publication time are stored; nothing is fetched from the article.
 */

interface Feed {
  id: string;
  url: string;
  /* null: the item carries its own publisher (Google News <source>). */
  publisher: string | null;
}

const google = (query: string, days = 7) =>
  `https://news.google.com/rss/search?${new URLSearchParams({ q: `${query} when:${days}d`, hl: "en-US", gl: "US", ceid: "US:en" })}`;

/* Bing's RSS search ignores long OR queries, so it gets several short ones; classify() does the filtering. */
const bing = (query: string) => `https://www.bing.com/news/search?${new URLSearchParams({ q: query, format: "RSS", setlang: "en-us" })}`;
const BING_QUERIES = ["whale New York", "whale Long Island", "humpback Hudson", "dolphin New York", "shark Rockaway", "shark Long Island", "seal Long Island", "sea turtle Long Island", "Gotham Whale"];

const ANIMALS = '(whale OR whales OR humpback OR dolphin OR dolphins OR porpoise OR seal OR seals OR shark OR sharks OR "sea turtle" OR "sea turtles" OR stingray)';

export const feeds: Feed[] = [
  { id: "google-news-nyc", publisher: null, url: google(`${ANIMALS} (Hudson OR Rockaway OR "Staten Island" OR "East River" OR "Coney Island" OR "New York Harbor" OR "Jamaica Bay" OR NYC OR "New York City")`) },
  { id: "google-news-long-island", publisher: null, url: google(`${ANIMALS} ("Long Island" OR Hamptons OR Montauk OR "Fire Island" OR "Jones Beach" OR "Long Beach" OR "Long Island Sound")`) },
  { id: "google-news-rescue", publisher: null, url: google('"New York Marine Rescue Center"', 30) },
  { id: "google-news-jersey-shore", publisher: null, url: google('(whale OR dolphin OR seal OR shark OR "sea turtle") ("Sandy Hook" OR "Jersey Shore")', 30) },
  ...BING_QUERIES.map((q) => ({ id: `bing-${q.toLowerCase().replace(/\s+/g, "-")}`, publisher: null, url: bing(q) })),
  { id: "gothamist", publisher: "Gothamist", url: "https://gothamist.com/feed" },
  { id: "abc7ny", publisher: "ABC7 New York", url: "https://abc7ny.com/feed/" },
  { id: "nypost-metro", publisher: "New York Post", url: "https://nypost.com/metro/feed/" },
  { id: "amny", publisher: "amNY", url: "https://www.amny.com/feed/" },
  { id: "west-side-rag", publisher: "West Side Rag", url: "https://www.westsiderag.com/feed" },
  { id: "brooklyn-paper", publisher: "Brooklyn Paper", url: "https://www.brooklynpaper.com/feed/" },
  { id: "qns", publisher: "QNS", url: "https://qns.com/feed/" },
  { id: "rockaway-times", publisher: "The Rockaway Times", url: "https://www.rockawaytimes.com/feed/" },
  { id: "silive", publisher: "SILive", url: "https://www.silive.com/arc/outboundfeeds/rss/?outputType=xml" },
  { id: "patch-nyc", publisher: "Patch", url: "https://patch.com/feeds/aol/new-york/new-york-city" },
  { id: "long-island-press", publisher: "Long Island Press", url: "https://www.longislandpress.com/feed/" },
  { id: "riverhead-news-review", publisher: "Riverhead News-Review", url: "https://riverheadnewsreview.timesreview.com/feed/" },
  { id: "nymrc", publisher: "New York Marine Rescue Center", url: "https://nymarinerescue.org/feed/" },
];

/* Search feeds resurface years-old pages; anything older than this on first sight is not news. */
const MAX_AGE_DAYS = 45;
const USER_AGENT = "Lumba/0.1 (NYC marine-life news reader; polls hourly)";

export function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/* Google News titles end in " - Publisher"; the publisher is also in <source>. */
export function splitPublisher(item: FeedItem, feed: Feed): { title: string; publisher: string } {
  if (feed.publisher !== null) return { title: item.title, publisher: feed.publisher };
  const publisher = item.source ?? item.title.split(" - ").at(-1) ?? "Unknown";
  const suffix = ` - ${publisher}`;
  return { title: item.title.endsWith(suffix) ? item.title.slice(0, -suffix.length) : item.title, publisher };
}

async function idFor(title: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalizeTitle(title)));
  return [...new Uint8Array(digest).slice(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function ingestFeed(db: D1Database, feed: Feed, now: Date): Promise<FeedRun> {
  const ranAt = now.toISOString();
  try {
    const response = await fetch(feed.url, { headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const items = parseRss(await response.text());
    const oldest = now.getTime() - MAX_AGE_DAYS * 86_400_000;

    const statements: D1PreparedStatement[] = [];
    for (const item of items) {
      if (!item.publishedAt || Date.parse(item.publishedAt) < oldest || Date.parse(item.publishedAt) > now.getTime() + 3_600_000) continue;
      const { title, publisher } = splitPublisher(item, feed);
      const tags = classify(title, item.description);
      if (!tags) continue;
      statements.push(
        db
          .prepare(
            `INSERT INTO news_items (id, url, title, publisher, published_at, first_seen_at, feed, area, groups, kind)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
             ON CONFLICT (id) DO UPDATE SET
               url = CASE WHEN news_items.url LIKE 'https://news.google.com/%' AND excluded.url NOT LIKE 'https://news.google.com/%' THEN excluded.url ELSE news_items.url END,
               publisher = CASE WHEN news_items.url LIKE 'https://news.google.com/%' AND excluded.url NOT LIKE 'https://news.google.com/%' THEN excluded.publisher ELSE news_items.publisher END,
               area = excluded.area, groups = excluded.groups, kind = excluded.kind`
          )
          .bind(await idFor(title), item.link, title, publisher, item.publishedAt, ranAt, feed.id, tags.area, JSON.stringify(tags.groups), tags.kind)
      );
    }
    if (statements.length > 0) await db.batch(statements);
    return { feed: feed.id, ranAt, ok: true, fetched: items.length, accepted: statements.length, error: null };
  } catch (error) {
    return { feed: feed.id, ranAt, ok: false, fetched: 0, accepted: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

export async function ingestAll(db: D1Database, now: Date = new Date()): Promise<FeedRun[]> {
  const runs = await Promise.all(feeds.map((feed) => ingestFeed(db, feed, now)));
  await db.batch(
    runs.map((r) =>
      db
        .prepare(
          `INSERT INTO ingest_runs (feed, ran_at, ok, fetched, accepted, error) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
           ON CONFLICT (feed) DO UPDATE SET ran_at = excluded.ran_at, ok = excluded.ok, fetched = excluded.fetched, accepted = excluded.accepted, error = excluded.error`
        )
        .bind(r.feed, r.ranAt, r.ok ? 1 : 0, r.fetched, r.accepted, r.error)
    )
  );
  return runs;
}
