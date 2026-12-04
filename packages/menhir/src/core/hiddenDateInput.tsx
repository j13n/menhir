import type { JSX } from "@solidjs/web";
import { untrack } from "solid-js";

import { onFormReset } from "./formReset.ts";

/** The props of a date control that its hidden input takes, read where used. */
export interface HiddenDateInputProps {
  readonly name?: string;
  readonly form?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
}

/** The form's view of a date control, from `createHiddenDateInput`. */
export interface HiddenDateInput {
  /** The `<input>`, for the control to render after its own element. */
  readonly element: JSX.Element;
  /** The input once rendered, for its validity. */
  input(): HTMLInputElement | undefined;
  /**
   * A user's change to `date`: writes the input, calls `set`, which sets
   * the control's value, then fires the input's native `input` and
   * `change` if it changed, as a native control does, so the form's
   * listeners, a Field and a Form see the new date.
   */
  change(date: string | null, set: () => void): void;
  /**
   * Puts the input back to the value, once it has settled: a controlled
   * control's consumer may have declined the change.
   */
  sync(): void;
}

/**
 * The form's view of Calendar's and Date Picker's date (PLAN.md section 8,
 * "The hidden input is the form's view of the control"): a visually hidden
 * `<input type="date">` with the ISO date, `min`, `max` and the control's
 * form props, so that `FormData`, constraint validation and the browser's
 * messages work as for a native date input.
 *
 * - `props` are the control's own, read where they are used.
 * - `value`, `min` and `max` are the control's checked ISO dates.
 * - `focus` moves focus to the control, when the browser focuses the input,
 *   as it does when it blocks a submission.
 * - `reset` asks for the control's default on a form reset, through the
 *   setter, so that a controlled control asks (`onFormReset`).
 *
 * Positional parameters, as `createHiddenInput`'s, for size.
 */
export function createHiddenDateInput(
  props: HiddenDateInputProps,
  value: () => string | null,
  min: () => string | null | undefined,
  max: () => string | null | undefined,
  focus: () => void,
  reset: (event: Event) => void,
): HiddenDateInput {
  let input: HTMLInputElement | undefined;
  onFormReset(
    () => input?.form,
    reset,
    // Held through the browser's reset (`onFormReset`).
    () => {
      input!.defaultValue = input!.value;
    },
  );
  return {
    element: (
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
        // The user knows the control, not the hidden input.
        onFocus={() => focus()}
        ref={(element) => {
          input = element;
        }}
      />
    ),
    input: () => input,
    change: (date, set) => {
      const before = input?.value;
      if (input) input.value = date ?? "";
      set();
      if (input && input.value !== before) {
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    },
    sync: () => {
      if (input) input.value = untrack(value) ?? "";
    },
  };
}

// Hidden from sight but not from the form. Not `display: none`, so the
// browser can still anchor a validation message to it.
const visuallyHidden =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";
