// A real drag in steps, by mouse, pen or touch, for the swipe cases:
// Chromium only, as ./input.ts.
import type { Point } from "./input.ts";

/** What drags: the mouse, by default, or a pen, through the same events. */
export type Pointer = "mouse" | "pen";

async function mouse(
  type: "mouseMoved" | "mousePressed" | "mouseReleased",
  point: Point,
  held = true,
  pointerType: Pointer = "mouse",
) {
  const { cdp } = await import("vitest/browser");
  await cdp().send("Input.dispatchMouseEvent", {
    type,
    ...point,
    button: held ? "left" : "none",
    buttons: held && type !== "mouseReleased" ? 1 : 0,
    clickCount: type === "mouseMoved" ? 0 : 1,
    pointerType,
  });
}

/** Presses the left button at `point`, and holds it. */
export async function hold(point: Point, pointer?: Pointer) {
  await mouse("mouseMoved", point, false, pointer);
  await mouse("mousePressed", point, true, pointer);
}

/** Moves the held mouse through `points`, one move event each. */
export async function dragTo(...points: Point[]) {
  for (const point of points) await mouse("mouseMoved", point);
}

/** Moves the held pen through `points`, one move event each. */
export async function penTo(...points: Point[]) {
  for (const point of points) await mouse("mouseMoved", point, true, "pen");
}

/** Releases the button at `point`. */
export async function release(point: Point, pointer?: Pointer) {
  await mouse("mouseReleased", point, true, pointer);
}

async function touch(end: "touchEnd" | "touchCancel", points: Point[]) {
  const { cdp } = await import("vitest/browser");
  const [first, ...rest] = points;
  await cdp().send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [first],
  });
  for (const point of rest) {
    await cdp().send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [point],
    });
  }
  await cdp().send("Input.dispatchTouchEvent", { type: end, touchPoints: [] });
}

/**
 * One event of several fingers, by where each one on the screen is: for
 * what a second finger does while the first is down.
 */
export async function fingers(
  type: "touchStart" | "touchMove" | "touchEnd",
  ...points: Point[]
) {
  const { cdp } = await import("vitest/browser");
  await cdp().send("Input.dispatchTouchEvent", {
    type,
    touchPoints: points.map((point, id) => ({ ...point, id })),
  });
}

/**
 * A touch that starts at the first point, moves through the others, one
 * move event each, and ends.
 */
export const touchDrag = (...points: Point[]) => touch("touchEnd", points);

/**
 * A touch that starts at the first point, moves through the others, and is
 * cancelled, as when the system takes it over: a `pointercancel`, and no
 * click.
 */
export const touchCancel = (...points: Point[]) => touch("touchCancel", points);

/**
 * Holds the pointer still for `ms` milliseconds, so that the release that
 * follows is slow, not a flick.
 */
export const pause = (ms = 150) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** `point` moved by `x` and `y` pixels. */
export const moved = (point: Point, x: number, y = 0): Point => ({
  x: point.x + x,
  y: point.y + y,
});
