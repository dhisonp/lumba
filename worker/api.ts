/* Wire format of /api/observations, shared by the Worker and the app. */

export type ObservationGroup = "whale" | "dolphin" | "porpoise" | "seal" | "shark" | "ray" | "turtle" | "other";

export interface Observation {
  id: number;
  url: string;
  observedOn: string;
  commonName: string | null;
  scientificName: string;
  group: ObservationGroup;
  /* [lat, lng] as published; obscured records are dropped upstream, so this is the observer's point. */
  point: [number, number];
  accuracyMeters: number | null;
  placeGuess: string | null;
  qualityGrade: "research" | "needs_id" | "casual";
  observer: string;
  license: string | null;
}

export type ObservationsResponse =
  | { status: "ok"; source: "iNaturalist"; fetchedAt: string; windowDays: number; observations: Observation[] }
  | { status: "unavailable"; source: "iNaturalist"; fetchedAt: string; reason: string };

export type NewsKind = "sighting" | "stranding" | "rescue" | "incident" | "advisory" | "research" | "news";

/* An automatically ingested headline. Nothing here is inferred except area, groups and kind, which come from keyword rules. */
export interface NewsItem {
  id: string;
  url: string;
  title: string;
  publisher: string;
  publishedAt: string;
  area: string | null;
  groups: ObservationGroup[];
  kind: NewsKind;
}

export interface FeedRun {
  feed: string;
  ranAt: string;
  ok: boolean;
  fetched: number;
  accepted: number;
  error: string | null;
}

export type NewsResponse =
  | { status: "ok"; items: NewsItem[]; runs: FeedRun[] }
  | { status: "unavailable"; reason: string };
