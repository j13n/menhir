import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { toUTC } from "../../core/date.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

// No `id`: the Root generates the Heading's, which the Grid names in
// `aria-labelledby` and hydration reads the month shown from.
export interface CalendarHeadingProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "id"
> {
  /**
   * How the month is written, as `Intl.DateTimeFormat` options. Default
   * `{ month: "long", year: "numeric" }`.
   */
  format?: Intl.DateTimeFormatOptions;
  /** Renders the heading as another element, such as an `<h2>`. Read once. */
  render?: RenderProp;
}

/**
 * The month shown and its year, such as "December 2026": a `<div
 * aria-live="polite">`, so that a change of month is announced, which names
 * the Grid. `data-month` is the month as `YYYY-MM`.
 */
export function CalendarHeading(props: CalendarHeadingProps) {
  const root = useCalendarRootContext();
  const ownProps = merge(root.attributes, {
    id: root.headingId,
    "aria-live": "polite",
    get "data-month"() {
      return root.month();
    },
    get children() {
      return root
        .formatter(props.format ?? { month: "long", year: "numeric" })
        .format(toUTC(root.month() + "-01"));
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    // An `id` from untyped code would break the Grid's name, so it is
    // dropped too.
    omit(
      props as CalendarHeadingProps & { id?: string },
      "render",
      "format",
      "children",
      "id",
    ),
  );
  return renderElement(props, elementProps, (p) => <div {...p} />);
}
