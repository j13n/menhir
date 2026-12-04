import type { JSX } from "@solidjs/web";
import { For, merge, omit, untrack } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

export interface CalendarWeekProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "children"
> {
  /** The week's seven dates, as GridBody's child is given them. */
  week: string[];
  /** Renders one day, a `Calendar.Day`, given its ISO date. Called for each. */
  children: (date: string) => JSX.Element;
  /** Renders the week as another element, which must be a `<tr>`. Read once. */
  render?: RenderProp;
}

/** A week: a `<tr>`, whose child is a function that renders one day. */
export function CalendarWeek(props: CalendarWeekProps) {
  const root = useCalendarRootContext();
  const renderDay = untrack(() => props.children);
  const ownProps = merge(root.attributes, {
    get children() {
      return <For each={props.week}>{(date) => renderDay(date)}</For>;
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "week", "children"),
  );
  return renderElement(props, elementProps, (p) => <tr {...p} />);
}
