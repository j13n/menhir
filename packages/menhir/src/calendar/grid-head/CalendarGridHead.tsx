import type { JSX } from "@solidjs/web";
import { createMemo, For, merge, omit, untrack } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

export interface CalendarGridHeadProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "children"
> {
  /**
   * Renders one weekday's header, a `Calendar.HeadCell`, given the weekday,
   * 1 for Monday to 7 for Sunday. Called for each, in the week's order.
   */
  children: (weekday: number) => JSX.Element;
  /** Renders the head as another element, which must be a `<thead>`. Read once. */
  render?: RenderProp;
}

/**
 * The weekdays' row: a `<thead>` with one `<tr>`, whose child is a function
 * that renders one weekday's header.
 */
export function CalendarGridHead(props: CalendarGridHeadProps) {
  const root = useCalendarRootContext();
  const renderHeadCell = untrack(() => props.children);
  const weekdays = createMemo(() =>
    [0, 1, 2, 3, 4, 5, 6].map(
      (day) => (((root.props.firstDayOfWeek ?? 1) + day - 1) % 7) + 1,
    ),
  );
  const ownProps = merge(root.attributes, {
    get children() {
      return (
        <tr>
          <For each={weekdays()}>{(weekday) => renderHeadCell(weekday)}</For>
        </tr>
      );
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "children"),
  );
  return renderElement(props, elementProps, (p) => <thead {...p} />);
}
