import type { NewsKind } from "./api";
import type { animalGroups, areaIds } from "../content/vocabulary";

type AreaId = (typeof areaIds)[number];
type AnimalGroup = (typeof animalGroups)[number];

/*
 * Rules that decide whether a headline is NYC marine-life news and tag it. They read only the
 * headline and the feed's description. Precision beats recall: an unrelated story on the feed
 * is worse than a missed one, because the curated archive still covers the important events.
 */

const animals: [AnimalGroup, RegExp][] = [
  ["whale", /\b(whales?|humpbacks?|orcas?|belugas?|right whales?|minke|sei whales?|fin whales?)\b/i],
  ["dolphin", /\bdolphins?\b/i],
  ["porpoise", /\bporpoises?\b/i],
  ["seal", /\bseals?\b/i],
  ["shark", /\b(sharks?|great whites?)\b/i],
  ["ray", /\b(stingrays?|cownose rays?|manta rays?)\b/i],
  ["turtle", /\b(sea turtles?|cold[- ]stun(ned)?|loggerheads?|kemp'?s ridley|leatherbacks?)\b/i],
  ["other", /\b(manatees?|ocean sunfish|mola mola|jellyfish|horseshoe crabs?)\b/i],
];

/* Ordered: the most specific place wins. */
const places: [AreaId, RegExp][] = [
  ["rockaway-jamaica-bay", /\b(rockaways?|jamaica bay|breezy point|broad channel|riis park)\b/i],
  ["hudson-west-side", /\b(hudson river|upper west side|riverside park|george washington bridge|brookfield place|hoboken|weehawken|edgewater|yonkers|tappan zee)\b/i],
  ["harbor", /\b(new york harbor|ny harbor|east river|harlem river|bronx river|staten island|coney island|brooklyn bridge|williamsburg bridge|statue of liberty|governors island|red hook|sandy hook|raritan bay|newark bay|upper bay|lower bay|verrazz?ano)\b/i],
  ["li-south-shore", /\b(jones beach|long beach,? (ny|new york)|lido beach|point lookout|atlantic beach|fire island|robert moses|gilgo|smith point|moriches|babylon|great south bay|westhampton|hampton bays|southampton|east hampton|hamptons|amagansett|montauk|shinnecock|tiana beach)\b/i],
  ["li-sound", /\b(long island sound|north fork|orient point|greenport|peconic|riverhead|shelter island|oyster bay|port jefferson|northport|city island|pelham bay|fairfield|stamford|norwalk)\b/i],
  ["ny-bight", /\b(new york bight|hudson canyon)\b/i],
];

/* Names the region without a specific waterfront. Accepted, with no area. */
const metro = /\b(new york city|nyc|new york(?:['’]s| (?:coast|waters))|manhattan|brooklyn|queens|the bronx|long island|jersey shore|(?:new jersey|nj) waters)\b/i;

const offTopic =
  /\b(navy seals?|seal(ed|s)? (the|a|of)|seal of approval|shark tank|loan sharks?|card sharks?|ncaa|nfl|nhl|nba|mlb|espn|liu|long island university|long island sharks|qb|coach|draft|jets|giants|islanders|rangers|knicks|nets|mets|yankees|miami dolphins|le moyne dolphins|manhattan jaspers|san jose sharks|roster|schedule|playoffs?|quarterback|touchdown|scores?|hudson bay|hudson valley|whale of a)\b/i;

/* A story that names another coast is about that coast, even if it mentions Long Island. */
const elsewhere =
  /\b(long beach island|lbi|cape cod|wellfleet|massachusetts|maine|florida|california|huntington beach|long beach aquarium|west coast|hawaii|alaska|australia|carolina|gulf of mexico|new orleans|mississippi|virginia|maryland|delaware|rhode island|nantucket|martha['’]s vineyard|canada|uk|britain|bay area|puget sound)\b/i;

const kinds: [NewsKind, RegExp][] = [
  ["stranding", /\b(wash(es|ed)? (up|ashore)|beached|stranded|strands|carcass|dead|necropsy|died)\b/i],
  ["rescue", /\b(rescu\w*|released?|freed|rehab(ilitat\w+)?|cold[- ]stun\w*|entangle\w*)\b/i],
  ["incident", /\b(bit|bites?|bitten|attack(ed|s)?|crash\w*|collid\w*|struck)\b/i],
  ["sighting", /\b(spot(s|ted)?|seen|sightings?|swim(s|ming)?|spout\w*|breach\w*|appears?|returns?)\b/i],
  ["advisory", /\b(closed|closures?|slow zone|advisory)\b/i],
  ["research", /\b(study|studies|researchers?|scientists?|survey|tagged|acoustic)\b/i],
];

export interface Classification {
  area: AreaId | null;
  groups: AnimalGroup[];
  kind: NewsKind;
}

export function isExcludedHeadline(title: string): boolean {
  return offTopic.test(title) || elsewhere.test(title);
}

function areaOf(text: string): AreaId | null {
  return places.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}

export function classify(title: string, description: string): Classification | null {
  if (isExcludedHeadline(title)) return null;

  const groups = animals.filter(([, pattern]) => pattern.test(title)).map(([group]) => group);
  if (groups.length === 0) return null;

  const localDescription = elsewhere.test(description) ? "" : description;
  const area = areaOf(title) ?? areaOf(localDescription);
  if (area === null && !metro.test(title) && !metro.test(localDescription)) return null;

  const kind = kinds.find(([, pattern]) => pattern.test(title))?.[0] ?? "news";
  return { area, groups, kind };
}
