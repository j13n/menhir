import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createUniqueId,
  omit,
  onFlush,
  untrack,
} from "solid-js";

import type { ChangeDetails } from "../../core/changeReason.ts";
import { createControllableSignal } from "../../core/createControllableSignal.ts";
import { dateFormatter, readISODate, toUTC } from "../../core/date.ts";
import { DatePickerContext } from "../../core/datePickerContext.ts";
import type {
  DatePickerContextValue,
  DatePickerSettings,
} from "../../core/datePickerContext.ts";
import { createHiddenDateInput } from "../../core/hiddenDateInput.tsx";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import type { OpenChangeDetails } from "../../floating/dismissal/reason.ts";
import { inputFormatter, parseDate } from "../parse.ts";
import { DatePickerRootContext } from "./DatePickerRootContext.ts";
import type { DatePickerRootContextValue } from "./DatePickerRootContext.ts";

/** Why the value changed: a day picked, a date typed, or a form reset. */
export type DatePickerValueChangeDetails = ChangeDetails<
  "item-press" | "input-change" | "reset"
>;

// `min`, `max`, `isDateUnavailable`, `today`, `locale`, `firstDayOfWeek`,
// `disabled` and `readOnly` are the settings a Calendar inside takes,
// declared in `core`.
export interface DatePickerRootProps
  extends JSX.HTMLAttributes<HTMLElement>, DatePickerSettings {
  /** The chosen date as an ISO date, `"2026-12-04"`, when controlled; `null` for none. */
  value?: string | null;
  /** The date to start with when uncontrolled, and the one a form reset puts back. */
  defaultValue?: string | null;
  /**
   * Called with the new date, and why, when the user picks a day or types a
   * date, once committed, and on a form reset.
   */
  onValueChange?: (
    value: string | null,
    details: DatePickerValueChangeDetails,
  ) => void;
  /** Whether the popup is open, when controlled. */
  open?: boolean;
  /** Whether the popup is open at first, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with the new state, and why, when the user opens or closes the popup. */
  onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
  /**
   * The validation message of a typed date `isDateUnavailable` rules out.
   * Default: a generic English one.
   */
  unavailableMessage?: string;
  /** The name the date is submitted under. */
  name?: string;
  /** The `id` of the form the date belongs to, when the Date Picker is not inside it. */
  form?: string;
  /** Whether the form can be submitted only with a date. */
  required?: boolean;
  /** Renders the Root as another element or component. Read once. */
  render?: RenderProp;
}

/**
 * The date picker: a `<div>` around its Input and Trigger, which holds the
 * chosen date and whether the popup is open, then a visually hidden
 * `<input type="date">` with the ISO date, the form's view of it. Its
 * `id`, `aria-describedby` and `aria-invalid` go on the Input, so it joins
 * a Field as `Field.Control`'s `render`. A Calendar inside its Popup takes
 * its value and constraints.
 */
export function DatePickerRoot(props: DatePickerRootProps) {
  // A date prop that is not an ISO date is read as `null`, as Calendar
  // reads it, and development builds say so, once per value.
  const iso = (name: "value" | "defaultValue" | "today" | "min" | "max") =>
    createMemo(() => readISODate("DatePicker", name, props[name]));
  const appValue = iso("value");
  const defaultValue = iso("defaultValue");
  const today = iso("today");
  const min = iso("min");
  const max = iso("max");
  const [value, setValue, requested] = createControllableSignal<
    string | null,
    DatePickerValueChangeDetails
  >({
    get value() {
      return appValue();
    },
    get defaultValue() {
      return defaultValue() ?? null;
    },
    onChange: (next, details) => props.onValueChange?.(next, details),
  });
  const [open, setOpen] = createControllableSignal<boolean, OpenChangeDetails>({
    get value() {
      return props.open;
    },
    get defaultValue() {
      return props.defaultOpen ?? false;
    },
    onChange: (next, details) => props.onOpenChange?.(next, details),
  });
  const formatter = createMemo(() => inputFormatter(props.locale));
  const fullFormatter = createMemo(() =>
    dateFormatter(props.locale, { dateStyle: "full" }),
  );
  const format = (date: string | null) =>
    date === null ? "" : formatter().format(toUTC(date));
  const generatedId = createUniqueId();
  // Where focus returns on Escape: the Trigger that opened the popup, else
  // the Input.
  let opener: HTMLElement | undefined;
  // Whether the user has edited the Input's text since it last showed the
  // value.
  let edited = false;

  // The custom validity of a date `isDateUnavailable` rules out; `min` and
  // `max` are the hidden input's own.
  const unavailableMessage = (date: string | null) =>
    date && props.isDateUnavailable?.(date)
      ? (props.unavailableMessage ?? "Choose an available date.")
      : "";
  const validate = (date: string | null) =>
    hidden.input()?.setCustomValidity(unavailableMessage(date));
  const hidden = createHiddenDateInput(
    props,
    value,
    min,
    max,
    // A blocked submission focuses the Input, the field the user knows.
    () => context.input?.focus(),
    // A form reset puts a control back to its default, and so it does this
    // one: through the setter, so that a controlled Date Picker asks. The
    // Input's text is bound as its `defaultValue`, which the browser resets
    // it to.
    (event) => {
      setValue(defaultValue() ?? null, { reason: "reset", event });
      onFlush(sync);
    },
  );

  // Puts the Input and the hidden input back to the value, once it has
  // settled: a controlled Date Picker's consumer may have declined the
  // change, and a commit shows the date in the locale's format.
  const sync = () => {
    edited = false;
    const date = untrack(value);
    const text = untrack(() => format(date));
    if (context.input && context.input.value !== text) {
      context.input.value = text;
    }
    hidden.sync();
    validate(date);
  };
  // A change by the user. The hidden input changes first, valid or not.
  const change = (
    next: string | null,
    reason: DatePickerValueChangeDetails["reason"],
    event: Event,
  ) => {
    validate(next);
    hidden.change(next, () => setValue(next, { reason, event }));
    onFlush(sync);
  };

  const picker: DatePickerContextValue = {
    value,
    // Every setting, which the compiler checks against the interface: the
    // Calendar and the `omit` below read their names from here.
    settings: {
      get min() {
        return min() ?? undefined;
      },
      get max() {
        return max() ?? undefined;
      },
      get isDateUnavailable() {
        return props.isDateUnavailable;
      },
      get today() {
        return today() ?? undefined;
      },
      get locale() {
        return props.locale;
      },
      get firstDayOfWeek() {
        return props.firstDayOfWeek;
      },
      get disabled() {
        return props.disabled;
      },
      get readOnly() {
        return props.readOnly;
      },
    } satisfies Record<keyof DatePickerSettings, unknown>,
    pick: (date, event) => {
      change(date, "item-press", event);
      setOpen(false, { reason: "item-press", event });
      context.input?.focus();
    },
  };

  const context: DatePickerRootContextValue = {
    props,
    value,
    open,
    text: () => format(value()),
    fullDate: () => {
      const date = value();
      return date === null ? null : fullFormatter().format(toUTC(date));
    },
    inputId: () => props.id || generatedId,
    popupId: createUniqueId(),
    attributes: {
      get "data-open"() {
        return open() ? "" : undefined;
      },
      get "data-closed"() {
        return open() ? undefined : "";
      },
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
    sync,
    commit: (event) => {
      if (!edited || !context.input) return;
      const parsed = parseDate(formatter(), context.input.value);
      // Text that is not a date goes back to the value's.
      if (parsed === undefined) return sync();
      change(parsed, "input-change", event);
    },
    edit: (event) => {
      edited = true;
      // While the popup is open, the Calendar moves to the date typed so
      // far, without setting it.
      const parsed = parseDate(formatter(), context.input!.value);
      if (parsed && open())
        picker.calendar?.show(parsed, { reason: "input-change", event }, false);
    },
    openPopup: (reason, event, from) => {
      if (props.disabled || props.readOnly) return false;
      setOpen(true, { reason, event });
      // Once a controlled Date Picker's consumer has accepted: a declined
      // open commits nothing and moves no focus.
      onFlush(() => {
        if (!open()) return;
        opener = from;
        // The typed date is the one the Calendar opens on.
        context.commit(event);
        if (picker.calendar)
          picker.calendar.show(requested(), { reason, event }, true);
        else context.popup?.focus();
      });
      return true;
    },
    closePopup: (reason, event, returnFocus) => {
      setOpen(false, { reason, event });
      if (returnFocus) (opener ?? context.input)?.focus();
    },
    inside: (target) =>
      target instanceof Node &&
      !!(context.input?.contains(target) || context.popup?.contains(target)),
    focusLeft: (event) =>
      // Focus lost to another window comes back where it was.
      document.hasFocus() && !context.inside(event.relatedTarget),
  };

  // An app's value, or an `isDateUnavailable` that changes, is checked too.
  createEffect(
    () => unavailableMessage(value()),
    (message) => {
      hidden.input()?.setCustomValidity(message);
    },
  );

  const elementProps = mergeElementProps(
    context.attributes,
    omit(
      props,
      ...(Object.keys(picker.settings) as (keyof DatePickerSettings)[]),
      "render",
      "value",
      "defaultValue",
      "onValueChange",
      "open",
      "defaultOpen",
      "onOpenChange",
      "unavailableMessage",
      "name",
      "form",
      "required",
      "id",
      "aria-describedby",
      "aria-invalid",
    ),
  );
  return (
    <DatePickerRootContext value={context}>
      <DatePickerContext value={picker}>
        {renderElement(props, elementProps, (p) => (
          <div {...p} />
        ))}
      </DatePickerContext>
      {hidden.element}
    </DatePickerRootContext>
  );
}
