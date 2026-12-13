import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import { warnUnlessButton } from "../../core/button.ts";
import type { ButtonElementProps } from "../../core/button.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { useSortableItemContext } from "../item/SortableItemContext.ts";
import { useSortableRootContext } from "../root/SortableRootContext.ts";

export interface SortableHandleProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Renders the handle as another component, a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * What its Item is moved by: a `<button>`. Name it after the item, such as
 * "Move Flour". Place it inside `Sortable.Item`.
 */
export function SortableHandle(props: SortableHandleProps) {
  const root = useSortableRootContext();
  const item = useSortableItemContext();
  let handle: HTMLElement | undefined;
  // The press, while it may still become a drag.
  let press: PointerEvent | undefined;
  const release = (event: PointerEvent) => {
    if (event.pointerId === press?.pointerId) press = undefined;
  };
  const ownProps: ButtonElementProps = {
    type: "button",
    // Not while an item is picked up: a press on it then drops that item
    // here, and a disabled button takes none.
    get disabled() {
      return item.disabled() && !root.sorting();
    },
    get "data-disabled"() {
      return item.disabled() ? "" : undefined;
    },
    get "aria-describedby"() {
      return root.instructionsId();
    },
    // A touch on it drags, and neither scrolls nor zooms the page.
    style: { "touch-action": "none" },
    onPointerDown: (event) => {
      if (event.button || !event.isPrimary || item.disabled()) return;
      press = event;
      // Captured at once, since a fast pointer leaves it before its first
      // move arrives.
      handle!.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event) => {
      if (
        event.pointerId === press?.pointerId &&
        Math.abs(event.clientX - press.clientX) +
          Math.abs(event.clientY - press.clientY) >
          5
      ) {
        root.pickUp(item.value(), handle!, press);
        press = undefined;
      }
      root.drag(event);
    },
    onPointerUp: (event) => {
      release(event);
      root.drop(event);
    },
    onPointerCancel: root.lose,
    onLostPointerCapture: (event) => {
      release(event);
      root.lose(event);
    },
    // An image in it would start the browser's own drag, which cancels the
    // pointer.
    onDragStart: (event) => event.preventDefault(),
    onClick: () => root.pickUp(item.value(), handle!),
    ref: (element) => {
      handle = element;
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(element, "Sortable.Handle");
    },
  };
  const elementProps = mergeElementProps(ownProps, omit(props, "render"));
  return renderElement(props, elementProps, (p) => <button {...p} />);
}
