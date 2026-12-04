import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

export interface CalendarDayProps extends JSX.HTMLAttributes<HTMLElement> {
  /** The day's ISO date, as Week's child is given it. */
  date: string;
  /** Renders the day as another element, which must be a `<td>`. Read once. */
  render?: RenderProp;
}

/**
 * A day: the `<td>` gridcell, which takes focus itself, named by its full
 * date, with the day of the month as its text, which children replace. A
 * press, Enter or Space picks it; the arrow keys, Home, End and the Page
 * keys move focus through the grid.
 */
export function CalendarDay(props: CalendarDayProps) {
  const root = useCalendarRootContext();
  const is = (date: string | null | undefined) => date === props.date;
  const ownProps = merge(root.attributes, {
    // A <td> in a grid is a gridcell, but not to every tool that reads the
    // role, such as Testing Library's.
    role: "gridcell",
    get tabindex() {
      return !root.props.disabled && root.tabStop() === props.date ? 0 : -1;
    },
    get "aria-label"() {
      return root.fullDate(props.date);
    },
    get "aria-selected"() {
      return is(root.value()) ? "true" : undefined;
    },
    get "aria-current"() {
      return is(root.today()) ? "date" : undefined;
    },
    get "aria-disabled"() {
      return root.isAvailable(props.date) ? undefined : "true";
    },
    get "data-selected"() {
      return is(root.value()) ? "" : undefined;
    },
    get "data-today"() {
      return is(root.today()) ? "" : undefined;
    },
    get "data-outside-month"() {
      return props.date.startsWith(root.month()) ? undefined : "";
    },
    get "data-disabled"() {
      return root.props.disabled || !root.isAvailable(props.date)
        ? ""
        : undefined;
    },
    get children() {
      return root.dayNumber(props.date);
    },
    onClick: (event: MouseEvent) => root.pick(props.date, event),
    onKeyDown: (event: KeyboardEvent) => root.keyDown(event, props.date),
    onFocus: () => root.focus(props.date),
  }) as ElementProps;
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "date"),
  );
  return renderElement(props, elementProps, (p) => <td {...p} />);
}
