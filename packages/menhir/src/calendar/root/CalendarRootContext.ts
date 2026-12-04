import { createContext, useContext } from "solid-js";
import { isDev } from "@solidjs/web";

import type { ElementProps } from "../../core/renderElement.tsx";
import type { CalendarRootProps } from "./CalendarRoot.tsx";

/** What the Root shares with its parts. */
export interface CalendarRootContextValue {
  readonly props: CalendarRootProps;
  /** The chosen date, `null` for none. */
  value(): string | null;
  /** The month shown, `YYYY-MM`. */
  month(): string;
  /** Today, once known: the `today` prop, else the browser's date once mounted. */
  today(): string | undefined;
  /** The day with the grid's tab stop, in the month shown. */
  tabStop(): string;
  /** The Heading's id, which labels the Grid. */
  readonly headingId: string;
  /** `data-disabled`, `data-readonly` and `data-required`, for every part. */
  readonly attributes: ElementProps;
  /** Whether the user may pick `date`: inside `min` and `max`, and not unavailable. */
  isAvailable(date: string): boolean;
  /** A formatter in the Root's locale, in UTC, the zone dates are read in. */
  formatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat;
  /** A Day's full date, its name. */
  fullDate(date: string): string;
  /** A Day's day of the month, its text, in the locale's digits. */
  dayNumber(date: string): string;
  /** Shows the month `months` away, for Previous and Next. */
  moveMonth(months: number, event: Event): void;
  /** Whether Previous (-1) or Next (1) would show a month wholly outside `min` or `max`. */
  atLimit(months: number): boolean;
  /** Picks `date`, by a press on its Day or Enter or Space. */
  pick(date: string, event: Event): void;
  /** Moves focus for a key pressed on the Day of `date`. */
  keyDown(event: KeyboardEvent, date: string): void;
  /** Marks `date` focused, when its Day receives focus. */
  focus(date: string): void;
  /** The Grid, once rendered. */
  grid?: HTMLElement;
}

// `null` outside a Root, so that the part can name what is missing.
export const CalendarRootContext =
  createContext<CalendarRootContextValue | null>(null);

export function useCalendarRootContext(): CalendarRootContextValue {
  const context = useContext(CalendarRootContext);
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      "[menhir] Calendar parts must be placed within <Calendar.Root>.",
    );
  }
  return context!;
}
