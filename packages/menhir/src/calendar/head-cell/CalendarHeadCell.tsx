import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { toUTC } from "../../core/date.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

export interface CalendarHeadCellProps extends JSX.HTMLAttributes<HTMLElement> {
  /** The weekday, 1 for Monday to 7 for Sunday, as GridHead's child is given it. */
  weekday: number;
  /** Renders the header as another element, which must be a `<th>`. Read once. */
  render?: RenderProp;
}

/**
 * A weekday's header: a `<th scope="col">` with the short weekday, such as
 * "Mon", as its text, and the long one as its `aria-label`.
 */
export function CalendarHeadCell(props: CalendarHeadCellProps) {
  const root = useCalendarRootContext();
  // 1 January 2024 was a Monday.
  const name = (weekday: "short" | "long") =>
    root.formatter({ weekday }).format(toUTC("2024-01-0" + props.weekday));
  const ownProps = merge(root.attributes, {
    scope: "col",
    get "aria-label"() {
      return name("long");
    },
    get children() {
      return name("short");
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "weekday"),
  );
  return renderElement(props, elementProps, (p) => <th {...p} />);
}
