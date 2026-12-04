import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import {
  createMemo,
  createSignal,
  createUniqueId,
  isHydrating,
  omit,
  onFlush,
  onSettled,
  untrack,
} from "solid-js";

import type { ChangeDetails } from "../../core/changeReason.ts";
import { createControllableSignal } from "../../core/createControllableSignal.ts";
import {
  isDateAvailable,
  isISODate,
  systemToday,
  toUTC,
} from "../../core/date.ts";
import { onFormReset } from "../../core/formReset.ts";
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
  "previous-press" | "next-press" | "arrow-key" | "item-press"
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
 * ISO date, the form's view of it.
 */
export function CalendarRoot(props: CalendarRootProps) {
  const headingId = createUniqueId();
  // Hydration adopts the server's text and attributes as they are, so the
  // month shown starts as the server's, which its Heading carries: near
  // midnight the browser's date may be in another month.
  const serverMonth = isHydrating()
    ? document.getElementById(headingId)?.getAttribute("data-month")
    : undefined;
  // A date prop that is not an ISO date, such as "2026-02-30", is read as
  // `null`, so that it cannot break the grid's arithmetic, and development
  // builds say so. A memo per prop, so each value is checked, and warned
  // of, once.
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
    createMemo(() => {
      const text = props[name];
      const isMonth = name === "month" || name === "defaultMonth";
      if (text == null || isISODate(isMonth ? text + "-01" : text)) return text;
      if (isDev)
        console.warn(
          `[menhir] Calendar ignored ${name}="${text}", which is not an ISO ${isMonth ? 'month, such as "2026-12"' : 'date, such as "2026-12-04"'}.`,
        );
      return null;
    });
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
      (appValue() ?? defaultValue() ?? appToday() ?? systemToday())
    ).slice(0, 7);
  const [value, setValue] = createControllableSignal<
    string | null,
    CalendarValueChangeDetails
  >({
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
  let hidden: HTMLInputElement | undefined;

  const isAvailable = (date: string) =>
    isDateAvailable(
      date,
      min() ?? undefined,
      max() ?? undefined,
      props.isDateUnavailable,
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
    new Intl.DateTimeFormat(props.locale, { ...options, timeZone: "UTC" });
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

  // Puts the hidden input back to the value, once it has settled: a
  // controlled Calendar's consumer may have declined the change.
  const sync = () => {
    if (hidden) hidden.value = untrack(value) ?? "";
  };
  // Shows the month of `date`, focused, and focuses its Day once rendered.
  const show = (
    date: string,
    reason: "arrow-key" | "item-press",
    event: Event,
  ) => {
    if (!date.startsWith(requestedMonth()))
      setMonth(date.slice(0, 7), { reason, event });
    focus(date);
    // After the month's own write, which `setMonth` queued first.
    onFlush(focusTabStop);
  };

  const context: CalendarRootContextValue = {
    props,
    value,
    month,
    today,
    tabStop,
    headingId,
    attributes: {
      get "data-disabled"() {
        return props.disabled ? "" : undefined;
      },
      get "data-readonly"() {
        return props.readOnly ? "" : undefined;
      },
      get "data-required"() {
        return props.required ? "" : undefined;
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
      if (props.disabled) return;
      if (!props.readOnly && isAvailable(date)) {
        // The hidden input changes first and fires its native events, as a
        // native control does, so the form's listeners see the new date.
        const before = hidden?.value;
        if (hidden) hidden.value = date;
        setValue(date, { reason: "item-press", event });
        if (hidden && hidden.value !== before) {
          hidden.dispatchEvent(new Event("input", { bubbles: true }));
          hidden.dispatchEvent(new Event("change", { bubbles: true }));
        }
        onFlush(sync);
      }
      // A day that cannot be picked still shows its month, as a key would.
      show(date, "item-press", event);
    },
    keyDown: (event, date) => {
      const { key } = event;
      if (props.disabled || event.altKey || event.ctrlKey || event.metaKey)
        return;
      if (key === "Enter" || key === " ") {
        // Space would scroll the page.
        event.preventDefault();
        return context.pick(date, event);
      }
      const firstDayOfWeek = props.firstDayOfWeek ?? 1;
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
      show(clamp(target), "arrow-key", event);
    },
    focus,
  };

  // A form reset puts a control back to its default, and so it does this
  // one: through the setter, so that a controlled Calendar asks.
  onFormReset(
    () => hidden?.form,
    (event) => {
      setValue(defaultValue() ?? null, { reason: "reset", event });
      onFlush(sync);
    },
    () => {
      hidden!.defaultValue = hidden!.value;
    },
  );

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
      <input
        type="date"
        aria-hidden="true"
        tabindex={-1}
        style={visuallyHidden}
        name={props.name}
        form={props.form}
        min={min() ?? undefined}
        max={max() ?? undefined}
        required={props.required}
        disabled={props.disabled}
        readonly={props.readOnly}
        value={value() ?? ""}
        // The browser focuses an invalid input when it blocks a submission.
        // The user knows the grid, not the hidden input.
        onFocus={focusTabStop}
        ref={(element) => {
          hidden = element;
        }}
      />
    </CalendarRootContext>
  );
}

// Hidden from sight but not from the form. Not `display: none`, so the
// browser can still anchor a validation message to it.
const visuallyHidden =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";
