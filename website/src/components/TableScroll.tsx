import type { JSX } from "@solidjs/web";

import SiteScrollArea from "./SiteScrollArea";

/**
 * Holds a table that can be wider than a phone screen. The table scrolls
 * sideways inside a Scroll Area instead of widening the page, its
 * scrollbar along the bottom inside the last row's padding. The box takes
 * the table's vertical margin, so the table sits flush inside it.
 */
export default function TableScroll(
  props: {
    children: JSX.Element;
  } & (
    | {
        /** The scroller's name, such as the table's. */
        label: string;
        labelledBy?: undefined;
      }
    | {
        /** The id of the element that names the scroller, such as a heading. */
        labelledBy: string;
        label?: undefined;
      }
  ),
) {
  return (
    <SiteScrollArea
      label={props.label}
      labelledBy={props.labelledBy}
      class="my-3"
      contentClass="[&>table]:my-0"
    >
      {props.children}
    </SiteScrollArea>
  );
}
