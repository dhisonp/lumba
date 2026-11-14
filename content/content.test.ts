import { describe, expect, it } from "vitest";
import { loadContent } from "./load";

/* Guards the acceptance story: the Nov 12, 2026 Hudson humpback must stay findable with its real date. */
describe("content", () => {
  const { events, areas } = loadContent();

  it("parses every file", () => {
    expect(events.length).toBeGreaterThan(40);
    expect(areas).toHaveLength(6);
  });

  it("keeps the Hudson humpback with its event date", () => {
    const whale = events.find((e) => e.id === "2026-11-12-hudson-humpback-pier-45");
    expect(whale?.occurred.start).toBe("2026-11-12");
    expect(whale?.area).toBe("hudson-west-side");
    expect(whale?.sources.map((s) => new URL(s.url).hostname)).toEqual(
      expect.arrayContaining(["www.nytimes.com", "x.com", "www.foxweather.com"])
    );
  });

  it("places every named point inside its area", () => {
    for (const e of events) {
      if (e.place.precision !== "named-place") continue;
      const area = areas.find((a) => a.id === e.area)!;
      const [lat, lng] = e.place.point;
      const inside = area.bounds.some(([s, w, n, east]) => lat >= s && lat <= n && lng >= w && lng <= east);
      expect(inside, `${e.id} point outside ${e.area}`).toBe(true);
    }
  });

  it("has unique source URLs per event", () => {
    for (const e of events) expect(new Set(e.sources.map((s) => s.url)).size, e.id).toBe(e.sources.length);
  });
});
