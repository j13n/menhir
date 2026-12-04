/** A direction an element can be swiped away in, on the screen. */
export type SwipeDirection = "left" | "right" | "up" | "down";

/**
 * Swipe to close, on `element`, for Toast's `swipe` and Drawer's Popup.
 * Plain DOM, with no context and no reactivity, so it goes with its
 * element and needs no cleanup:
 *
 * ```ts
 * const reset = createSwipe(
 *   element,
 *   "--drawer-swipe",
 *   () => ["down"],
 *   () => 50,
 *   (event) => setOpen(false, { reason: "swipe", event }),
 *   (event) => (event.target as Element).closest("input") !== null,
 * );
 * ```
 *
 * `directions` and `threshold` are read at each press, so they follow the
 * props they come from; no direction means no swipe, as on a closed toast.
 * A press of the primary pointer (mouse, pen or touch; the primary button)
 * that `ignore` does not claim, given the press, starts a swipe. One that
 * moves 5 px or less is still a click on what is under it, and moves
 * nothing. Past that the element captures the pointer, and the click that
 * ends the press is swallowed. While it drags, the element has
 * `data-swipe="move"` and the distance along the directions it takes, in
 * pixels, in `<prefix>-x` and `<prefix>-y`; a drag the other way is 0.
 * Released past `threshold`, or flicked toward an edge it takes faster than
 * 0.5 px/ms, it has `data-swipe="end"` and `data-swipe-direction`, keeps
 * the distance, so an exit animation starts where the pointer let go, and
 * `onSwipe` is called with the release. Released short of that, the
 * attribute and the distance are removed, as they are when the browser
 * cancels the press. The returned `reset` removes them too, for an element
 * that is shown again after a swipe. The caller sets `touch-action`, which
 * a touch needs to reach the element as pointer moves along the swipe.
 */
export function createSwipe(
  element: HTMLElement,
  prefix: string,
  directions: () => readonly SwipeDirection[],
  threshold: () => number,
  onSwipe: (event: PointerEvent) => void,
  ignore?: (event: PointerEvent) => boolean,
): () => void {
  // The press, while it may still become a swipe.
  let start: PointerEvent | undefined;
  let takes: readonly SwipeDirection[];
  // Whether the press moved far enough not to be a click.
  let swiped: boolean | undefined;
  let x = 0;
  let y = 0;
  // The distance and time of the last move, and of the one before it, for
  // the speed of a flick: from the one before, since the release is often
  // where the last move was.
  let last: number[];
  // Set by the first move, before `swiped` can be.
  let before: number[];

  const style = element.style;
  const reset = () => {
    start = undefined;
    element.removeAttribute("data-swipe");
    element.removeAttribute("data-swipe-direction");
    style.removeProperty(prefix + "-x");
    style.removeProperty(prefix + "-y");
  };
  const has = (direction: SwipeDirection) => takes.includes(direction);

  element.addEventListener("pointerdown", (event) => {
    if (
      event.button ||
      !event.isPrimary ||
      ignore?.(event) ||
      !(takes = directions()).length
    )
      return;
    start = event;
    swiped = false;
    x = y = 0;
    last = [0, event.timeStamp];
  });
  element.addEventListener("pointermove", (event) => {
    if (!start) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    x = Math.max(
      has("left") ? -Infinity : 0,
      Math.min(dx, has("right") ? Infinity : 0),
    );
    y = Math.max(
      has("up") ? -Infinity : 0,
      Math.min(dy, has("down") ? Infinity : 0),
    );
    // A press that shakes a little is still a click on what is under it:
    // until here the element neither moves nor takes the pointer.
    if (!swiped && Math.abs(dx) + Math.abs(dy) <= 5) return;
    swiped = true;
    before = last;
    last = [Math.abs(x) + Math.abs(y), event.timeStamp];
    // Keeps the moves coming once the pointer has left the element.
    element.setPointerCapture(event.pointerId);
    element.setAttribute("data-swipe", "move");
    style.setProperty(prefix + "-x", x + "px");
    style.setProperty(prefix + "-y", y + "px");
  });
  element.addEventListener("pointerup", (event) => {
    if (!start) return;
    const far = Math.abs(x) > Math.abs(y) ? x : y;
    // A click is never a swipe, whatever the threshold.
    if (
      !swiped ||
      (Math.abs(far) < threshold() &&
        !((last[0]! - before[0]!) / (event.timeStamp - before[1]!) > 0.5))
    )
      return reset();
    start = undefined;
    element.setAttribute("data-swipe", "end");
    element.setAttribute(
      "data-swipe-direction",
      far === x ? (x < 0 ? "left" : "right") : y < 0 ? "up" : "down",
    );
    onSwipe(event);
  });
  // No click follows a cancelled press, so the next one is not swallowed.
  element.addEventListener("pointercancel", () => {
    swiped = false;
    if (start) reset();
  });
  // In the capture phase, before the click reaches the button's handler.
  element.addEventListener(
    "click",
    (event) => {
      if (!swiped) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );
  return reset;
}
