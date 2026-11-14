/*
 * Minimal RSS 2.0 reader for the handful of fields we keep. Workers have no DOMParser, and these
 * feeds are well-formed RSS, so a tag scanner is enough; anything it cannot read is skipped.
 */

export interface FeedItem {
  title: string;
  link: string;
  publishedAt: string | null;
  description: string;
  source: string | null;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeText(raw: string): string {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const decoded = unwrapped.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return entities[code.toLowerCase()] ?? match;
  });
  return decoded.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function field(item: string, tag: string): string | null {
  const match = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(item);
  return match?.[1] === undefined ? null : decodeText(match[1]);
}

function isoDate(value: string | null): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

/* Bing News links are click-tracking redirects that carry the article URL in `url`. */
export function unwrapRedirect(link: string): string {
  try {
    const parsed = new URL(link);
    if (parsed.hostname.endsWith("bing.com") && parsed.pathname.includes("apiclick")) return parsed.searchParams.get("url") ?? link;
  } catch {
    /* not a URL; the caller rejects it */
  }
  return link;
}

export function parseRss(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  for (const [, body = ""] of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const title = field(body, "title");
    /* Some publishers (Patch) still emit http links; their sites serve https. */
    const link = unwrapRedirect(field(body, "link") ?? "").replace(/^http:\/\//, "https://");
    if (!title || !link || !link.startsWith("https://")) continue;
    items.push({
      title,
      link,
      publishedAt: isoDate(field(body, "pubDate") ?? field(body, "dc:date")),
      description: field(body, "description") ?? "",
      source: field(body, "source") ?? field(body, "News:Source"),
    });
  }
  return items;
}
