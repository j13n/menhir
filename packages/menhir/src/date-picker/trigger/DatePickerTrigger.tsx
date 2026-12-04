import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { warnUnlessButton } from "../../core/button.ts";
import type { ButtonElementProps } from "../../core/button.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { useDatePickerRootContext } from "../root/DatePickerRootContext.ts";

export interface DatePickerTriggerProps extends JSX.HTMLAttributes<HTMLElement> {
  /**
   * The button's name, given the chosen date written in full, such as
   * "Friday, December 4, 2026", or `null` for none: `(date) => date ?
   * \`Change date, ${date}\` : "Choose date"`. Without it, name the button
   * with `aria-label`.
   */
  label?: (date: string | null) => string;
  /** Renders the button with your own component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * The button that opens and closes the popup: a `<button type="button"
 * tabindex="-1">` with `aria-haspopup="dialog"`, `aria-expanded` and
 * `aria-controls` naming the Popup. Out of the tab order, since the Input
 * takes the keys, and a press keeps focus where it is. Opening focuses the
 * Calendar's chosen day, and Escape returns focus here. Place it inside
 * `DatePicker.Root`.
 */
export function DatePickerTrigger(props: DatePickerTriggerProps) {
  const root = useDatePickerRootContext();
  const ownProps = merge(root.attributes, {
    type: "button",
    tabindex: -1,
    get disabled() {
      return root.props.disabled;
    },
    "aria-haspopup": "dialog",
    get "aria-expanded"() {
      return root.open() ? "true" : "false";
    },
    "aria-controls": root.popupId,
    get "aria-label"() {
      return props.label?.(root.fullDate());
    },
    // Focus stays where it is: the Input, or the Calendar's day.
    onMouseDown: (event: MouseEvent) => event.preventDefault(),
    onClick: (event: MouseEvent) => {
      if (root.open()) root.closePopup("trigger-press", event, true);
      else root.openPopup("trigger-press", event, root.trigger);
    },
    ref: (element: HTMLElement) => {
      root.trigger = element;
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(element, "DatePicker.Trigger");
    },
  } satisfies ButtonElementProps & { tabindex: number });
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "label"),
  );
  return renderElement(props, elementProps, (p) => <button {...p} />);
}
