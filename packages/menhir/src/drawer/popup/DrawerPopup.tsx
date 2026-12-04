import { omit, onFlush } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import type { ElementProps } from "../../core/renderElement.tsx";
import { renderDialogPopup } from "../../dialog/popup/renderDialogPopup.tsx";
import type { DialogPopupProps } from "../../dialog/popup/renderDialogPopup.tsx";
import { useDialogRootContext } from "../../dialog/root/DialogRootContext.ts";
import { createOutsidePress } from "../../floating/dismissal/outsidePress.ts";
import { createSwipe } from "../../floating/dismissal/swipe.ts";
import type { SwipeDirection } from "../../floating/dismissal/swipe.ts";

/**
 * The edge of the screen a drawer is at. `start` and `end` are the inline
 * edges: left and right in a left-to-right page, the other way round in a
 * right-to-left one.
 */
export type DrawerSide = "top" | "right" | "bottom" | "left" | "start" | "end";

export interface DrawerPopupProps extends DialogPopupProps {
  /**
   * The edge it is at, and is swiped away toward, written to `data-side`
   * as given. Default `"bottom"`.
   */
  side?: DrawerSide;
  /** The distance of a drag that closes it, in pixels. Default 50. */
  swipeThreshold?: number;
}

/**
 * The drawer itself: Dialog's Popup, a `<dialog>` opened with `showModal()`,
 * at an edge of the screen the stylesheet places it at, by `data-side`,
 * and swiped away toward that edge, which reports the reason `swipe`.
 * Named by `Drawer.Title` and described by `Drawer.Description` when they
 * are rendered inside it. A press on the backdrop closes it. Place it
 * inside `Drawer.Root`.
 */
export function DrawerPopup(props: DrawerPopupProps) {
  const root = useDialogRootContext();
  const side = () => props.side ?? "bottom";
  const ownProps = {
    get "data-side"() {
      return side();
    },
    ref: (element: HTMLElement) => {
      const reset = createSwipe(
        element,
        "--drawer-swipe",
        () => [toward(element, side())],
        () => props.swipeThreshold ?? 50,
        (event) => {
          root.setOpen(false, { reason: "swipe", event });
          // After the state's own write (`createControllableSignal` defers
          // it with `onFlush` too): a controlled drawer that keeps `open`
          // goes back in place, as on a release short of the threshold.
          onFlush(() => {
            if (root.open()) reset();
          });
        },
        (event) => ignored(event, element),
      );
      // Once closed, after its exit animation, so it opens again in place.
      element.addEventListener("close", reset);
    },
  } satisfies ElementProps;
  return renderDialogPopup(
    mergeElementProps(
      ownProps,
      omit(props, "side", "swipeThreshold"),
    ) as DialogPopupProps,
    createOutsidePress,
  );
}

/**
 * The direction a drawer at `side` is swiped away in. An inline side is
 * read from the Popup's computed `direction` at each press, which the
 * server cannot know.
 */
function toward(element: HTMLElement, side: DrawerSide): SwipeDirection {
  return side === "top"
    ? "up"
    : side === "bottom"
      ? "down"
      : side === "left" || side === "right"
        ? side
        : (side === "start") !== (getComputedStyle(element).direction === "rtl")
          ? "left"
          : "right";
}

/**
 * Whether a press is left to what it presses, not a swipe: a press on
 * selected text, in a text field (an `<input>` or a `<textarea>`), in
 * editable content, or in content that scrolls from its target up to the
 * Popup, the Popup included, even when that content is already at its
 * scroll edge.
 */
function ignored(event: PointerEvent, popup: HTMLElement): boolean {
  const target = event.target as Element;
  if (
    target.closest("input, textarea") ||
    (target as HTMLElement).isContentEditable
  )
    return true;
  // On the selection's highlight: its text's boxes, not every element that
  // holds part of it, such as the Popup itself.
  const selection = getSelection()!;
  for (
    let index = 0;
    !selection.isCollapsed && index < selection.rangeCount;
    index++
  ) {
    for (const box of selection.getRangeAt(index).getClientRects()) {
      if (
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      )
        return true;
    }
  }
  for (
    let node: Element | null = target;
    node && node !== popup.parentElement;
    node = node.parentElement
  ) {
    const style = getComputedStyle(node);
    if (
      (/auto|scroll/.test(style.overflowY) &&
        node.scrollHeight > node.clientHeight) ||
      (/auto|scroll/.test(style.overflowX) &&
        node.scrollWidth > node.clientWidth)
    )
      return true;
  }
  return false;
}
