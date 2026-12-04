import type { JSX } from "@solidjs/web";
import { createEffect, merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useDatePickerRootContext } from "../root/DatePickerRootContext.ts";

export interface DatePickerInputProps extends Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "ref" | "id" | "value" | "defaultValue" | "type"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** Renders the input with your own component, which must render an `<input>`. Read once. */
  render?: RenderProp;
}

/**
 * Where the date is typed: an `<input type="text" role="combobox"
 * aria-haspopup="dialog">` with `aria-expanded`, naming the Popup in
 * `aria-controls`. Shows the date in the locale's numeric format, keeps
 * text as it is typed, and reads it back on blur and on Enter. Down Arrow
 * and Alt+Down Arrow open the popup; Escape closes it. Takes the Root's
 * `id`; place it inside `DatePicker.Root`.
 */
export function DatePickerInput(props: DatePickerInputProps) {
  const root = useDatePickerRootContext();
  const ownProps = merge(root.attributes, {
    type: "text",
    role: "combobox",
    "aria-haspopup": "dialog",
    autocomplete: "off",
    get id() {
      return root.inputId();
    },
    // The `value` attribute, not the property, as Number Field's Input: a
    // binding of `value` would write the text again over the user's when
    // another attribute of the element changes, such as `aria-expanded`.
    get defaultValue() {
      return root.text();
    },
    get disabled() {
      return root.props.disabled;
    },
    get readonly() {
      return root.props.readOnly;
    },
    get "aria-expanded"() {
      return root.open() ? "true" : "false";
    },
    "aria-controls": root.popupId,
    // Solid 2.0 removes an attribute set to false, so spell the value out.
    get "aria-required"() {
      return root.props.required ? ("true" as const) : undefined;
    },
    // From a Field around the Root, which is its Control.
    get "aria-describedby"() {
      return root.props["aria-describedby"];
    },
    get "aria-invalid"() {
      return root.props["aria-invalid"];
    },
    onInput: (event: Event) => root.edit(event),
    onKeyDown: (event: KeyboardEvent) => {
      // An input method's keys, such as the Enter that commits what it
      // composed.
      if (event.isComposing || event.keyCode === 229) return;
      const { key } = event;
      // Enter commits and goes on, so that a form submits the date.
      if (key === "Enter") return root.commit(event);
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (key === "ArrowDown") {
        if (!root.openPopup("arrow-key", event, root.input)) return;
      } else if (key === "Escape" && root.open()) {
        root.closePopup("escape-key", event, false);
      } else return;
      event.preventDefault();
    },
    onBlur: (event: FocusEvent) => {
      root.commit(event);
      if (root.focusLeft(event) && root.open())
        root.closePopup("focus-out", event, false);
    },
    ref: (element: HTMLElement) => {
      root.input = element as HTMLInputElement;
    },
  }) as ElementProps;
  // The value changed, by the app or the user: the input shows its text,
  // over any text the user had typed.
  createEffect(
    () => root.text(),
    () => root.sync(),
  );
  // Typed for an input; the merge takes any element's attributes.
  const consumerProps = omit(props, "render");
  const elementProps = mergeElementProps(
    ownProps,
    consumerProps as JSX.HTMLAttributes<HTMLElement>,
  );
  return renderElement(props, elementProps, (p) => <input {...p} />);
}
