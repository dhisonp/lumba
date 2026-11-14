import { describe, expect, it } from "vitest";
import { daysBetween, describeAge, formatRange, recencyOf, todayInNewYork } from "./time";

describe("time", () => {
  it("uses the New York calendar date, not UTC", () => {
    expect(todayInNewYork(new Date("2026-11-14T03:00:00Z"))).toBe("2026-11-13");
  });

  it("counts whole days", () => {
    expect(daysBetween("2026-11-12", "2026-11-13")).toBe(1);
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2); // across DST
  });

  it("describes age honestly for coarse dates", () => {
    expect(describeAge(1)).toBe("yesterday");
    expect(describeAge(9)).toBe("9 days ago");
    expect(describeAge(20, "month")).toBe("within the past 2 months");
    expect(describeAge(400, "year")).toBe("about 13 months ago");
  });

  it("formats ranges", () => {
    expect(formatRange("2026-11-12", null, "day")).toBe("Nov 12, 2026");
    expect(formatRange("2025-02-14", "2025-02-15", "day")).toBe("Feb 14–15, 2025");
    expect(formatRange("2024-11-01", "2024-12-31", "season")).toBe("Fall 2024 – Winter 2024");
  });

  it("buckets recency", () => {
    expect(recencyOf(14)).toBe("recent");
    expect(recencyOf(15)).toBe("past-month");
    expect(recencyOf(366)).toBe("archive");
  });
});
