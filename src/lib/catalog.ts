import content from "virtual:content";
import type { AnimalGroup, Area, AreaId, MarineEvent } from "../../content/schema";
import { daysBetween, type IsoDate } from "./time";

export type { AnimalGroup, Area, AreaId, MarineEvent };
export type EventKind = MarineEvent["kind"];
export type Evidence = MarineEvent["evidence"];

export const areas: readonly Area[] = content.areas;

/* Newest first by the last documented day, so the feed and every list agree on order. */
export const events: readonly MarineEvent[] = [...content.events].sort((a, b) =>
  lastDay(b).localeCompare(lastDay(a)) || a.title.localeCompare(b.title)
);

export function lastDay(event: MarineEvent): IsoDate {
  return event.occurred.end ?? event.occurred.start;
}

export function ageInDays(event: MarineEvent, today: IsoDate): number {
  return daysBetween(lastDay(event), today);
}

const areaById = new Map(areas.map((a) => [a.id, a]));
const eventById = new Map(events.map((e) => [e.id, e]));

export function findArea(id: string): Area | undefined {
  return areaById.get(id as AreaId);
}

export function areaOf(event: MarineEvent): Area {
  const area = areaById.get(event.area);
  if (!area) throw new Error(`Unknown area ${event.area}`); // unreachable: content/load.ts checks this
  return area;
}

export function findEvent(id: string): MarineEvent | undefined {
  return eventById.get(id);
}

export function storyOf(event: MarineEvent): MarineEvent[] {
  if (event.story === null) return [];
  return events.filter((e) => e.story === event.story && e.id !== event.id);
}

export const groupLabel: Record<AnimalGroup, { one: string; many: string }> = {
  whale: { one: "Whale", many: "Whales" },
  dolphin: { one: "Dolphin", many: "Dolphins" },
  porpoise: { one: "Porpoise", many: "Porpoises" },
  seal: { one: "Seal", many: "Seals" },
  shark: { one: "Shark", many: "Sharks" },
  ray: { one: "Ray", many: "Rays" },
  turtle: { one: "Sea turtle", many: "Sea turtles" },
  other: { one: "Other", many: "Other animals" },
};

export const kindLabel: Record<EventKind, string> = {
  sighting: "Sighting",
  stranding: "Stranding",
  rescue: "Rescue",
  incident: "Incident",
  research: "Research",
  conservation: "Conservation",
  advisory: "Advisory",
  acoustic: "Acoustic detection",
};

export const evidenceLabel: Record<Evidence, string> = {
  "photo-video": "Photo or video documented",
  "visual-report": "Visual report",
  "acoustic-detection": "Acoustic detection (heard, not seen)",
  "stranding-response": "Stranding responders on scene",
  "official-notice": "Official notice",
  "research-study": "Research study",
  "news-report": "News report",
};

export const certaintyLabel: Record<MarineEvent["certainty"], string> = {
  confirmed: "Documented",
  reported: "Reported",
  uncertain: "Unconfirmed",
};

/* "Humpback whale", "Bottlenose dolphins (about 20)", "Seal". */
export function describeAnimals(event: MarineEvent): string {
  return event.animals
    .map((a) => {
      const name = a.species ?? (a.count !== null && a.count > 1 ? groupLabel[a.group].many : groupLabel[a.group].one);
      if (a.count === null || a.count === 1) return name;
      return `${name} (${a.count})`;
    })
    .join(", ");
}

export function groupsOf(event: MarineEvent): AnimalGroup[] {
  return [...new Set(event.animals.map((a) => a.group))];
}
