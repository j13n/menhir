// The test list and the cases left out are in ./README.md.
import { describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, isJSDOM, screen } from "#test-utils";

import {
  announced,
  distance,
  handle,
  item,
  order,
} from "../../test/sortable/queries.ts";
import { Steps } from "../../test/sortable/Steps.tsx";
import "../../test/sortable/stubs.ts";

describe("<Sortable.Root /> keyboard", () => {
  const { render } = createRenderer();

  it.each(["{Enter}", " "])(
    "picks an item up, moves it and drops it with %j and arrow keys, as one change",
    async (key) => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <Steps onValueChange={onValueChange} />
      ));

      handle("A").focus();
      await user.keyboard(`${key}{ArrowDown}{ArrowDown}`);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(order()).toBe("ABCD");

      await user.keyboard(key);
      await afterFlush();
      expect(order()).toBe("BCAD");
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
        ["B", "C", "A", "D"],
        { reason: "item-press", event: expect.any(MouseEvent) },
      );
    },
  );

  it("moves it to either end with Home and End, and no further", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps onValueChange={onValueChange} />
    ));

    handle("B").focus();
    await user.keyboard("{Enter}{End}{ArrowDown}{Enter}");
    await afterFlush();
    expect(order()).toBe("ACDB");

    await user.keyboard("{Enter}{Home}{ArrowUp}{Enter}");
    await afterFlush();
    expect(order()).toBe("BACD");
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("puts it back with Escape, which the page does not get", async () => {
    const onValueChange = vi.fn();
    const onKeyDown = vi.fn();
    const { user } = await render(() => (
      <div onKeyDown={onKeyDown}>
        <Steps onValueChange={onValueChange} />
      </div>
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    onKeyDown.mockClear();
    await user.keyboard("{Escape}");
    await afterFlush();
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(onKeyDown).not.toHaveBeenCalled();

    // Nothing is picked up any more, so the page gets its keys again.
    await user.keyboard("{Escape}{ArrowDown}");
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(order()).toBe("ABCD");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("reports nothing when it is dropped where it was", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps onValueChange={onValueChange} />
    ));

    handle("B").focus();
    await user.keyboard("{Enter}{ArrowDown}{ArrowUp}{Enter}");
    await afterFlush();

    expect(item("B")).not.toHaveAttribute("data-picked-up");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("leaves the other arrow keys, and those with a modifier, alone", async () => {
    const onKeyDown = vi.fn();
    const { user } = await render(() => (
      <div onKeyDown={onKeyDown}>
        <Steps />
      </div>
    ));

    handle("A").focus();
    await user.keyboard("{Enter}");
    onKeyDown.mockClear();
    await user.keyboard(
      "{ArrowRight}{ArrowLeft}{Alt>}{ArrowDown}{/Alt}{Control>}{End}{/Control}",
    );
    const events = onKeyDown.mock.calls.map(([event]) => event);
    expect(events).toHaveLength(6);
    expect(events.every((event) => !event.defaultPrevented)).toBe(true);
    expect(announced()).toBe("Picked up from place 1 of 4.");
  });

  it("keeps focus on the Handle through each move and after the drop", async () => {
    const { user } = await render(() => <Steps />);

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    expect(handle("A")).toHaveFocus();
    await user.keyboard("{End}{Enter}");
    await afterFlush();
    expect(order()).toBe("BCDA");
    expect(handle("A")).toHaveFocus();

    await user.keyboard("{Enter}{Home}{Enter}");
    await afterFlush();
    expect(order()).toBe("ABCD");
    expect(handle("A")).toHaveFocus();
  });

  it("puts it back when focus leaves the list, not when it moves within", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <>
        <Steps onValueChange={onValueChange} />
        <button>After</button>
      </>
    ));

    handle("C").focus();
    await user.keyboard("{Enter}{ArrowUp}");
    await user.tab();
    await afterFlush();
    expect(handle("D")).toHaveFocus();
    expect(item("C")).toHaveAttribute("data-picked-up");

    await user.tab();
    await afterFlush();
    expect(screen.getByText("After")).toHaveFocus();
    expect(item("C")).not.toHaveAttribute("data-picked-up");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("moves with Left and Right in a horizontal list", async () => {
    const { user } = await render(() => <Steps orientation="horizontal" />);

    handle("B").focus();
    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}{Enter}");
    await afterFlush();
    expect(order()).toBe("ACBD");
    await user.keyboard("{Enter}{ArrowLeft}{ArrowLeft}{Enter}");
    await afterFlush();
    expect(order()).toBe("BACD");
  });

  // jsdom computes no `direction` from `dir`.
  it.skipIf(isJSDOM)("mirrors Left and Right when right to left", async () => {
    const { user } = await render(() => (
      <div dir="rtl">
        <Steps
          orientation="horizontal"
          style={{ display: "flex", gap: "10px" }}
          itemStyle={() => ({ width: "40px" })}
        />
      </div>
    ));

    handle("B").focus();
    await user.keyboard("{Enter}{ArrowLeft}");
    await afterFlush();
    expect(distance("B", "x")).toBe("-50px");
    expect(distance("C", "x")).toBe("50px");
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(order()).toBe("ACBD");
  });

  it("announces picking up, moving, dropping and putting back, with the place", async () => {
    const { user } = await render(() => <Steps />);
    const region = document.querySelector("[aria-live]")!;
    expect(region).toHaveAttribute("aria-live", "assertive");
    expect(region).toBeEmptyDOMElement();

    handle("B").focus();
    await user.keyboard("{Enter}");
    expect(announced()).toBe("Picked up from place 2 of 4.");
    await user.keyboard("{ArrowDown}");
    expect(announced()).toBe("Moved to place 3 of 4.");
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(announced()).toBe("Dropped at place 3 of 4.");
    await user.keyboard("{Enter}{ArrowUp}{Escape}");
    await afterFlush();
    expect(announced()).toBe("Put back at place 3 of 4.");
  });

  it("announces what `announce` returns", async () => {
    const { user } = await render(() => (
      <Steps
        announce={({ type, value, place, count }) =>
          `${type} ${value} ${place}/${count}`
        }
      />
    ));

    handle("A").focus();
    await user.keyboard("{Enter}");
    expect(announced()).toBe("pick-up A 1/4");
    await user.keyboard("{ArrowDown}");
    expect(announced()).toBe("move A 2/4");
  });

  it("announces a message equal to the last again", async () => {
    const { user } = await render(() => (
      <Steps announce={({ value, place }) => `${value}, place ${place}.`} />
    ));
    const region = document.querySelector("[aria-live]")!;

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    expect(announced()).toBe("A, place 2.");
    const moved = region.firstElementChild;
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(announced()).toBe("A, place 2.");
    expect(region.children).toHaveLength(1);
    expect(region.firstElementChild).not.toBe(moved);
  });

  it("announces nothing when `announce` returns nothing", async () => {
    const { user } = await render(() => <Steps announce={() => undefined} />);

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    expect(announced()).toBe("");
  });

  it.skipIf(isJSDOM)(
    "shifts the items in between by the item's size and the gap",
    async () => {
      const { user } = await render(() => (
        <Steps
          style={{ display: "flex", "flex-direction": "column", gap: "10px" }}
          itemStyle={(value) => ({ height: value === "A" ? "60px" : "30px" })}
        />
      ));

      handle("A").focus();
      await user.keyboard("{Enter}{ArrowDown}{ArrowDown}");
      await afterFlush();
      expect(["A", "B", "C", "D"].map((value) => distance(value))).toEqual([
        "80px",
        "-70px",
        "-70px",
        "0px",
      ]);

      await user.keyboard("{Enter}");
      await afterFlush();
      expect(["A", "B", "C", "D"].map((value) => distance(value))).toEqual([
        "",
        "",
        "",
        "",
      ]);
    },
  );

  it.skipIf(isJSDOM)("scrolls the place it moves to into view", async () => {
    const { user } = await render(() => (
      <Steps
        style={{ height: "100px", "overflow-y": "auto", padding: "0" }}
        itemStyle={() => ({
          height: "80px",
          translate: "0 var(--sortable-y, 0)",
        })}
      />
    ));
    const list = screen.getByRole("list");

    handle("A").focus();
    await user.keyboard("{Enter}{End}");
    expect(list.scrollTop).toBe(220);
    // Back to its own place, where another item is shown until then.
    await user.keyboard("{Home}");
    await afterFlush();
    expect(list.scrollTop).toBe(0);
    expect(item("A").getBoundingClientRect().top).toBe(
      list.getBoundingClientRect().top,
    );
  });
});
