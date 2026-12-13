// The test list and the cases left out are in ./README.md. Real input in
// Chromium, since jsdom lays nothing out and captures no pointer.
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, isJSDOM, screen } from "#test-utils";

import {
  dragTo,
  fingers,
  hold,
  moved,
  pause,
  release,
  touchCancel,
  touchDrag,
} from "../../test/floating/drag.ts";
import {
  centerOf,
  keyboard,
  line,
  nextTask,
  press,
  touchScroll,
} from "../../test/floating/input.ts";
import type { Point } from "../../test/floating/input.ts";
import {
  announced,
  distance,
  handle,
  item,
  order,
} from "../../test/sortable/queries.ts";
import { Steps } from "../../test/sortable/Steps.tsx";

/** A column of items 40 px high, 10 px apart, so 50 px from each other. */
const column = {
  display: "flex",
  "flex-direction": "column",
  gap: "10px",
  margin: "0",
  padding: "0",
} as const;
const row = { ...column, "flex-direction": "row" } as const;
const tall = () => ({ height: "40px" });
const wide = () => ({ width: "40px" });

const settle = async () => {
  await nextTask();
  await afterFlush();
};

/** Drags from `from` by each of `steps` in turn, without letting go. */
async function dragBy(from: Point, ...steps: number[]) {
  await hold(from);
  await dragTo(...steps.map((step) => moved(from, 0, step)));
  await settle();
}

describe.skipIf(isJSDOM)("<Sortable.Root /> dragging", () => {
  const { render } = createRenderer();
  afterEach(() => scrollTo(0, 0));

  it("reports the new order once, when let go past another item", async () => {
    const onValueChange = vi.fn();
    await render(() => (
      <Steps style={column} itemStyle={tall} onValueChange={onValueChange} />
    ));
    const from = centerOf(handle("A"));

    await dragBy(from, 10, 60, 100);
    expect(item("A")).toHaveAttribute("data-dragging");
    expect(item("A")).toHaveAttribute("data-picked-up");
    expect(order()).toBe("ABCD");
    expect(onValueChange).not.toHaveBeenCalled();

    await release(moved(from, 0, 100));
    await settle();
    expect(order()).toBe("BCAD");
    expect(item("A")).not.toHaveAttribute("data-dragging");
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
      ["B", "C", "A", "D"],
      { reason: "drag", event: expect.any(PointerEvent) },
    );
    expect(announced()).toBe("Dropped at place 3 of 4.");
  });

  it("reaches the last and the first place, and stays within the list", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);

    let from = centerOf(handle("B"));
    await dragBy(from, 50, 400);
    expect(distance("B")).toBe("100px");
    await release(moved(from, 0, 400));
    await settle();
    expect(order()).toBe("ACDB");

    from = centerOf(handle("D"));
    await dragBy(from, -50, -300);
    expect(distance("D")).toBe("-100px");
    await release(moved(from, 0, -300));
    await settle();
    expect(order()).toBe("DACB");
  });

  it("reports nothing when let go where it started", async () => {
    const onValueChange = vi.fn();
    await render(() => (
      <Steps style={column} itemStyle={tall} onValueChange={onValueChange} />
    ));
    const from = centerOf(handle("B"));

    await dragBy(from, 60, 10);
    await release(moved(from, 0, 10));
    await settle();

    expect(order()).toBe("ABCD");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("follows the pointer along the list only, and shifts the others", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    const from = centerOf(handle("A"));

    await hold(from);
    await dragTo(moved(from, 30, 20), moved(from, 60, 37));
    await settle();
    expect(distance("A")).toBe("37px");
    expect(distance("A", "x")).toBe("");
    // 37 px down, its end is past the middle of B.
    expect(distance("B")).toBe("-50px");
    expect(distance("C")).toBe("0px");

    await dragTo(moved(from, 60, 25));
    await settle();
    expect(distance("B")).toBe("0px");
    await release(moved(from, 60, 25));
  });

  it("lands items of different sizes where they are shown", async () => {
    const heights: Record<string, number> = { A: 100, B: 20, C: 60, D: 40 };
    await render(() => (
      <Steps
        class="steps"
        style={column}
        itemStyle={(value) => ({
          height: `${heights[value]}px`,
          translate: "0 var(--sortable-y, 0)",
        })}
      />
    ));
    const top = (value: string) => item(value).getBoundingClientRect().top;
    const from = moved(centerOf(handle("A")), 0, 0);

    // A's end is past the middle of B, then of C, not yet of D.
    await dragBy(from, 30, 75);
    const shown = ["B", "C", "D"].map(top);
    await release(moved(from, 0, 75));
    await settle();
    expect(order()).toBe("BCAD");
    expect(["B", "C", "D"].map(top)).toEqual(shown);
  });

  it("takes a press that moves 5 px or less for a press, not a drag", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    const from = centerOf(handle("A"));

    await dragBy(from, 5);
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    await release(moved(from, 0, 5));
    await settle();
    expect(item("A")).toHaveAttribute("data-picked-up");
    expect(item("A")).not.toHaveAttribute("data-dragging");
  });

  it("swallows the click that ends a drag, and no press after it", async () => {
    const onClick = vi.fn();
    await render(() => (
      <div onClick={onClick}>
        <Steps style={column} itemStyle={tall} />
      </div>
    ));
    const from = centerOf(handle("A"));

    // Back over its own Handle, which the browser clicks.
    await dragBy(from, 60, 2);
    await release(moved(from, 0, 2));
    await settle();
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(onClick).not.toHaveBeenCalled();

    await press(from);
    await settle();
    expect(item("A")).toHaveAttribute("data-picked-up");
  });

  it("lets a key press the Handle after a drag", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    const from = centerOf(handle("A"));

    await dragBy(from, 60);
    await release(moved(from, 0, 60));
    await settle();
    handle("C").focus();
    await keyboard("{Enter}");
    await settle();
    expect(item("C")).toHaveAttribute("data-picked-up");
  });

  it("ignores the secondary button", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    const from = centerOf(handle("A"));

    await press(from, moved(from, 0, 60), "right");
    await settle();

    expect(order()).toBe("ABCD");
    expect(announced()).toBe("");
  });

  it("ignores a second finger on the Handle", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    const from = centerOf(handle("A"));
    const second = moved(from, 2);

    await fingers("touchStart", from);
    await fingers("touchStart", from, second);
    await fingers("touchMove", from, moved(second, 0, 60));
    await settle();
    expect(item("A")).not.toHaveAttribute("data-picked-up");

    // The first finger still drags.
    await fingers("touchMove", moved(from, 0, 60), moved(second, 0, 60));
    await settle();
    expect(item("A")).toHaveAttribute("data-dragging");
    expect(distance("A")).toBe("60px");
    await fingers("touchEnd");
    await settle();
    expect(order()).toBe("BACD");
  });

  it("scrolls the page with a touch that starts off the Handle", async () => {
    await render(() => (
      <Steps
        style={{ ...column, "padding-bottom": "2000px" }}
        itemStyle={tall}
        content={(value) => <span>{`Step ${value}`}</span>}
      />
    ));

    await touchScroll(centerOf(screen.getByText("Step D")));
    expect(scrollY).toBeGreaterThan(0);
    expect(announced()).toBe("");
    expect(order()).toBe("ABCD");
  });

  it("ignores a drag that starts off the Handle", async () => {
    await render(() => (
      <Steps
        style={column}
        itemStyle={tall}
        content={(value) => <input aria-label={value} />}
      />
    ));
    const from = centerOf(screen.getByLabelText("A"));

    await dragBy(from, 60, 100);
    expect(item("A")).not.toHaveAttribute("data-dragging");
    await release(moved(from, 0, 100));
    await settle();
    expect(order()).toBe("ABCD");
  });

  it("drags by touch on the Handle, and puts the item back when the touch is cancelled", async () => {
    const onValueChange = vi.fn();
    await render(() => (
      <Steps style={column} itemStyle={tall} onValueChange={onValueChange} />
    ));
    expect(handle("A")).toHaveStyle({ touchAction: "none" });

    let from = centerOf(handle("A"));
    await touchCancel(from, ...line(from, moved(from, 0, 100)));
    await settle();
    expect(order()).toBe("ABCD");
    expect(announced()).toBe("Put back at place 1 of 4.");

    from = centerOf(handle("A"));
    await touchDrag(from, ...line(from, moved(from, 0, 100)));
    await settle();
    expect(order()).toBe("BCAD");
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it("puts the item back with Escape; a dialog around the list stays open, and the release picks nothing up", async () => {
    let dialog!: HTMLDialogElement;
    await render(() => (
      <dialog ref={dialog}>
        <Steps style={column} itemStyle={tall} />
      </dialog>
    ));
    dialog.showModal();
    const from = centerOf(handle("A"));

    await dragBy(from, 60, 100);
    await keyboard("{Escape}");
    await settle();
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(dialog.open).toBe(true);

    await dragTo(moved(from, 0, 120), moved(from, 0, 1));
    await release(moved(from, 0, 1));
    await settle();
    expect(order()).toBe("ABCD");
    expect(item("A")).not.toHaveAttribute("data-picked-up");

    await keyboard("{Escape}");
    await settle();
    expect(dialog.open).toBe(false);
  });

  it("ignores Enter during a drag, whose release drops the item", async () => {
    const onValueChange = vi.fn();
    await render(() => (
      <Steps style={column} itemStyle={tall} onValueChange={onValueChange} />
    ));
    const from = centerOf(handle("A"));
    await press(from);
    await settle();
    await press(from);
    await settle();
    expect(handle("A")).toHaveFocus();

    await dragBy(from, 60);
    await keyboard("{Enter}");
    await settle();
    expect(item("A")).toHaveAttribute("data-dragging");
    expect(onValueChange).not.toHaveBeenCalled();

    await release(moved(from, 0, 60));
    await settle();
    expect(order()).toBe("BACD");
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
      ["B", "A", "C", "D"],
      { reason: "drag", event: expect.any(PointerEvent) },
    );
  });

  it.each([
    ["it is disabled", ["A", "B", "C"], ["A"]],
    ["it is removed", ["B", "C"], []],
    ["another item is removed", ["A", "C"], []],
    ["an item is added", ["A", "B", "C", "D"], []],
    ["the order changes", ["C", "B", "A"], []],
  ])("puts the item back when %s", async (_, next, disabledNext) => {
    const [value, setValue] = createSignal(["A", "B", "C"]);
    const [disabled, setDisabled] = createSignal<string[]>([]);
    const onValueChange = vi.fn();
    await render(() => (
      <Steps
        style={column}
        itemStyle={tall}
        value={value()}
        disabledItems={disabled()}
        onValueChange={onValueChange}
      />
    ));
    const from = centerOf(handle("A"));

    await dragBy(from, 60);
    setValue(next);
    setDisabled(disabledNext);
    await settle();
    expect(screen.getByRole("list")).not.toHaveAttribute("data-sorting");
    expect(announced()).toBe("Put back at place 1 of 3.");

    // The rest of the drag does nothing.
    await dragTo(moved(from, 0, 100));
    await release(moved(from, 0, 100));
    await settle();
    expect(order()).toBe(next.join(""));
    expect(screen.getByRole("list")).not.toHaveAttribute("data-sorting");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("starts no drag on a disabled item while another is picked up", async () => {
    await render(() => (
      <Steps style={column} itemStyle={tall} disabledItems={["B"]} />
    ));
    await press(centerOf(handle("A")));
    await settle();

    const from = centerOf(handle("B"));
    await dragBy(from, 60);
    expect(item("B")).not.toHaveAttribute("data-picked-up");
    expect(item("A")).toHaveAttribute("data-picked-up");
    await release(moved(from, 0, 60));
  });

  it("drags from the Handle while the text in the list is selected, and not from that text", async () => {
    await render(() => (
      <Steps
        style={column}
        itemStyle={tall}
        content={(value) => <span>{`Step ${value}`}</span>}
      />
    ));
    getSelection()!.selectAllChildren(screen.getByRole("list"));

    const from = centerOf(handle("A"));
    await dragBy(from, 60);
    expect(item("A")).toHaveAttribute("data-dragging");
    await release(moved(from, 0, 60));
    await settle();
    expect(order()).toBe("BACD");

    getSelection()!.selectAllChildren(item("C"));
    const text = centerOf(screen.getByText("Step C"));
    await dragBy(text, 60);
    expect(item("C")).not.toHaveAttribute("data-picked-up");
    await release(moved(text, 0, 60));
    await settle();
    expect(order()).toBe("BACD");
    getSelection()!.removeAllRanges();
  });

  it("puts back an item picked up by a press when a drag starts", async () => {
    await render(() => <Steps style={column} itemStyle={tall} />);
    await press(centerOf(handle("D")));
    await settle();
    await keyboard("{ArrowUp}");
    await settle();
    expect(distance("C")).toBe("50px");

    const from = centerOf(handle("A"));
    await dragBy(from, 60);
    expect(item("D")).not.toHaveAttribute("data-picked-up");
    expect(item("A")).toHaveAttribute("data-dragging");
    expect(distance("C")).toBe("0px");
    await release(moved(from, 0, 60));
    await settle();
    expect(order()).toBe("BACD");
  });

  it("removes every listener when the list goes while an item is dragged", async () => {
    const [shown, setShown] = createSignal(true);
    const onValueChange = vi.fn();
    await render(() => (
      <>
        {shown() && (
          <Steps
            style={column}
            itemStyle={tall}
            onValueChange={onValueChange}
          />
        )}
      </>
    ));
    const from = centerOf(handle("A"));

    await dragBy(from, 60);
    setShown(false);
    await settle();
    const frames = vi.spyOn(window, "requestAnimationFrame");
    await dragTo(moved(from, 0, 100));
    await release(moved(from, 0, 100));
    await pause(50);
    expect(frames).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
    frames.mockRestore();
  });

  describe("scrolling", () => {
    const letters = [..."ABCDEFGHIJKLMNOPQRST"];

    it("scrolls the list near its edge, in the drag's direction, and lands the item where it is shown", async () => {
      await render(() => (
        <Steps
          initial={letters}
          style={{ ...column, height: "200px", "overflow-y": "auto" }}
          itemStyle={() => ({ height: "40px", "flex-shrink": "0" })}
        />
      ));
      const list = screen.getByRole("list");
      const { bottom } = list.getBoundingClientRect();

      // Near the top edge, but dragged down: the list does not scroll up.
      list.scrollTop = 100;
      let from = centerOf(handle("C"));
      await dragBy(from, 8);
      await pause(100);
      expect(list.scrollTop).toBe(100);
      await release(moved(from, 0, 8));
      await settle();

      list.scrollTop = 0;
      from = centerOf(handle("A"));
      await hold(from);
      await dragTo(moved(from, 0, 50), { x: from.x, y: bottom - 5 });
      await vi.waitFor(
        () => expect(list.scrollTop).toBe(list.scrollHeight - 200),
        { timeout: 10_000 },
      );
      await settle();
      expect(distance("A")).toBe("950px");
      await release({ x: from.x, y: bottom - 5 });
      await settle();
      expect(order()).toBe("BCDEFGHIJKLMNOPQRSTA");
    }, 15_000);

    it("scrolls the page, which does not jump when the item is dropped", async () => {
      await render(() => (
        <Steps
          initial={[...letters, "U", "V", "W", "X", "Y", "Z"]}
          style={column}
          itemStyle={() => ({
            height: "40px",
            translate: "0 var(--sortable-y, 0)",
          })}
        />
      ));
      const from = centerOf(handle("A"));
      const edge = { x: from.x, y: innerHeight - 5 };

      await hold(from);
      await dragTo(moved(from, 0, 50), edge);
      await vi.waitFor(() => expect(scrollY).toBeGreaterThan(100));
      await release(edge);
      const scrolled = scrollY;
      await settle();

      // Under the pointer, and the page where it was.
      const { top, bottom } = item("A").getBoundingClientRect();
      expect(top).toBeLessThan(edge.y + 25);
      expect(bottom).toBeGreaterThan(edge.y - 25);
      expect(scrollY).toBe(scrolled);
      expect(handle("A")).toHaveFocus();
    });
  });

  describe("in a row", () => {
    it("follows the pointer sideways", async () => {
      await render(() => (
        <Steps orientation="horizontal" style={row} itemStyle={wide} />
      ));
      const from = centerOf(handle("A"));

      await hold(from);
      await dragTo(moved(from, 20, 30), moved(from, 37, 60));
      await settle();
      expect(distance("A", "x")).toBe("37px");
      expect(distance("B", "x")).toBe("-50px");
      await release(moved(from, 37, 60));
      await settle();
      expect(order()).toBe("BACD");
    });

    it("runs from the right when right to left", async () => {
      await render(() => (
        <div dir="rtl">
          <Steps orientation="horizontal" style={row} itemStyle={wide} />
        </div>
      ));
      const from = centerOf(handle("A"));

      await hold(from);
      await dragTo(moved(from, -20), moved(from, -87));
      await settle();
      expect(distance("A", "x")).toBe("-87px");
      expect(distance("B", "x")).toBe("50px");
      await release(moved(from, -87));
      await settle();
      expect(order()).toBe("BCAD");
    });
  });
});
