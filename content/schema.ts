import { z } from "zod";
import { animalGroups, areaIds, eventKinds, evidenceKinds } from "./vocabulary";

export { animalGroups, areaIds, eventKinds, evidenceKinds };

/*
 * Content contract. Every file under content/ is parsed against these schemas at dev and build
 * time (content/plugin.ts); the app only ever sees the parsed, typed result.
 */

const isoDate = z.iso.date();
const latLng = z.tuple([z.number().min(39).max(42), z.number().min(-75).max(-71)]);

export const AreaId = z.enum(areaIds);
export type AreaId = z.infer<typeof AreaId>;

export const AnimalGroup = z.enum(animalGroups);
export type AnimalGroup = z.infer<typeof AnimalGroup>;

export const Source = z.strictObject({
  publisher: z.string().min(1),
  title: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
  publishedOn: isoDate.nullable(),
  type: z.enum(["organization", "news", "official", "social", "research"]),
  /* How a reader can reach it. Paywalled and login-walled sources are still cited, never copied. */
  access: z.enum(["open", "paywalled", "login-required"]),
});
export type Source = z.infer<typeof Source>;

/* [south, west, north, east] */
const Rect = z.tuple([z.number(), z.number(), z.number(), z.number()]);

export const Area = z.strictObject({
  id: AreaId,
  name: z.string(),
  shortName: z.string(),
  description: z.string(),
  center: latLng,
  /* Ordered: an observation belongs to the first area whose rectangles contain it. */
  bounds: z.array(Rect).min(1),
  seasonal: z.array(
    z.strictObject({
      groups: z.array(AnimalGroup).min(1),
      text: z.string(),
      sources: z.array(Source).min(1),
    })
  ),
});
export type Area = z.infer<typeof Area>;



export const Event = z
  .strictObject({
    title: z.string().min(1).max(120),
    /* Written in our own words. Never paste article text. */
    summary: z.string().min(1).max(700),
    kind: z.enum(eventKinds),
    animals: z
      .array(
        z.strictObject({
          group: AnimalGroup,
          species: z.string().nullable(),
          /* null means the sources do not give a count. Never guess. */
          count: z.int().positive().nullable(),
          countNote: z.string().nullable(),
        })
      )
      .min(1),
    occurred: z.strictObject({
      start: isoDate,
      end: isoDate.nullable(),
      precision: z.enum(["day", "month", "season", "year"]),
    }),
    area: AreaId,
    place: z.discriminatedUnion("precision", [
      /* A landmark the sources name (a pier, a beach). The point is that landmark, not the animal. */
      z.strictObject({ precision: z.literal("named-place"), label: z.string(), point: latLng }),
      z.strictObject({ precision: z.literal("area"), label: z.string() }),
    ]),
    evidence: z.enum(evidenceKinds),
    basis: z.string().min(1),
    certainty: z.enum(["confirmed", "reported", "uncertain"]),
    /* What the sources leave unclear or disagree on. Shown verbatim on the event page. */
    caveats: z.string().nullable(),
    /* Events that describe the same animal or episode share a story id, so one whale counts once. */
    story: z.string().nullable(),
    sources: z.array(Source).min(1),
    addedOn: isoDate,
  })
  .refine((e) => e.occurred.end === null || e.occurred.end >= e.occurred.start, {
    message: "occurred.end must not precede occurred.start",
    path: ["occurred", "end"],
  });
export type EventInput = z.infer<typeof Event>;
export type MarineEvent = EventInput & { id: string };

export interface Content {
  areas: Area[];
  events: MarineEvent[];
}
