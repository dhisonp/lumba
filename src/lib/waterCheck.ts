import type { Observation } from "../../worker/api";
import type { NewsCluster } from "./news";
import type { Tone } from "./tone";
import { ageInDays, describeAnimals, type Area, type AreaId, type MarineEvent } from "./catalog";
import { daysBetween, describeAge, formatDate, formatRange, MONTH_DAYS, RECENT_DAYS, type IsoDate } from "./time";

/*
 * "Should I keep an eye on the water?" — a readout of documented reports, never a prediction.
 * Every line traces to an event, an observation count, or a cited seasonal note.
 */

export type ObservationFeed =
  | { state: "loading" }
  | { state: "ok"; observations: Observation[]; windowDays: number }
  | { state: "unavailable"; reason: string };

export interface CheckLine {
  tone: Tone;
  code: string;
  text: string;
  eventId?: string;
  url?: string;
}

export interface WaterCheck {
  status: { tone: Tone; word: string };
  headline: string;
  lines: CheckLine[];
  observationsInArea: Observation[];
}

export function areaForPoint(point: [number, number], areas: readonly Area[]): AreaId | null {
  const [lat, lng] = point;
  for (const area of areas) {
    for (const [south, west, north, east] of area.bounds) {
      if (lat >= south && lat <= north && lng >= west && lng <= east) return area.id;
    }
  }
  return null;
}

/* One line per story: several articles about one whale are one whale. */
function latestPerStory(list: MarineEvent[]): MarineEvent[] {
  const seen = new Set<string>();
  return list.filter((e) => {
    const key = e.story ?? e.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function when(event: MarineEvent, today: IsoDate): string {
  const { start, end, precision } = event.occurred;
  return `${describeAge(ageInDays(event, today), precision)} (${formatRange(start, end, precision)})`;
}

function sightingLine(event: MarineEvent, today: IsoDate): CheckLine {
  const verb = event.certainty === "confirmed" ? "documented" : event.certainty === "reported" ? "reported" : "possibly seen, unconfirmed,";
  const mobile = event.animals.some((a) => a.group !== "other");
  return {
    tone: "info",
    code: "SIGHTING",
    text: `${describeAnimals(event)} ${verb} — ${event.place.label}, ${when(event, today)}.${mobile ? " Current location unknown." : ""}`,
    eventId: event.id,
  };
}

export function checkWater(
  area: Area,
  allEvents: readonly MarineEvent[],
  feed: ObservationFeed,
  news: readonly NewsCluster[],
  areas: readonly Area[],
  today: IsoDate
): WaterCheck {
  const here = allEvents.filter((e) => e.area === area.id && ageInDays(e, today) >= 0);
  const withinMonth = latestPerStory(here.filter((e) => ageInDays(e, today) <= MONTH_DAYS));
  const lines: CheckLine[] = [];

  const sightings = withinMonth.filter((e) => e.kind === "sighting");
  lines.push(...sightings.map((e) => sightingLine(e, today)));

  for (const e of withinMonth.filter((e) => e.kind === "acoustic")) {
    lines.push({
      tone: "info",
      code: "ACOUSTIC",
      text: `${describeAnimals(e)} heard on an offshore listening buoy, ${when(e, today)}. Heard, not seen, and well offshore — not a sign the animal is visible from shore.`,
      eventId: e.id,
    });
  }

  for (const e of withinMonth.filter((e) => e.kind === "stranding" || e.kind === "rescue")) {
    lines.push({
      tone: "neutral",
      code: e.kind === "rescue" ? "RESCUE" : "STRANDING",
      text: `${e.title}, ${when(e, today)}. News of an animal in distress, not a viewing opportunity.`,
      eventId: e.id,
    });
  }

  for (const e of withinMonth.filter((e) => e.kind === "advisory" || e.kind === "incident")) {
    lines.push({ tone: "warning", code: e.kind.toUpperCase(), text: `${e.title}, ${when(e, today)}.`, eventId: e.id });
  }

  const observationsInArea =
    feed.state === "ok"
      ? feed.observations.filter(
          (o) => areaForPoint(o.point, areas) === area.id && daysBetween(o.observedOn, today) <= MONTH_DAYS
        )
      : [];
  if (feed.state === "ok" && observationsInArea.length > 0) {
    const n = observationsInArea.length;
    lines.push({
      tone: "info",
      code: "PUBLIC OBS",
      text: `${n} public observation${n === 1 ? "" : "s"} on iNaturalist in the past ${MONTH_DAYS} days: ${observationsInArea
        .slice(0, 3)
        .map((o) => `${o.commonName ?? o.scientificName} (${formatDate(o.observedOn)})`)
        .join(", ")}${n > 3 ? `, and ${n - 3} more` : ""}. Community-submitted; identifications may be unreviewed.`,
    });
  }
  const newsHere = news.filter((c) => c.area === area.id && daysBetween(c.date, today) <= MONTH_DAYS);
  for (const cluster of newsHere) {
    const [first] = cluster.items;
    if (!first) continue;
    const more = cluster.items.length - 1;
    lines.push({
      tone: "info",
      code: "IN THE NEWS",
      text: `“${first.title}” — ${first.publisher}, published ${describeAge(daysBetween(cluster.date, today))}${more > 0 ? `, plus ${more} more article${more === 1 ? "" : "s"}` : ""}. Collected automatically; not yet reviewed.`,
      url: first.url,
    });
  }

  if (feed.state === "unavailable") {
    lines.push({
      tone: "error",
      code: "FEED DOWN",
      text: "Community observations (iNaturalist) could not be loaded. This readout uses curated reports only.",
    });
  }

  const recentSighting = sightings.some((e) => ageInDays(e, today) <= RECENT_DAYS);
  const acoustic = withinMonth.some((e) => e.kind === "acoustic");
  const monthEvidence = sightings.length > 0 || observationsInArea.length > 0 || acoustic || newsHere.length > 0;

  if (!monthEvidence) {
    lines.push({
      tone: "neutral",
      code: "NO REPORTS",
      text: `No sightings in the past ${MONTH_DAYS} days from our sources. No reports does not mean no animals.`,
    });
  }

  for (const note of area.seasonal) {
    lines.push({ tone: "neutral", code: "SEASON", text: note.text });
  }

  const older = here.find((e) => ageInDays(e, today) > MONTH_DAYS);
  if (older) {
    lines.push({
      tone: "neutral",
      code: "ARCHIVE",
      text: `Last documented before that: ${older.title}, ${when(older, today)}.`,
      eventId: older.id,
    });
  }

  const latestSighting = sightings[0];
  /* The status names the strongest kind of evidence, so community records never read as curated sightings. */
  const status: WaterCheck["status"] = recentSighting
    ? { tone: "info", word: "Recent sighting" }
    : sightings.length > 0
      ? { tone: "info", word: "Sighting this month" }
      : observationsInArea.length > 0
        ? { tone: "info", word: "Community reports" }
        : newsHere.length > 0
          ? { tone: "info", word: "In the news" }
          : acoustic
            ? { tone: "info", word: "Acoustic only" }
          : { tone: "neutral", word: "No recent reports" };

  return { status, headline: headlineFor(latestSighting, observationsInArea.length, newsHere, withinMonth, older, today), lines, observationsInArea };
}

function headlineFor(
  latestSighting: MarineEvent | undefined,
  observationCount: number,
  newsHere: NewsCluster[],
  withinMonth: MarineEvent[],
  older: MarineEvent | undefined,
  today: IsoDate
): string {
  if (latestSighting) {
    const verb = latestSighting.certainty === "confirmed" ? "documented" : "reported";
    return `${describeAnimals(latestSighting)} ${verb} ${describeAge(ageInDays(latestSighting, today), latestSighting.occurred.precision)}.`;
  }
  if (observationCount > 0) {
    return `${observationCount} community observation${observationCount === 1 ? "" : "s"} in the past ${MONTH_DAYS} days.`;
  }
  if (newsHere[0]?.items[0]) return `In the news ${describeAge(daysBetween(newsHere[0].date, today))}: ${newsHere[0].items[0].title}.`;
  if (withinMonth.some((e) => e.kind === "acoustic")) return `Offshore acoustic detection in the past ${MONTH_DAYS} days.`;
  if (older) {
    return `Quiet lately. Last documented: ${describeAnimals(older)}, ${describeAge(ageInDays(older, today), older.occurred.precision)}.`;
  }
  return "No documented reports yet.";
}
