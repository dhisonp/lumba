import { describe, expect, it } from "vitest";
import type { NewsItem } from "../../worker/api";
import type { MarineEvent } from "./catalog";
import { indexNews } from "./news";

const whale: MarineEvent = {
  id: "hudson-whale",
  title: "Humpback in the Hudson",
  summary: "",
  kind: "sighting",
  animals: [{ group: "whale", species: "Humpback whale", count: 1, countNote: null }],
  occurred: { start: "2026-11-12", end: null, precision: "day" },
  area: "hudson-west-side",
  place: { precision: "area", label: "Hudson" },
  evidence: "photo-video",
  basis: "",
  certainty: "confirmed",
  caveats: null,
  story: null,
  sources: [],
  addedOn: "2026-11-13",
};

const item = (id: string, publishedAt: string, area: string | null, groups: NewsItem["groups"] = ["whale"]): NewsItem => ({
  id,
  url: `https://example.com/${id}`,
  title: id,
  publisher: "Pub",
  publishedAt,
  area,
  groups,
  kind: "sighting",
});

describe("indexNews", () => {
  it("folds coverage of a curated event into that event", () => {
    const { byEvent, clusters } = indexNews(
      [item("guardian", "2026-11-12T20:00:00Z", "hudson-west-side"), item("post", "2026-11-13T01:00:00Z", null)],
      [whale]
    );
    expect(byEvent.get("hudson-whale")?.map((i) => i.id)).toEqual(["guardian", "post"]);
    expect(clusters).toEqual([]);
  });

  it("groups loose articles about the same animal and place into one story", () => {
    const { clusters } = indexNews(
      [
        item("a", "2026-10-07T12:00:00Z", "li-south-shore"),
        item("b", "2026-10-08T12:00:00Z", "li-south-shore"),
        item("c", "2026-10-08T12:00:00Z", "rockaway-jamaica-bay", ["shark"]),
      ],
      [whale]
    );
    expect(clusters.map((c) => c.items.map((i) => i.id))).toEqual([["b", "a"], ["c"]]);
  });
});
