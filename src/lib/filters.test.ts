import { describe, expect, it } from "vitest";
import { filtersToHref, parseFilters } from "./filters";

describe("filters", () => {
  it("round-trips through the URL", () => {
    const filters = parseFilters(new URLSearchParams("area=hudson-west-side&animal=whale&period=2026"));
    expect(filters).toEqual({ area: "hudson-west-side", animal: "whale", period: { kind: "calendar-year", year: 2026 } });
    expect(filtersToHref(filters)).toBe("/?area=hudson-west-side&animal=whale&period=2026");
  });

  it("drops unknown values instead of failing", () => {
    expect(parseFilters(new URLSearchParams("area=atlantis&animal=kraken&period=soon"))).toEqual({
      area: null,
      animal: null,
      period: { kind: "all" },
    });
  });
});
