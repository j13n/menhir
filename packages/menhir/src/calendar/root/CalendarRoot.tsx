import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import {
  createMemo,
  createSignal,
  createUniqueId,
  isHydrating,
  merge,
  omit,
  onFlush,
  onSettled,
  untrack,
  useContext,
} from "solid-js";

import type { ChangeDetails } from "../../core/changeReason.ts";
import { createControllableSignal } from "../../core/createControllableSignal.ts";
import {
  dateFormatter,
  isDateAvailable,
  readISODate,
  systemToday,
  toUTC,
} from "../../core/date.ts";
import { DatePickerContext } from "../../core/datePickerContext.ts";
import type { DatePickerCalendar } from "../../core/datePickerContext.ts";
import { createHiddenDateInput } from "../../core/hiddenDateInput.tsx";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { addDays, addMonths, dayOfWeek } from "../month.ts";
import { CalendarRootContext } from "./CalendarRootContext.ts";
import type { CalendarRootContextValue } from "./CalendarRootContext.ts";

/** Why the value changed: a Day pressed, or a form reset. */
export type CalendarValueChangeDetails = ChangeDetails<"item-press" | "reset">;

/**
 * Why the month shown changed: Previous or Next, a key across the month's
 * edge, or a Day of another month pressed.
 */
export type CalendarMonthChangeDetails = ChangeDetails<
  | "previous-press"
  | "next-press"
  | "arrow-key"
  | "item-press"
  | "trigger-press"
  | "input-change"
>;

export interface CalendarRootProps extends JSX.HTMLAttributes<HTMLElement> {
  /** The chosen date as an ISO date, `"2026-12-04"`, when controlled; `null` for none. */
  value?: string | null;
  /** The date to start with when uncontrolled, and the one a form reset puts back. */
  defaultValue?: string | null;
  /** Called with the new date, and why, when the user picks a day, and on a form reset. */
  onValueChange?: (
    value: string | null,
    details: CalendarValueChangeDetails,
  ) => void;
  /** The month shown, `"2026-12"`, when controlled. */
  month?: string;
  /** The month to show first when uncontrolled. Default: the value's month, else today's. */
  defaultMonth?: string;
  /** Called with the month to show, and why, when the user moves to another month. */
  onMonthChange?: (month: string, details: CalendarMonthChangeDetails) => void;
  /**
   * Today, as an ISO date. Default: the browser's date, read once mounted;
   * the server marks no day as today.
   */
  today?: string;
  /** The earliest date the user can pick, as an ISO date. */
  min?: string;
  /** The latest date the user can pick, as an ISO date. */
  max?: string;
  /** Whether the user cannot pick `date`, such as a weekend. */
  isDateUnavailable?: (date: string) => boolean;
  /**
   * The language of the month and weekday names, else the runtime's
   * default. Pass it when rendering on the server, so that the server and
   * the browser agree.
   */
  locale?: Intl.LocalesArgument;
  /** The first day of the week, 1 for Monday to 7 for Sunday. Default 1. */
  firstDayOfWeek?: number;
  /** The name the date is submitted under. */
  name?: string;
  /** The `id` of the form the date belongs to, when the Calendar is not inside it. */
  form?: string;
  /** Whether the form can be submitted only with a date. */
  required?: boolean;
  /** Whether every part ignores the user, and the form submits nothing. */
  disabled?: boolean;
  /** Whether the user can move through the months, but not pick a day. */
  readOnly?: boolean;
  /** Renders the Root as another element or component. Read once. */
  render?: RenderProp;
}

/**
 * The calendar: a `<div>` around its parts, which holds the chosen date and
 * the month shown, then a visually hidden `<input type="date">` with the
 * ISO date, the form's view of it. Inside a Date Picker's Popup it shows
 * the Date Picker's date, takes its constraints, and renders no hidden
 * input.
 */
export function CalendarRoot(props: CalendarRootProps) {
  // A Date Picker around the Calendar holds the value, the constraints and
  // the form's view (src/date-picker/README.md, #292).
  const picker = useContext(DatePickerContext);
  if (isDev && picker) {
    // What a Date Picker holds instead: its value, its settings and the
    // form's view.
    const ignored = untrack(() =>
      [
        "value",
        "defaultValue",
        "onValueChange",
        ...Object.keys(picker.settings),
        "name",
        "form",
        "required",
      ].filter((name) => props[name as keyof CalendarRootProps] !== undefined),
    );
    if (ignored.length)
      console.warn(
        `[menhir] Calendar ignored ${ignored.join(", ")} inside a DatePicker. Set them on <DatePicker.Root>.`,
      );
  }
  // The Root's props as the Calendar reads them: inside a Date Picker, its
  // constraints over the Calendar's own. Outside one, `merge` returns the
  // props themselves, its one source.
  const settings: CalendarRootProps = merge(props, picker?.settings);
  const headingId = createUniqueId();
  // Hydration adopts the server's text and attributes as they are, so the
  // month shown starts as the server's, which its Heading carries: near
  // midnight the browser's date may be in another month.
  const serverMonth = isHydrating()
    ? document.getElementById(headingId)?.getAttribute("data-month")
    : undefined;
  // A date prop that is not an ISO date, such as "2026-02-30", is read as
  // `null`, and development builds say so.
  const iso = (
    name:
      | "value"
      | "defaultValue"
      | "today"
      | "min"
      | "max"
      | "month"
      | "defaultMonth",
  ) =>
    createMemo(() =>
      readISODate(
        "Calendar",
        name,
        settings[name],
        name === "month" || name === "defaultMonth",
      ),
    );
  const appValue = iso("value");
  const defaultValue = iso("defaultValue");
  const appToday = iso("today");
  const min = iso("min");
  const max = iso("max");
  const appMonth = iso("month");
  const defaultMonth = iso("defaultMonth");
  // The month shown first: the server's while hydrating, else
  // `defaultMonth`, else the value's, else today's.
  const firstMonth = () =>
    (
      serverMonth ||
      defaultMonth() ||
      ((picker ? picker.value() : (appValue() ?? defaultValue())) ??
        appToday() ??
        systemToday())
    ).slice(0, 7);
  const [value, setValue] = picker
    ? [picker.value]
    : createControllableSignal<string | null, CalendarValueChangeDetails>({
        get value() {
          return appValue();
        },
        get defaultValue() {
          return defaultValue() ?? null;
        },
        onChange: (next, details) => props.onValueChange?.(next, details),
      });
  const [month, setMonth, requestedMonth] = createControllableSignal<
    string,
    CalendarMonthChangeDetails
  >({
    get value() {
      // A month that is not an ISO month shows the month shown first.
      const month = appMonth();
      return month === null ? untrack(firstMonth) : month;
    },
    get defaultValue() {
      return firstMonth();
    },
    onChange: (next, details) => props.onMonthChange?.(next, details),
  });
  // The browser's date, read once mounted, so that the server's HTML, which
  // marks no day as today, and hydration agree.
  const [systemDate, setSystemDate] = createSignal<string>();
  onSettled(() => {
    setSystemDate(systemToday());
  });
  const today = () => appToday() ?? systemDate();
  // The day the user last focused, by a key or a press, then the tab stop
  // it moved from: when the app declines the month the day is in, the tab
  // stop stays where it was.
  const [focused, setFocused] = createSignal<(string | undefined)[]>([]);
  const focus = (date: string) => setFocused([date, untrack(tabStop)]);

  const isAvailable = (date: string) =>
    isDateAvailable(
      date,
      min() ?? undefined,
      max() ?? undefined,
      settings.isDateUnavailable,
    );
  const clamp = (date: string) => {
    const [earliest, latest] = [min(), max()];
    return earliest && date < earliest
      ? earliest
      : latest && date > latest
        ? latest
        : date;
  };
  const formatter = (options: Intl.DateTimeFormatOptions) =>
    dateFormatter(settings.locale, options);
  const fullDate = createMemo(() => formatter({ dateStyle: "full" }));
  const dayNumber = createMemo(() => formatter({ day: "numeric" }));
  const tabStop = createMemo(() => {
    const shown = month();
    const inMonth = (date: string | null | undefined) =>
      date?.startsWith(shown);
    const found = [...focused(), value(), today()].find(inMonth);
    if (found) return found;
    for (let date = shown + "-01"; inMonth(date); date = addDays(date, 1))
      if (isAvailable(date)) return date;
    return shown + "-01";
  });
  const focusTabStop = () =>
    context.grid?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();

  // The form's view of the date, unless a Date Picker around the Calendar
  // holds it. A blocked submission focuses the grid's tab stop. A form
  // reset puts a control back to its default, and so it does this one:
  // through the setter, so that a controlled Calendar asks.
  const hidden = picker
    ? undefined
    : createHiddenDateInput(props, value, min, max, focusTabStop, (event) => {
        setValue!(defaultValue() ?? null, { reason: "reset", event });
        onFlush(hidden!.sync);
      });
  // Shows the month of `date`, focused, and focuses its Day once rendered
  // when `moveFocus`. With no date, as a Date Picker opens with none,
  // today, else the nearest day that can be picked within a year.
  const show = (
    date: string | null,
    details: CalendarMonthChangeDetails,
    moveFocus: boolean,
  ) => {
    let target = date;
    if (!target) {
      const start = clamp(today() ?? systemToday());
      target = start;
      for (let days = 0; days <= 366; days++) {
        const found = [addDays(start, days), addDays(start, -days)].find(
          isAvailable,
        );
        if (found) {
          target = found;
          break;
        }
      }
    }
    if (!target.startsWith(requestedMonth()))
      setMonth(target.slice(0, 7), details);
    focus(target);
    // After the month's own write, which `setMonth` queued first.
    if (moveFocus) onFlush(focusTabStop);
  };
  if (picker) {
    const calendar: DatePickerCalendar = { show };
    picker.calendar = calendar;
    onSettled(() => () => {
      if (picker.calendar === calendar) picker.calendar = undefined;
    });
  }

  const context: CalendarRootContextValue = {
    props: settings,
    value,
    month,
    today,
    tabStop,
    headingId,
    // A Date Picker's `disabled` and `readOnly`, inside one. Not its
    // `required`, which the Calendar has no hidden input to act on: the
    // Date Picker's own parts show it.
    attributes: {
      get "data-disabled"() {
        return settings.disabled ? "" : undefined;
      },
      get "data-readonly"() {
        return settings.readOnly ? "" : undefined;
      },
      get "data-required"() {
        return !picker && props.required ? "" : undefined;
      },
    },
    isAvailable,
    formatter,
    fullDate: (date) => fullDate().format(toUTC(date)),
    dayNumber: (date) => dayNumber().format(toUTC(date)),
    atLimit: (months) => {
      const shown = addMonths(month() + "-01", months).slice(0, 7);
      const limit = months < 0 ? min() : max();
      return (
        !!limit &&
        (months < 0 ? shown < limit.slice(0, 7) : shown > limit.slice(0, 7))
      );
    },
    moveMonth: (months, event) => {
      setMonth(addMonths(requestedMonth() + "-01", months).slice(0, 7), {
        reason: months < 0 ? "previous-press" : "next-press",
        event,
      });
      focus(clamp(addMonths(untrack(tabStop), months)));
    },
    pick: (date, event) => {
      if (settings.disabled) return;
      if (!settings.readOnly && isAvailable(date)) {
        if (picker) return picker.pick(date, event);
        hidden!.change(date, () =>
          setValue!(date, { reason: "item-press", event }),
        );
        onFlush(hidden!.sync);
      }
      // A day that cannot be picked still shows its month, as a key would.
      show(date, { reason: "item-press", event }, true);
    },
    keyDown: (event, date) => {
      const { key } = event;
      if (settings.disabled || event.altKey || event.ctrlKey || event.metaKey)
        return;
      if (key === "Enter" || key === " ") {
        // Space would scroll the page.
        event.preventDefault();
        return context.pick(date, event);
      }
      const firstDayOfWeek = settings.firstDayOfWeek ?? 1;
      // Right to left, the next day is on the left. `direction` inherits,
      // so the Day's own is the grid's.
      const forward =
        getComputedStyle(event.target as Element).direction === "rtl"
          ? "ArrowLeft"
          : "ArrowRight";
      let target: string | undefined;
      if (key === "PageUp" || key === "PageDown") {
        target = addMonths(
          date,
          (key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1),
        );
      } else if (event.shiftKey) {
        // Shift with an arrow selects text.
        return;
      } else if (key === "ArrowLeft" || key === "ArrowRight") {
        target = addDays(date, key === forward ? 1 : -1);
      } else if (key === "ArrowUp" || key === "ArrowDown") {
        target = addDays(date, key === "ArrowUp" ? -7 : 7);
      } else if (key === "Home" || key === "End") {
        target = addDays(
          date,
          (key === "End" ? 6 : 0) - dayOfWeek(date, firstDayOfWeek),
        );
      } else {
        return;
      }
      // The keys would scroll the page.
      event.preventDefault();
      show(clamp(target), { reason: "arrow-key", event }, true);
    },
    focus,
  };

  const elementProps = mergeElementProps(
    context.attributes,
    omit(
      props,
      "render",
      "value",
      "defaultValue",
      "onValueChange",
      "month",
      "defaultMonth",
      "onMonthChange",
      "today",
      "min",
      "max",
      "isDateUnavailable",
      "locale",
      "firstDayOfWeek",
      "name",
      "form",
      "required",
      "disabled",
      "readOnly",
    ),
  );
  return (
    <CalendarRootContext value={context}>
      {renderElement(props, elementProps, (p) => (
        <div {...p} />
      ))}
      {hidden?.element}
    </CalendarRootContext>
  );
}
