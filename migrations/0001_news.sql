-- Automatically ingested headlines. Only facts the feed states are stored: no article text.
CREATE TABLE news_items (
  id TEXT PRIMARY KEY,             -- normalized headline + publisher, so the same story from two feeds is one row
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  published_at TEXT NOT NULL,      -- ISO date-time from the feed; the publication time, never the event time
  first_seen_at TEXT NOT NULL,
  feed TEXT NOT NULL,
  area TEXT,                       -- null when the headline names only the metro area
  groups TEXT NOT NULL,            -- JSON array of animal groups
  kind TEXT NOT NULL
);
CREATE INDEX news_items_published ON news_items (published_at DESC);

CREATE TABLE ingest_runs (
  feed TEXT PRIMARY KEY,
  ran_at TEXT NOT NULL,
  ok INTEGER NOT NULL,
  fetched INTEGER NOT NULL,
  accepted INTEGER NOT NULL,
  error TEXT
);
