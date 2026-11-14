import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { z } from "zod";
import { Area, Event, type Content, type MarineEvent } from "./schema";

export const contentDir = new URL(".", import.meta.url).pathname;
const eventsDir = join(contentDir, "events");

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

function fail(file: string, error: z.ZodError): never {
  throw new Error(`content/${file} is invalid:\n${z.prettifyError(error)}`);
}

/* Reads and validates every content file. Throws with the offending file and field on any error. */
export function loadContent(): Content {
  const areasResult = z.array(Area).safeParse(readJson(join(contentDir, "areas.json")));
  if (!areasResult.success) fail("areas.json", areasResult.error);
  const areas = areasResult.data;

  const events: MarineEvent[] = readdirSync(eventsDir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => {
      const id = basename(name, ".json");
      if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`content/events/${name}: file name must be kebab-case`);
      const result = Event.safeParse(readJson(join(eventsDir, name)));
      if (!result.success) fail(`events/${name}`, result.error);
      return { id, ...result.data };
    });

  const areaIds = new Set(areas.map((a) => a.id));
  for (const event of events) {
    if (!areaIds.has(event.area)) throw new Error(`content/events/${event.id}.json: unknown area ${event.area}`);
  }
  return { areas, events };
}
