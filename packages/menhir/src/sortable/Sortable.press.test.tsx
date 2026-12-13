// The test list and the cases left out are in ./README.md. Reordering by
// single presses, with no drag and no keys (WCAG 2.5.7).
import { describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, screen } from "#test-utils";

import { announced, handle, item, order } from "../../test/sortable/queries.ts";
import { Steps } from "../../test/sortable/Steps.tsx";
import "../../test/sortable/stubs.ts";

describe("<Sortable.Root /> presses", () => {
  const { render } = createRenderer();

  it("picks an item up by its Handle and drops it at the item pressed next", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps onValueChange={onValueChange} />
    ));

    await user.click(handle("A"));
    expect(item("A")).toHaveAttribute("data-picked-up");
    await user.click(item("C"));
    await afterFlush();

    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(order()).toBe("BCAD");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
      ["B", "C", "A", "D"],
      { reason: "item-press", event: expect.any(MouseEvent) },
    );
    expect(announced()).toBe("Dropped at place 3 of 4.");

    await user.click(handle("D"));
    await user.click(item("B"));
    await afterFlush();
    expect(order()).toBe("DBCA");
  });

  it("drops it at the item whose Handle is pressed next", async () => {
    await render(() => <Steps />);

    // As a screen reader on a phone does: a click, with no pointer or focus.
    handle("D").click();
    await afterFlush();
    handle("B").click();
    await afterFlush();

    expect(order()).toBe("ADBC");
    expect(item("B")).not.toHaveAttribute("data-picked-up");
  });

  it("drops it where it is when its own Handle is pressed again", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps onValueChange={onValueChange} />
    ));

    await user.dblClick(handle("B"));
    await afterFlush();

    expect(item("B")).not.toHaveAttribute("data-picked-up");
    expect(announced()).toBe("Dropped at place 2 of 4.");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("takes the place the pressed item is shown at, after arrow keys", async () => {
    const { user } = await render(() => <Steps />);

    // Shown as B C A D.
    await user.click(handle("A"));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    await user.click(item("B"));
    await afterFlush();

    expect(order()).toBe("ABCD");
  });

  it("keeps the press that drops it from a button in the pressed item", async () => {
    const onClick = vi.fn();
    const { user } = await render(() => (
      <Steps
        content={(value) => (
          <button onClick={onClick}>{`Edit ${value}`}</button>
        )}
      />
    ));

    await user.click(handle("A"));
    await user.click(screen.getByText("Edit B"));
    await afterFlush();
    expect(order()).toBe("BACD");
    expect(onClick).not.toHaveBeenCalled();

    await user.click(screen.getByText("Edit B"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("drops it at a disabled item whose Handle is pressed", async () => {
    const { user } = await render(() => (
      <Steps initial={["A", "B"]} disabledItems={["B"]} />
    ));

    await user.click(handle("A"));
    await user.click(handle("B"));
    await afterFlush();
    expect(order()).toBe("BA");
    expect(handle("A")).toHaveFocus();
    expect(handle("B")).toBeDisabled();

    // A disabled Handle that had focus cannot keep it.
    await user.click(handle("A"));
    await user.tab({ shift: true });
    expect(handle("B")).toHaveFocus();
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(order()).toBe("AB");
    expect(handle("A")).toHaveFocus();
  });

  it("focuses the Handle pressed, and keeps it focused until the drop", async () => {
    const { user } = await render(() => <Steps />);

    await user.click(handle("A"));
    expect(handle("A")).toHaveFocus();
    await user.click(item("D"));
    await afterFlush();
    expect(order()).toBe("BCDA");
    expect(handle("A")).toHaveFocus();
  });

  it("puts it back on a press outside the list", async () => {
    const { user } = await render(() => (
      <>
        <Steps />
        <p>Outside</p>
      </>
    ));

    await user.click(handle("A"));
    await user.click(screen.getByText("Outside"));
    await afterFlush();

    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(order()).toBe("ABCD");
    expect(announced()).toBe("Put back at place 1 of 4.");
  });
});
