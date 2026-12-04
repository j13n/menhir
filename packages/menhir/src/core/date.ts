// Dates as ISO date strings, `YYYY-MM-DD` (the HTML standard's date
// string), shared by Calendar and Date Picker (#291, #292), so that an app
// with both pays for them once. Two ISO dates of four-digit years compare as
// strings: `"2026-12-04" < "2027-01-01"`. Code only one component uses
// stays in it, such as Calendar's grid arithmetic.

import { isDev } from "@solidjs/web";

/** The ISO date as midnight UTC, the zone every date is read and formatted in. */
export const toUTC = (date: string): Date => new Date(date);

/** A formatter of dates in `locale`, in UTC, the zone of `toUTC`'s dates. */
export const dateFormatter = (
  locale: Intl.LocalesArgument,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });

/** A `Date`'s day in UTC, as an ISO date. */
export const fromUTC = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Whether `text` is a valid ISO date: `YYYY-MM-DD`, nothing around it, and
 * a day its month has, so `"2026-02-30"` and `"2026-13-01"` are not. A
 * `Date` rolls an overflowing day into the next month, so the date it
 * makes must write back as `text`. Engines differ on whether `"2026-02-30"`
 * is invalid or 2 March; either way it is not that date.
 */
export function isISODate(text: string): boolean {
  if (!/^\d{4}-\d\d-\d\d$/.test(text)) return false;
  const date = toUTC(text);
  // An invalid `Date`, such as month 13's, has no ISO string to write.
  return !Number.isNaN(date.getTime()) && fromUTC(date) === text;
}

/**
 * A date prop of `component` read as an ISO date, or as an ISO month,
 * `"2026-12"`, with `month`: `text` when it is one or absent, else `null`,
 * so that it cannot break the date arithmetic, with a warning in
 * development builds. Called in a memo per prop, so that each value is
 * checked, and warned of, once.
 */
export function readISODate(
  component: string,
  name: string,
  text: string | null | undefined,
  month?: boolean,
): string | null | undefined {
  if (text == null || isISODate(month ? text + "-01" : text)) return text;
  if (isDev)
    console.warn(
      `[menhir] ${component} ignored ${name}="${text}", which is not an ISO ${month ? 'month, such as "2026-12"' : 'date, such as "2026-12-04"'}.`,
    );
  return null;
}

/** Today on the system's clock, in its own time zone, as an ISO date. */
export function systemToday(): string {
  const now = new Date();
  return fromUTC(new Date(now.getTime() - now.getTimezoneOffset() * 6e4));
}

/**
 * Whether the user may pick `date`: not before `min`, not after `max`, and
 * not ruled out by `isDateUnavailable`.
 */
export const isDateAvailable = (
  date: string,
  min?: string,
  max?: string,
  isDateUnavailable?: (date: string) => boolean,
): boolean =>
  !(min && date < min) && !(max && date > max) && !isDateUnavailable?.(date);
