/*
 * Calendar dates are ISO strings (YYYY-MM-DD) in New York time. Arithmetic happens on whole days so
 * "2 days ago" means the same thing at 1 a.m. and 11 p.m.
 */

export type IsoDate = string;
export type DatePrecision = "day" | "month" | "season" | "year";

const nyDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayInNewYork(now: Date = new Date()): IsoDate {
  return nyDate.format(now);
}

function dayNumber(date: IsoDate): number {
  return Date.parse(`${date}T00:00:00Z`) / 86_400_000;
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round(dayNumber(to) - dayNumber(from));
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(date: IsoDate): { year: number; month: number; day: number } {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return { year, month, day };
}

function season(month: number): string {
  if (month <= 2 || month === 12) return "Winter";
  if (month <= 5) return "Spring";
  if (month <= 8) return "Summer";
  return "Fall";
}

export function formatDate(date: IsoDate, precision: DatePrecision = "day"): string {
  const { year, month, day } = parts(date);
  const name = months[month - 1];
  switch (precision) {
    case "day":
      return `${name} ${day}, ${year}`;
    case "month":
      return `${name} ${year}`;
    case "season":
      return `${season(month)} ${year}`;
    case "year":
      return String(year);
  }
}

export function formatRange(start: IsoDate, end: IsoDate | null, precision: DatePrecision): string {
  if (end === null || end === start) return formatDate(start, precision);
  const a = parts(start);
  const b = parts(end);
  if (precision === "day" && a.year === b.year && a.month === b.month) {
    return `${months[a.month - 1]} ${a.day}–${b.day}, ${a.year}`;
  }
  if (precision === "day" && a.year === b.year) {
    return `${months[a.month - 1]} ${a.day} – ${months[b.month - 1]} ${b.day}, ${a.year}`;
  }
  return `${formatDate(start, precision)} – ${formatDate(end, precision)}`;
}

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
}

/* Coarse dates get coarse ages: a month-precision event is never "3 days ago". */
export function describeAge(days: number, precision: DatePrecision = "day"): string {
  if (days < 0) return "upcoming";
  if (precision !== "day") {
    if (days < 60) return "within the past 2 months";
    if (days < 730) return `about ${plural(Math.round(days / 30.44), "month")}`;
    return `about ${plural(Math.floor(days / 365.25), "year")}`;
  }
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return plural(days, "day");
  if (days < 60) return plural(Math.floor(days / 7), "week");
  if (days < 730) return plural(Math.floor(days / 30.44), "month");
  return plural(Math.floor(days / 365.25), "year");
}

export type Recency = "recent" | "past-month" | "past-year" | "archive";

export const RECENT_DAYS = 14;
export const MONTH_DAYS = 30;
export const YEAR_DAYS = 365;

export function recencyOf(days: number): Recency {
  if (days <= RECENT_DAYS) return "recent";
  if (days <= MONTH_DAYS) return "past-month";
  if (days <= YEAR_DAYS) return "past-year";
  return "archive";
}

export const recencyLabel: Record<Recency, string> = {
  recent: "Recent",
  "past-month": "Past 30 days",
  "past-year": "Past year",
  archive: "Archive",
};

export function yearOf(date: IsoDate): number {
  return parts(date).year;
}

export function monthKey(date: IsoDate): string {
  return date.slice(0, 7);
}

export function formatMonthKey(key: string): string {
  const { year, month } = parts(`${key}-01`);
  return `${months[month - 1]} ${year}`;
}
