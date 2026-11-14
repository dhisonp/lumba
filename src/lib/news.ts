import { useSyncExternalStore } from "react";
import type { NewsItem, NewsResponse, FeedRun, ObservationGroup } from "../../worker/api";
import { groupsOf, lastDay, type MarineEvent } from "./catalog";
import { daysBetween, todayInNewYork, type IsoDate } from "./time";

export type { NewsItem, FeedRun };

/*
 * Automatically collected headlines. They carry a publication date, not an event date, and their
 * area and animal tags come from keyword rules. Articles that match a curated event are folded into
 * it as extra coverage; the rest are grouped so several articles about one animal read as one story.
 */

export type NewsFeed = { state: "loading" } | { state: "ok"; items: NewsItem[]; runs: FeedRun[] } | { state: "unavailable"; reason: string };

export interface NewsCluster {
  id: string;
  /* Newest publication date in the cluster, New York time. */
  date: IsoDate;
  area: string | null;
  groups: ObservationGroup[];
  items: NewsItem[];
}

export function publishedDate(item: NewsItem): IsoDate {
  return todayInNewYork(new Date(item.publishedAt));
}

/* An article covers a curated event if it shares an animal and area and appeared during or just after it. */
function covers(event: MarineEvent, item: NewsItem): boolean {
  if (item.area !== null && item.area !== event.area) return false;
  if (!item.groups.some((g) => groupsOf(event).includes(g))) return false;
  const published = publishedDate(item);
  return daysBetween(event.occurred.start, published) >= -1 && daysBetween(lastDay(event), published) <= 4;
}

export interface NewsIndex {
  byEvent: Map<string, NewsItem[]>;
  clusters: NewsCluster[];
}

const CLUSTER_DAYS = 3;

export function indexNews(items: readonly NewsItem[], events: readonly MarineEvent[]): NewsIndex {
  const byEvent = new Map<string, NewsItem[]>();
  const loose: NewsItem[] = [];
  for (const item of items) {
    const matches = events.filter((e) => covers(e, item));
    const nearest = matches.sort(
      (a, b) => Math.abs(daysBetween(lastDay(a), publishedDate(item))) - Math.abs(daysBetween(lastDay(b), publishedDate(item)))
    )[0];
    if (nearest) byEvent.set(nearest.id, [...(byEvent.get(nearest.id) ?? []), item]);
    else loose.push(item);
  }

  const clusters: NewsCluster[] = [];
  for (const item of [...loose].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))) {
    const date = publishedDate(item);
    const home = clusters.find(
      (c) =>
        (c.area === item.area || c.area === null || item.area === null) &&
        c.groups.some((g) => item.groups.includes(g)) &&
        Math.abs(daysBetween(date, c.items.at(-1) ? publishedDate(c.items.at(-1)!) : c.date)) <= CLUSTER_DAYS
    );
    if (home) {
      home.items.push(item);
      home.area ??= item.area;
      home.groups = [...new Set([...home.groups, ...item.groups])];
    } else {
      clusters.push({ id: item.id, date, area: item.area, groups: [...item.groups], items: [item] });
    }
  }
  return { byEvent, clusters };
}

const indexes = new WeakMap<NewsItem[], NewsIndex>();

/* Indexing is pure and the feed only changes once per page load, so cache per item list. */
export function newsIndexFor(feed: NewsFeed, events: readonly MarineEvent[]): NewsIndex {
  if (feed.state !== "ok") return { byEvent: new Map(), clusters: [] };
  let index = indexes.get(feed.items);
  if (!index) {
    index = indexNews(feed.items, events);
    indexes.set(feed.items, index);
  }
  return index;
}

let feed: NewsFeed = { state: "loading" };
let started = false;
const listeners = new Set<() => void>();

async function load() {
  try {
    const response = await fetch("/api/news");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = (await response.json()) as NewsResponse;
    feed = body.status === "ok" ? { state: "ok", items: body.items, runs: body.runs } : { state: "unavailable", reason: body.reason };
  } catch (error) {
    feed = { state: "unavailable", reason: error instanceof Error ? error.message : "network error" };
  }
  listeners.forEach((l) => l());
}

export function useNews(): NewsFeed {
  return useSyncExternalStore(
    (listener) => {
      if (!started) {
        started = true;
        void load();
      }
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => feed
  );
}
