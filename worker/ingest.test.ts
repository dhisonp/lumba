import { describe, expect, it } from "vitest";
import { classify, isExcludedHeadline } from "./classify";
import { feeds, splitPublisher } from "./ingest";
import { parseRss, unwrapRedirect } from "./rss";

describe("parseRss", () => {
  it("reads CDATA, entities and dates", () => {
    const xml = `<rss><channel><item><title><![CDATA[Whale &amp; friends]]></title>
      <link>https://example.com/a</link><pubDate>Thu, 12 Nov 2026 22:10:04 GMT</pubDate>
      <description>&lt;p&gt;Hi&lt;/p&gt;</description><source url="https://nypost.com">New York Post</source></item>
      <item><title>No link</title></item>
      <item><title>Old scheme</title><link>http://patch.com/x</link></item></channel></rss>`;
    expect(parseRss(xml)).toEqual([
      { title: "Whale & friends", link: "https://example.com/a", publishedAt: "2026-11-12T22:10:04.000Z", description: "Hi", source: "New York Post" },
      { title: "Old scheme", link: "https://patch.com/x", publishedAt: null, description: "", source: null },
    ]);
  });
});

describe("unwrapRedirect", () => {
  it("returns the article behind a Bing click-tracking link", () => {
    expect(unwrapRedirect("http://www.bing.com/news/apiclick.aspx?ref=FexRss&aid=&tid=1&url=https%3a%2f%2fnypost.com%2fa&c=1")).toBe("https://nypost.com/a");
  });
});

describe("splitPublisher", () => {
  it("strips the Google News publisher suffix", () => {
    const google = feeds.find((f) => f.publisher === null)!;
    const item = { title: "Humpback whale spotted in NYC waters - New York Post", link: "", publishedAt: null, description: "", source: "New York Post" };
    expect(splitPublisher(item, google)).toEqual({ title: "Humpback whale spotted in NYC waters", publisher: "New York Post" });
  });
});

describe("classify", () => {
  const cases: [string, ReturnType<typeof classify>][] = [
    ["Be sea-ing you: humpback whale spotted in New York's Hudson River", { area: "hudson-west-side", groups: ["whale"], kind: "sighting" }],
    ["Whale Washes Up on Rockaway Beach Following Suspected Vessel Strike", { area: "rockaway-jamaica-bay", groups: ["whale"], kind: "stranding" }],
    ["Pod of dolphins seen swimming in New York's East River", { area: "harbor", groups: ["dolphin"], kind: "sighting" }],
    ["Pancake the rescued sea turtle released on Coney Island beach", { area: "harbor", groups: ["turtle"], kind: "rescue" }],
    ["Swimmer bitten by shark at Jones Beach", { area: "li-south-shore", groups: ["shark"], kind: "incident" }],
    ["Humpback whale makes dramatic return to New York City", { area: null, groups: ["whale"], kind: "sighting" }],
    ["Cold-stunned sea turtle rescued in Greenport to return to ocean following rehab stint", { area: "li-sound", groups: ["turtle"], kind: "rescue" }],
    ["Dolphin Found Stranded In Babylon Euthanized Due To Poor Health", { area: "li-south-shore", groups: ["dolphin"], kind: "stranding" }],
    ["Great white sharks are on the move off the Jersey Shore", { area: null, groups: ["shark"], kind: "news" }],
    ["Humpback whale spotted from Brookfield Place", { area: "hudson-west-side", groups: ["whale"], kind: "sighting" }],
  ];
  it.each(cases)("tags %s", (title, expected) => expect(classify(title, "")).toEqual(expected));

  it.each([
    "Long Island University Sharks Scores, Stats and Highlights",
    "Ex-Navy SEAL claims victory as US Senate runoff between Hudson, Moore appears likely",
    "To eat or be eaten? The dilemma facing ringed seals in Hudson Bay",
    "Long Island Man Accused Of Illegal Capture Of Great White Shark Off Cape Cod",
    "Jets fall to Miami Dolphins at MetLife",
    "Whale watching season opens in Monterey",
    "New ice rink opens in Brooklyn",
    "Great white shark Goodall spotted off Long Beach Island during migration",
    "Meet the Long Island Sharks: The Exciting Cinderella Team",
    "Dolphins name new starting QB following injury in New York",
  ])("rejects %s", (title) => expect(classify(title, "")).toBeNull());

  it.each([
    "Second batch of rare baby sea turtles released in Huntington Beach after hatching",
    "Long Beach Aquarium releases sea turtle hatchlings into the ocean after relocation",
    "Rare sea turtle hatchlings released into ocean after historic West Coast nesting",
    "Le Moyne Dolphins to host the Manhattan Jaspers on Saturday",
  ])("excludes the stored headline %s even when the feed mentions Long Island", (title) => {
    expect(isExcludedHeadline(title)).toBe(true);
    expect(classify(title, "Long Island")).toBeNull();
  });

  it.each([
    ["Sea turtles released offshore", ""],
    ["Sea turtles released at Long Beach", ""],
    ["Sea turtles released offshore", "The California release was reported by a Long Island newspaper."],
  ])("requires local evidence for %s (%s)", (title, description) => {
    expect(classify(title, description)).toBeNull();
  });

  it("uses a specific place in the description for a generally local headline", () => {
    expect(classify("Whale spotted in NYC", "Boaters saw it in the Hudson River.")?.area).toBe("hudson-west-side");
  });
});
