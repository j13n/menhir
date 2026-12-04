import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCalendarRootContext } from "../root/CalendarRootContext.ts";

export interface CalendarGridProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Renders the grid as another element, which must be a `<table>`. Read once. */
  render?: RenderProp;
}

/**
 * The month's days: a `<table role="grid">`, labelled by the Heading.
 * Place a GridHead and a GridBody inside it.
 */
export function CalendarGrid(props: CalendarGridProps) {
  const root = useCalendarRootContext();
  const ownProps = merge(root.attributes, {
    role: "grid",
    "aria-labelledby": root.headingId,
    // Solid 2.0 removes an attribute set to false, so spell the value out.
    get "aria-disabled"() {
      return root.props.disabled ? "true" : undefined;
    },
    get "aria-readonly"() {
      return root.props.readOnly ? "true" : undefined;
    },
    ref: (element: HTMLElement) => {
      root.grid = element;
    },
  }) as ElementProps;
  const elementProps = mergeElementProps(ownProps, omit(props, "render"));
  return renderElement(props, elementProps, (p) => <table {...p} />);
}
