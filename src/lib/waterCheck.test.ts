import { describe, expect, it } from "vitest";
import type { Observation } from "../../worker/api";
import type { Area, MarineEvent } from "./catalog";
import { areaForPoint, checkWater, type ObservationFeed } from "./waterCheck";

const area: Area = {
  id: "rockaway-jamaica-bay",
  name: "Rockaway & Jamaica Bay",
  shortName: "Rockaway",
  description: "",
  center: [40.585, -73.83],
  bounds: [[40.53, -73.96, 40.67, -73.73]],
  seasonal: [],
};

function event(id: string, start: string, overrides: Partial<MarineEvent> = {}): MarineEvent {
  return {
    id,
    title: id,
    summary: "",
    kind: "sighting",
    animals: [{ group: "dolphin", species: null, count: null, countNote: null }],
    occurred: { start, end: null, precision: "day" },
    area: "rockaway-jamaica-bay",
    place: { precision: "area", label: "off Rockaway" },
    evidence: "photo-video",
    basis: "",
    certainty: "confirmed",
    caveats: null,
    story: null,
    sources: [],
    addedOn: start,
    ...overrides,
  };
}

const okFeed = (observations: Observation[] = []): ObservationFeed => ({ state: "ok", observations, windowDays: 60 });
const today = "2026-11-13";

describe("checkWater", () => {
  it("reports a recent sighting with its age and no claim about the present", () => {
    const check = checkWater(area, [event("dolphins", "2026-11-11")], okFeed(), [], [area], today);
    expect(check.status.word).toBe("Recent sighting");
    expect(check.headline).toBe("Dolphin documented 2 days ago.");
    expect(check.lines[0]?.text).toContain("Current location unknown");
  });

  it("counts one story once, however many reports", () => {
    const story = { story: "one-whale" };
    const events = [event("b", "2026-11-12", story), event("a", "2026-11-11", story)];
    const check = checkWater(area, events, okFeed(), [], [area], today);
    expect(check.lines.filter((l) => l.code === "SIGHTING")).toHaveLength(1);
  });

  it("says no reports does not mean no animals, and points to the archive", () => {
    const check = checkWater(area, [event("old", "2025-07-04")], okFeed(), [], [area], today);
    expect(check.status.word).toBe("No recent reports");
    expect(check.lines.map((l) => l.code)).toEqual(["NO REPORTS", "ARCHIVE"]);
    expect(check.lines[0]?.text).toContain("does not mean no animals");
  });

  it("never turns a stranding into a sighting", () => {
    const check = checkWater(area, [event("stranded", "2026-11-10", { kind: "stranding" })], okFeed(), [], [area], today);
    expect(check.status.word).toBe("No recent reports");
    expect(check.lines.find((l) => l.code === "STRANDING")?.text).toContain("not a viewing opportunity");
  });

  it("separates acoustic detections from sightings", () => {
    const acoustic = event("buoy", "2026-11-01", { kind: "acoustic", evidence: "acoustic-detection" });
    const check = checkWater(area, [acoustic], okFeed(), [], [area], today);
    expect(check.lines[0]?.code).toBe("ACOUSTIC");
    expect(check.lines[0]?.text).toContain("Heard, not seen");
    expect(check.headline).toContain("acoustic");
  });

  it("states when the community feed is down instead of implying quiet", () => {
    const check = checkWater(area, [], { state: "unavailable", reason: "HTTP 503" }, [], [area], today);
    expect(check.lines.some((l) => l.code === "FEED DOWN")).toBe(true);
  });

  it("ignores future-dated events", () => {
    const check = checkWater(area, [event("future", "2026-12-01")], okFeed(), [], [area], today);
    expect(check.status.word).toBe("No recent reports");
  });
});

describe("areaForPoint", () => {
  it("assigns by ordered rectangles", () => {
    expect(areaForPoint([40.58, -73.82], [area])).toBe("rockaway-jamaica-bay");
    expect(areaForPoint([41.5, -73.82], [area])).toBeNull();
  });
});

describe("checkWater with automatic news", () => {
  it("reports news as news, never as a sighting", () => {
    const cluster = {
      id: "n1",
      date: "2026-11-10",
      area: "rockaway-jamaica-bay",
      groups: ["shark" as const],
      items: [{ id: "n1", url: "https://example.com", title: "Shark spotted off Rockaway", publisher: "QNS", publishedAt: "2026-11-10T15:00:00Z", area: "rockaway-jamaica-bay", groups: ["shark" as const], kind: "sighting" as const }],
    };
    const check = checkWater(area, [], okFeed(), [cluster], [area], today);
    expect(check.status.word).toBe("In the news");
    expect(check.lines[0]?.code).toBe("IN THE NEWS");
    expect(check.lines[0]?.text).toContain("not yet reviewed");
  });
});
