import { fromUTC, toUTC } from "../core/date.ts";

// The grid's arithmetic, on ISO dates (`core/date.ts`), in UTC, where every
// day is 24 hours long. Calendar's only: Date Picker needs none of it.

/** `date` moved by `days`, either way. */
export function addDays(date: string, days: number): string {
  const utc = toUTC(date);
  utc.setUTCDate(utc.getUTCDate() + days);
  return fromUTC(utc);
}

/**
 * `date` moved by `months`, either way, its day clamped to the last of the
 * month it lands in: 31 January plus a month is 28 February.
 */
export function addMonths(date: string, months: number): string {
  // From the first of the month, which no month overflows.
  const utc = toUTC(date.slice(0, 8) + "01");
  utc.setUTCMonth(utc.getUTCMonth() + months + 1, 0);
  utc.setUTCDate(Math.min(+date.slice(8), utc.getUTCDate()));
  return fromUTC(utc);
}

/** The weekday of an ISO date, 1 for Monday to 7 for Sunday. */
export const weekday = (date: string): number => toUTC(date).getUTCDay() || 7;

/** How many days `date` is into its week, which starts on `firstDayOfWeek`. */
export const dayOfWeek = (date: string, firstDayOfWeek: number): number =>
  (weekday(date) - firstDayOfWeek + 7) % 7;
