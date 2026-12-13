// The test list and the cases left out are in ../README.md.
import { createMemo, createSignal, createStore, For, Loading } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import {
  announced,
  handle,
  item,
  order,
} from "../../../test/sortable/queries.ts";
import { Steps } from "../../../test/sortable/Steps.tsx";
import "../../../test/sortable/stubs.ts";
import { Sortable } from "../index.ts";

describeConformance(
  "<Sortable.Root />",
  (props) => (
    <Sortable.Root
      announce={() => undefined}
      instructions=""
      value={[]}
      {...props}
    />
  ),
  { tagName: "UL" },
);

describe("<Sortable.Root />", () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());
  const list = () => screen.getByRole("list");

  it("renders a named list with its orientation, which can change", async () => {
    const [orientation, setOrientation] = createSignal<
      "horizontal" | undefined
    >();
    await render(() => <Steps orientation={orientation()} />);

    expect(screen.getByRole("list", { name: "Steps" }).tagName).toBe("UL");
    expect(list()).toHaveAttribute("data-vertical");
    expect(list()).not.toHaveAttribute("data-horizontal");

    setOrientation("horizontal");
    await afterFlush();
    expect(list()).toHaveAttribute("data-horizontal");
    expect(list()).not.toHaveAttribute("data-vertical");
  });

  it("has data-sorting while an item is picked up", async () => {
    const { user } = await render(() => <Steps />);
    expect(list()).not.toHaveAttribute("data-sorting");

    handle("A").focus();
    await user.keyboard("{Enter}");
    expect(list()).toHaveAttribute("data-sorting");
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(list()).not.toHaveAttribute("data-sorting");
  });

  it("keeps the order when the consumer does not take the new one", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps value={["A", "B", "C"]} onValueChange={onValueChange} />
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{End}{Enter}");
    await afterFlush();

    expect(onValueChange).toHaveBeenCalledOnce();
    expect(order()).toBe("ABC");
    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(item("A").style.getPropertyValue("--sortable-y")).toBe("");
  });

  it.each([
    ["the order changes", ["B", "A", "C"]],
    ["an item is added", ["A", "B", "C", "D"]],
    ["another item is removed", ["A", "C"]],
    ["the item is removed", ["B", "C"]],
  ])("puts the item back when %s", async (_, next) => {
    const [value, setValue] = createSignal(["A", "B", "C"]);
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps value={value()} onValueChange={onValueChange} />
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    setValue(next);
    await afterFlush();

    expect(list()).not.toHaveAttribute("data-sorting");
    expect(order()).toBe(next.join(""));
    expect(announced()).toBe("Put back at place 1 of 3.");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("puts the item back when the list is disabled", async () => {
    const [disabled, setDisabled] = createSignal(false);
    const { user } = await render(() => <Steps disabled={disabled()} />);

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    setDisabled(true);
    await afterFlush();

    expect(list()).not.toHaveAttribute("data-sorting");
    expect(list()).toHaveAttribute("data-disabled");
  });

  it("puts the item back when it is disabled", async () => {
    const [disabled, setDisabled] = createSignal<string[]>([]);
    const { user } = await render(() => <Steps disabledItems={disabled()} />);

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    setDisabled(["B"]);
    await afterFlush();
    expect(item("A")).toHaveAttribute("data-picked-up");

    setDisabled(["A", "B"]);
    await afterFlush();
    expect(list()).not.toHaveAttribute("data-sorting");
    expect(announced()).toBe("Put back at place 1 of 4.");
  });

  it("keeps focus on the Handle when the consumer takes the new order later", async () => {
    const [value, setValue] = createSignal(["A", "B", "C"]);
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <Steps value={value()} onValueChange={onValueChange} />
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{End}{Enter}");
    await afterFlush();
    setValue(["B", "C", "A"]);
    await afterFlush();
    expect(order()).toBe("BCA");
    expect(handle("A")).toHaveFocus();

    // And however else the order changes.
    setValue(["A", "C", "B"]);
    await afterFlush();
    expect(handle("A")).toHaveFocus();
  });

  it("keeps the item picked up when the same order comes in a new array", async () => {
    const [value, setValue] = createSignal(["A", "B", "C"]);
    const { user } = await render(() => <Steps value={value()} />);

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}");
    setValue(["A", "B", "C"]);
    await afterFlush();

    expect(item("A")).toHaveAttribute("data-picked-up");
  });

  it("takes its order from a store, and follows it", async () => {
    const [steps, setSteps] = createStore({ order: ["A", "B", "C"] });
    const { user } = await render(() => (
      <Steps
        value={steps.order}
        onValueChange={(value) =>
          setSteps((draft) => {
            draft.order = value;
          })
        }
      />
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    await afterFlush();
    expect(order()).toBe("BAC");

    await user.keyboard("{Enter}");
    setSteps((draft) => {
      draft.order.push("D");
    });
    await afterFlush();
    expect(list()).not.toHaveAttribute("data-sorting");
  });

  it("keeps the items' elements and what was typed in them, through several reorders", async () => {
    const { user } = await render(() => (
      <Steps content={(value) => <input aria-label={value} />} />
    ));
    const a = item("A");
    await user.type(screen.getByLabelText("A"), "flour");

    for (const [value, keys, after] of [
      ["A", "{End}", "BCDA"],
      ["C", "{Home}", "CBDA"],
      ["A", "{ArrowUp}{ArrowUp}", "CABD"],
      ["D", "{ArrowUp}", "CADB"],
    ] as const) {
      handle(value).focus();
      await user.keyboard(`{Enter}${keys}{Enter}`);
      await afterFlush();
      expect(order()).toBe(after);
      expect(handle(value)).toHaveFocus();
    }
    expect(item("A")).toBe(a);
    expect(screen.getByLabelText("A")).toHaveValue("flour");
  });

  it("lets go of the item before async work that onValueChange starts settles", async () => {
    const [saved, setSaved] = createSignal<string[]>([]);
    const { user } = await render(() => {
      const status = createMemo(() =>
        saved().length ? new Promise<string>(() => {}) : "none",
      );
      return (
        <Loading fallback="loading">
          <Steps
            value={["A", "B"]}
            onValueChange={(value) => setSaved(value)}
          />
          <output>{status()}</output>
        </Loading>
      );
    });

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    await afterFlush();

    expect(item("A")).not.toHaveAttribute("data-picked-up");
    expect(announced()).toBe("Dropped at place 2 of 2.");
  });

  it("submits the order through a hidden input in each item", async () => {
    let form!: HTMLFormElement;
    const { user } = await render(() => (
      <form ref={form}>
        <Steps
          content={(value) => <input type="hidden" name="step" value={value} />}
        />
      </form>
    ));

    handle("A").focus();
    await user.keyboard("{Enter}{End}{Enter}");
    await afterFlush();

    expect(new FormData(form).getAll("step")).toEqual(["B", "C", "D", "A"]);
  });

  it("leaves the page its keys once unmounted with an item picked up", async () => {
    const [shown, setShown] = createSignal(true);
    const { user } = await render(() => <>{shown() && <Steps />}</>);

    handle("A").focus();
    await user.keyboard("{Enter}");
    setShown(false);
    await afterFlush();

    const onKeyDown = vi.fn();
    document.addEventListener("keydown", onKeyDown, { once: true });
    await user.keyboard("{Escape}");
    expect(onKeyDown.mock.calls[0]![0].defaultPrevented).toBe(false);
  });

  it("warns, and picks nothing up, when a value has no Item", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { user } = await render(() => (
      <Sortable.Root
        announce={() => undefined}
        instructions=""
        value={["A", "B"]}
      >
        <Sortable.Item value="A" data-testid="A">
          <Sortable.Handle aria-label="Move A" />
        </Sortable.Item>
      </Sortable.Root>
    ));

    await user.click(handle("A"));

    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining('no Sortable.Item with the value "B"'),
    );
    expect(item("A")).not.toHaveAttribute("data-picked-up");
  });

  it("renders as an ordered list", async () => {
    await render(() => (
      <Sortable.Root
        announce={() => undefined}
        instructions=""
        value={["A"]}
        render={(p) => <ol {...p} />}
      >
        <For each={["A"]}>
          {(value) => <Sortable.Item value={value}>{value}</Sortable.Item>}
        </For>
      </Sortable.Root>
    ));

    expect(list().tagName).toBe("OL");
  });
});
