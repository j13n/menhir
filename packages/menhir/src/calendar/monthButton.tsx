import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { warnUnlessButton } from "../core/button.ts";
import type { ButtonElementProps } from "../core/button.ts";
import { mergeElementProps } from "../core/mergeElementProps.ts";
import { renderElement } from "../core/renderElement.tsx";
import type { RenderProp } from "../core/renderElement.tsx";
import { useCalendarRootContext } from "./root/CalendarRootContext.ts";

export interface MonthButtonProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Renders the button with your own component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * Previous or Next: a `<button type="button">` that shows the month before
 * or after. At a month wholly outside `min` or `max` it is `aria-disabled`
 * and does nothing, and stays focusable, so pressing it up to the limit
 * keeps focus; while the Calendar is disabled it is natively disabled.
 */
export function renderMonthButton(
  props: MonthButtonProps,
  months: 1 | -1,
  part: string,
): JSX.Element {
  const root = useCalendarRootContext();
  const ownProps = merge(root.attributes, {
    type: "button",
    get disabled() {
      return root.props.disabled;
    },
    get "aria-disabled"() {
      return !root.props.disabled && root.atLimit(months)
        ? ("true" as const)
        : undefined;
    },
    get "data-disabled"() {
      return root.props.disabled || root.atLimit(months) ? "" : undefined;
    },
    onClick: (event: MouseEvent) => {
      if (!root.props.disabled && !root.atLimit(months))
        root.moveMonth(months, event);
    },
    ref: (element: HTMLElement) => {
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(element, part);
    },
  } satisfies ButtonElementProps);
  const elementProps = mergeElementProps(ownProps, omit(props, "render"));
  return renderElement(props, elementProps, (p) => <button {...p} />);
}
