import { animalGroups, areaIds } from "../../content/vocabulary";
import { ageInDays, groupsOf, lastDay, type AnimalGroup, type AreaId, type MarineEvent } from "./catalog";
import { MONTH_DAYS, YEAR_DAYS, yearOf, type IsoDate } from "./time";

export type Period = { kind: "all" } | { kind: "month" } | { kind: "year" } | { kind: "calendar-year"; year: number };

export interface Filters {
  area: AreaId | null;
  animal: AnimalGroup | null;
  period: Period;
}

export const noFilters: Filters = { area: null, animal: null, period: { kind: "all" } };

/* URL parameters are untrusted: anything unrecognised falls back to "all". */
export function parseFilters(query: URLSearchParams): Filters {
  const area = query.get("area");
  const animal = query.get("animal");
  const period = query.get("period") ?? "";
  return {
    area: (areaIds as readonly string[]).includes(area ?? "") ? (area as AreaId) : null,
    animal: (animalGroups as readonly string[]).includes(animal ?? "") ? (animal as AnimalGroup) : null,
    period:
      period === "30d"
        ? { kind: "month" }
        : period === "12m"
          ? { kind: "year" }
          : /^\d{4}$/.test(period)
            ? { kind: "calendar-year", year: Number(period) }
            : { kind: "all" },
  };
}

export function periodParam(period: Period): string | null {
  switch (period.kind) {
    case "all":
      return null;
    case "month":
      return "30d";
    case "year":
      return "12m";
    case "calendar-year":
      return String(period.year);
  }
}

export function filtersToHref(filters: Filters, hash = ""): string {
  const query = new URLSearchParams();
  if (filters.area) query.set("area", filters.area);
  if (filters.animal) query.set("animal", filters.animal);
  const period = periodParam(filters.period);
  if (period) query.set("period", period);
  const search = query.toString();
  return `/${search ? `?${search}` : ""}${hash}`;
}

function inPeriod(event: MarineEvent, period: Period, today: IsoDate): boolean {
  const age = ageInDays(event, today);
  switch (period.kind) {
    case "all":
      return true;
    case "month":
      return age <= MONTH_DAYS;
    case "year":
      return age <= YEAR_DAYS;
    case "calendar-year":
      return yearOf(event.occurred.start) <= period.year && yearOf(lastDay(event)) >= period.year;
  }
}

export function applyFilters(list: readonly MarineEvent[], filters: Filters, today: IsoDate): MarineEvent[] {
  return list.filter(
    (e) =>
      (filters.area === null || e.area === filters.area) &&
      (filters.animal === null || groupsOf(e).includes(filters.animal)) &&
      inPeriod(e, filters.period, today)
  );
}
