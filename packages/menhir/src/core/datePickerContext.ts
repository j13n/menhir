import { createContext } from "solid-js";

import type { ChangeDetails } from "./changeReason.ts";

/** Why a Date Picker moved its Calendar: opened, or a date typed while open. */
export type DatePickerShowDetails = ChangeDetails<
  "trigger-press" | "arrow-key" | "input-change"
>;

/** What a Calendar inside a Date Picker does for it, registered once rendered. */
export interface DatePickerCalendar {
  /**
   * Shows the month of `date` and makes it the focused day, then focuses
   * it once rendered when `focus` is set. With no `date`, today, else the
   * nearest day that can be picked.
   */
  show(
    date: string | null,
    details: DatePickerShowDetails,
    focus: boolean,
  ): void;
}

/**
 * The Date Picker's props a Calendar inside it takes instead of its own,
 * so that typing and the grid agree. Declared once, here: the Root's props
 * extend it, the Root passes each to the Calendar, which warns of its own,
 * and the Root's element takes none.
 */
export interface DatePickerSettings {
  /** The earliest date the user can pick, as an ISO date. A typed date before it is set, and invalid. */
  readonly min?: string;
  /** The latest date the user can pick, as an ISO date. A typed date after it is set, and invalid. */
  readonly max?: string;
  /** Whether the user cannot pick `date`, such as a weekend. A typed one is set, and invalid. */
  readonly isDateUnavailable?: (date: string) => boolean;
  /**
   * Today, as an ISO date, for the Calendar inside. Default: the browser's
   * date, read once mounted.
   */
  readonly today?: string;
  /**
   * The language of the Input's format and of the Calendar inside, else the
   * runtime's default. Pass it when rendering on the server, so that the
   * server and the browser agree.
   */
  readonly locale?: Intl.LocalesArgument;
  /** The first day of the week in the Calendar inside, 1 for Monday to 7 for Sunday. Default 1. */
  readonly firstDayOfWeek?: number;
  /** Whether every part ignores the user, and the form submits nothing. */
  readonly disabled?: boolean;
  /** Whether the user can see the date but not change it; nothing opens. */
  readonly readOnly?: boolean;
}

/** What a Date Picker shares with a Calendar rendered inside its Popup. */
export interface DatePickerContextValue {
  /** The chosen date, `null` for none. */
  value(): string | null;
  /** Its settings, the dates among them checked: an ISO date or `undefined`. */
  readonly settings: DatePickerSettings;
  /** Picks `date`: sets the value, closes the popup and focuses the Input. */
  pick(date: string, event: Event): void;
  /** The Calendar inside the Popup, once rendered. */
  calendar?: DatePickerCalendar;
}

// `null` outside a Date Picker, where a Calendar is on its own. In `core`,
// so that Calendar imports no module of Date Picker and Date Picker none of
// Calendar (PLAN.md section 6, rule 4; #292).
export const DatePickerContext = createContext<DatePickerContextValue | null>(
  null,
);
