// The test list and the cases left out are in ./README.md.
import { describe, expect, it, vi } from "vitest";

import { createRenderer, isJSDOM, screen } from "#test-utils";

import {
  dragTo,
  penTo,
  hold,
  moved,
  pause,
  release,
  touchCancel,
  touchDrag,
} from "../../../test/floating/drag.ts";
import { centerOf } from "../../../test/floating/input.ts";
import { createSwipe } from "./swipe.ts";
import type { SwipeDirection } from "./swipe.ts";

// Real pointer input and pointer capture: jsdom has neither.
describe.skipIf(isJSDOM)("createSwipe", () => {
  const { render } = createRenderer();

  async function setup(
    directions: SwipeDirection[] = ["down"],
    threshold = 50,
  ) {
    const onSwipe = vi.fn();
    let reset!: () => void;
    await render(() => (
      <div
        data-testid="panel"
        style={{
          position: "fixed",
          inset: "100px auto auto 100px",
          width: "300px",
          height: "200px",
        }}
        ref={(element) => {
          reset = createSwipe(
            element,
            "--test-swipe",
            () => directions,
            () => threshold,
            onSwipe,
          );
        }}
      >
        <button type="button">Inside</button>
      </div>
    ));
    const panel = screen.getByTestId("panel");
    return { panel, onSwipe, reset, start: centerOf(panel) };
  }

  const swipeX = (element: HTMLElement) =>
    element.style.getPropertyValue("--test-swipe-x");
  const swipeY = (element: HTMLElement) =>
    element.style.getPropertyValue("--test-swipe-y");

  it("calls back on a drag past the threshold, with data-swipe=end and the distance kept", async () => {
    const { panel, onSwipe, start } = await setup();
    await hold(start);
    await dragTo(moved(start, 0, 30), moved(start, 0, 70));
    await pause();
    await release(moved(start, 0, 70));

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: "pointerup" }),
    );
    expect(panel).toHaveAttribute("data-swipe", "end");
    expect(panel).toHaveAttribute("data-swipe-direction", "down");
    expect(swipeX(panel)).toBe("0px");
    expect(swipeY(panel)).toBe("70px");
  });

  it("has data-swipe=move and the distance while dragging, and nothing before", async () => {
    const { panel, start } = await setup();
    await hold(start);
    expect(panel).not.toHaveAttribute("data-swipe");
    await dragTo(moved(start, 7, 20));

    expect(panel).toHaveAttribute("data-swipe", "move");
    // Not a direction it takes.
    expect(swipeX(panel)).toBe("0px");
    expect(swipeY(panel)).toBe("20px");
    await release(moved(start, 7, 20));
  });

  it("removes the attribute and the distance on a slow release short of the threshold", async () => {
    const { panel, onSwipe, start } = await setup();
    await hold(start);
    await dragTo(moved(start, 0, 25), moved(start, 0, 49));
    await pause();
    await release(moved(start, 0, 49));

    expect(onSwipe).not.toHaveBeenCalled();
    expect(panel).not.toHaveAttribute("data-swipe");
    expect(swipeX(panel)).toBe("");
    expect(swipeY(panel)).toBe("");
  });

  it("calls back on a flick toward the edge short of the threshold", async () => {
    const { panel, onSwipe, start } = await setup();
    await hold(start);
    await pause();
    // Released at once, short of the threshold: the last 38 px in a few
    // milliseconds, which stays a flick when the test machine is slow.
    await dragTo(moved(start, 0, 10), moved(start, 0, 48));
    await release(moved(start, 0, 48));

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: "pointerup" }),
    );
    expect(panel).toHaveAttribute("data-swipe", "end");
    expect(panel).toHaveAttribute("data-swipe-direction", "down");
  });

  it("does not call back on a flick away from the edge, which moves nothing", async () => {
    const { panel, onSwipe, start } = await setup();
    await hold(start);
    await dragTo(moved(start, 0, -40), moved(start, 0, -80));
    expect(swipeY(panel)).toBe("0px");
    await release(moved(start, 0, -80));

    expect(onSwipe).not.toHaveBeenCalled();
    expect(panel).not.toHaveAttribute("data-swipe");
  });

  it("does not call back on a flick back toward where it started", async () => {
    const { onSwipe, start } = await setup();
    await hold(start);
    await dragTo(moved(start, 0, 40));
    await pause();
    await dragTo(moved(start, 0, 30), moved(start, 0, 20));
    await release(moved(start, 0, 20));

    expect(onSwipe).not.toHaveBeenCalled();
  });

  it("takes several directions, and reports the one dragged furthest", async () => {
    const { panel, onSwipe, start } = await setup(["left", "up"]);
    await hold(start);
    await dragTo(moved(start, -20, -60));
    expect(swipeX(panel)).toBe("-20px");
    expect(swipeY(panel)).toBe("-60px");
    await pause();
    await release(moved(start, -20, -60));

    expect(onSwipe).toHaveBeenCalledTimes(1);
    expect(panel).toHaveAttribute("data-swipe-direction", "up");
  });

  it("leaves a press that shakes a little a click on the button under it", async () => {
    const { panel, onSwipe } = await setup();
    const onClick = vi.fn();
    const button = screen.getByRole("button", { name: "Inside" });
    button.addEventListener("click", onClick);
    const point = centerOf(button);
    await hold(point);
    await dragTo(moved(point, 1, 3));
    expect(panel).not.toHaveAttribute("data-swipe");
    await release(moved(point, 1, 3));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSwipe).not.toHaveBeenCalled();
  });

  it("calls back on no press that moves 5 px or less, whatever the threshold", async () => {
    const { onSwipe, start } = await setup(["down"], 0);
    await hold(start);
    await release(start);
    await hold(start);
    await dragTo(moved(start, 0, 4));
    await pause();
    await release(moved(start, 0, 4));
    expect(onSwipe).not.toHaveBeenCalled();

    await hold(start);
    await dragTo(moved(start, 0, 10));
    await pause();
    await release(moved(start, 0, 10));
    expect(onSwipe).toHaveBeenCalledTimes(1);
  });

  it("swallows the click of a press that became a swipe, and not the next", async () => {
    const { onSwipe } = await setup();
    const onClick = vi.fn();
    const button = screen.getByRole("button", { name: "Inside" });
    button.addEventListener("click", onClick);
    const point = centerOf(button);
    await hold(point);
    await dragTo(moved(point, 0, 20));
    await pause();
    await release(moved(point, 0, 20));
    expect(onClick).not.toHaveBeenCalled();
    expect(onSwipe).not.toHaveBeenCalled();

    await hold(point);
    await release(point);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("swipes by touch and by pen", async () => {
    const { panel, onSwipe, start } = await setup();
    // A touch moves nothing the browser would take over: the panel does
    // not scroll, and `touch-action` leaves the swipe's axis to it.
    panel.style.touchAction = "pan-x";
    await touchDrag(start, moved(start, 0, 30), moved(start, 0, 70));
    expect(onSwipe).toHaveBeenCalledTimes(1);

    await hold(start, "pen");
    await penTo(moved(start, 0, 30), moved(start, 0, 70));
    await release(moved(start, 0, 70), "pen");
    expect(onSwipe).toHaveBeenCalledTimes(2);
  });

  it("does not swipe with a secondary button", async () => {
    const { panel, start } = await setup();
    const { cdp } = await import("vitest/browser");
    const send = (type: string, point: { x: number; y: number }) =>
      cdp().send("Input.dispatchMouseEvent", {
        type,
        ...point,
        button: "right",
        buttons: 2,
        clickCount: 1,
      });
    await send("mousePressed", start);
    await send("mouseMoved", moved(start, 0, 70));
    expect(panel).not.toHaveAttribute("data-swipe");
    await send("mouseReleased", moved(start, 0, 70));
  });

  it("does not swipe from a target that ignore claims", async () => {
    const onSwipe = vi.fn();
    await render(() => (
      <div
        data-testid="panel"
        style={{
          position: "fixed",
          inset: "100px auto auto 100px",
          width: "300px",
          height: "200px",
        }}
        ref={(element) =>
          createSwipe(
            element,
            "--test-swipe",
            () => ["down"],
            () => 50,
            onSwipe,
            (event) => (event.target as Element).tagName === "BUTTON",
          )
        }
      >
        <button type="button">Ignored</button>
        <p>Not ignored</p>
      </div>
    ));
    const panel = screen.getByTestId("panel");
    const ignored = centerOf(screen.getByRole("button"));
    await hold(ignored);
    await dragTo(moved(ignored, 0, 70));
    expect(panel).not.toHaveAttribute("data-swipe");
    await release(moved(ignored, 0, 70));
    expect(onSwipe).not.toHaveBeenCalled();

    const text = centerOf(screen.getByText("Not ignored"));
    await hold(text);
    await dragTo(moved(text, 0, 70));
    await release(moved(text, 0, 70));
    expect(onSwipe).toHaveBeenCalledTimes(1);
  });

  it("swallows no click after a swipe the browser cancelled", async () => {
    const onClick = vi.fn();
    await render(() => (
      <div
        data-testid="panel"
        style={{
          position: "fixed",
          inset: "100px auto auto 100px",
          width: "300px",
          height: "200px",
          "touch-action": "pan-x",
        }}
        ref={(element) =>
          createSwipe(
            element,
            "--test-swipe",
            () => ["down"],
            () => 50,
            () => {},
            (event) => (event.target as Element).tagName === "BUTTON",
          )
        }
      >
        <button type="button" onClick={onClick}>
          Ignored
        </button>
        <p>Not ignored</p>
      </div>
    ));
    const panel = screen.getByTestId("panel");
    const text = centerOf(screen.getByText("Not ignored"));
    await touchCancel(text, moved(text, 0, 10), moved(text, 0, 20));
    expect(panel).not.toHaveAttribute("data-swipe");

    const button = centerOf(screen.getByRole("button"));
    await hold(button);
    await release(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("reads the directions and the threshold at each press; none means no swipe", async () => {
    const onSwipe = vi.fn();
    let directions: SwipeDirection[] = [];
    let threshold = 50;
    await render(() => (
      <div
        data-testid="panel"
        style={{
          position: "fixed",
          inset: "100px auto auto 100px",
          width: "300px",
          height: "200px",
        }}
        ref={(element) =>
          createSwipe(
            element,
            "--test-swipe",
            () => directions,
            () => threshold,
            onSwipe,
          )
        }
      />
    ));
    const panel = screen.getByTestId("panel");
    const start = centerOf(panel);
    await hold(start);
    await dragTo(moved(start, 0, 70));
    expect(panel).not.toHaveAttribute("data-swipe");
    await release(moved(start, 0, 70));

    directions = ["right"];
    threshold = 10;
    await hold(start);
    await dragTo(moved(start, 15, 0));
    await pause();
    await release(moved(start, 15, 0));
    expect(onSwipe).toHaveBeenCalledTimes(1);
    expect(panel).toHaveAttribute("data-swipe-direction", "right");
  });

  it("returns what removes the attributes and the distance a swipe kept", async () => {
    const { panel, reset, start } = await setup();
    await hold(start);
    await dragTo(moved(start, 0, 70));
    await pause();
    await release(moved(start, 0, 70));
    expect(panel).toHaveAttribute("data-swipe", "end");

    reset();
    expect(panel).not.toHaveAttribute("data-swipe");
    expect(panel).not.toHaveAttribute("data-swipe-direction");
    expect(swipeY(panel)).toBe("");
  });
});
