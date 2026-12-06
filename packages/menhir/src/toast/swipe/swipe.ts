import { createSwipe } from "../../floating/dismissal/swipe.ts";
import type { SwipeDirection } from "../../floating/dismissal/swipe.ts";
import { toastRoots } from "../root/ToastRootContext.ts";

export type { SwipeDirection } from "../../floating/dismissal/swipe.ts";

export interface SwipeOptions {
  /** The direction, or directions, it is swiped away in. Default `"right"`. */
  direction?: SwipeDirection | SwipeDirection[];
  /** The distance that dismisses it, in pixels. Default 50. */
  threshold?: number;
}

/**
 * Swipe to dismiss, as a ref for `Toast.Root`:
 *
 * ```tsx
 * <Toast.Root toast={toast} ref={Toast.swipe({ direction: "right" })}>
 * ```
 *
 * While a pointer drags the toast it has `data-swipe="move"` and the
 * distance along the directions it takes in `--toast-swipe-x` and
 * `--toast-swipe-y`. Released past `threshold`, or flicked, it has
 * `data-swipe="end"` and `data-swipe-direction`, keeps the distance for its
 * exit animation and closes with the reason `swipe`; released before, the
 * attributes are removed. A press that became a swipe does not click what
 * it started on. The swipe itself is `floating/dismissal/swipe.ts`, which
 * Drawer shares (#293). An app that does not import it bundles none of it.
 */
export function swipe(options: SwipeOptions = {}) {
  return (element: HTMLElement) => {
    // The Root's context is looked up by the element when a pointer needs
    // it, not read here: Solid applies the ref of a spread whose props are
    // pending once they land, with no owner and so no context (#316). The
    // Root's own ref, which runs after this one, records it.
    const root = () => toastRoots.get(element)!;
    const directions = [options.direction ?? "right"].flat();
    const takes = (direction: SwipeDirection) => directions.includes(direction);
    const horizontal = takes("left") || takes("right");
    // Leaves the browser the scrolling across the swipe, and none of a
    // touch along it, which it would take over as a scroll.
    element.style.touchAction =
      horizontal && (takes("up") || takes("down"))
        ? "none"
        : horizontal
          ? "pan-y"
          : "pan-x";
    createSwipe(
      element,
      "--toast-swipe",
      // A closed toast, leaving, is swiped no more.
      () => (root().toast.open ? directions : []),
      () => options.threshold ?? 50,
      (event) => root().close("swipe", event),
    );
  };
}
