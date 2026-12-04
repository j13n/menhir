import type { JSX } from "@solidjs/web";
import { createMemo, For, merge, omit, untrack } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { addDays, dayOfWeek } from "../month.ts";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

const sevens = [0, 1, 2, 3, 4, 5, 6];

export interface CalendarGridBodyProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "children"
> {
  /**
   * Renders one week, a `Calendar.Week`, given its seven dates as ISO dates.
   * Called for each of the six weeks shown.
   */
  children: (week: string[]) => JSX.Element;
  /** Renders the body as another element, which must be a `<tbody>`. Read once. */
  render?: RenderProp;
}

/**
 * The weeks: a `<tbody>`, whose child is a function that renders one week.
 * Always six weeks, from the week of the month's first day, so the grid's
 * height does not change with the month.
 */
export function CalendarGridBody(props: CalendarGridBodyProps) {
  const root = useCalendarRootContext();
  const renderWeek = untrack(() => props.children);
  // Each week by its first date, so a week shown in both months keeps its
  // elements when the month changes.
  const weekStarts = createMemo(() => {
    const first = root.month() + "-01";
    const start = addDays(
      first,
      -dayOfWeek(first, root.props.firstDayOfWeek ?? 1),
    );
    return [0, 1, 2, 3, 4, 5].map((week) => addDays(start, week * 7));
  });
  const ownProps = merge(root.attributes, {
    get children() {
      return (
        <For each={weekStarts()}>
          {(start) => renderWeek(sevens.map((day) => addDays(start, day)))}
        </For>
      );
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "children"),
  );
  return renderElement(props, elementProps, (p) => <tbody {...p} />);
}
