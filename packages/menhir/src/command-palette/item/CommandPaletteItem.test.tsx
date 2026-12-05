// The test list and the cases left out are in ../README.md.
import { createSignal, Errored, For } from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import {
  active,
  dialog,
  input,
  item,
} from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import {
  centerOf,
  keyboard,
  nextTask,
  press,
} from "../../../test/floating/input.ts";
import { CommandPalette } from "../index.ts";

// jsdom has no scrolling: the keyboard's scroll into view is a no-op there.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describeConformance(
  "<CommandPalette.Item />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Item {...props} />
    </CommandPalette.Root>
  ),
  { tagName: "DIV" },
);

describe("<CommandPalette.Item />", () => {
  const { render } = createRenderer();
  stubDialog();
  afterEach(() => {
    vi.restoreAllMocks();
    if (location.hash) history.replaceState(null, "", location.pathname);
  });

  it("renders an option with an id, the consumer's if given, and aria-selected only while active", async () => {
    await render(() => (
      <Commands defaultOpen>
        <CommandPalette.Item>Copy</CommandPalette.Item>
        <CommandPalette.Item id="paste">Paste</CommandPalette.Item>
      </Commands>
    ));

    expect(item("Copy").id).not.toBe("");
    expect(item("Paste").id).toBe("paste");
    expect(item("Copy")).toHaveAttribute("aria-selected", "true");
    expect(item("Paste")).not.toHaveAttribute("aria-selected");
  });

  it("gives the active item data-active, only while the list is live", async () => {
    const { user } = await render(() => <Commands />);
    expect(item("New file")).not.toHaveAttribute("data-active");

    await user.click(screen.getByRole("button", { name: "Commands" }));
    expect(item("New file")).toHaveAttribute("data-active", "");
    expect(item("Share")).not.toHaveAttribute("data-active");
  });

  it.skipIf(isJSDOM)(
    "makes an item active when the pointer moves onto it",
    async () => {
      await render(() => <Commands defaultOpen />);
      await nextTask();
      const point = centerOf(item("Share"));

      const { cdp } = await import("vitest/browser");
      await cdp().send("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        ...point,
      });

      expect(active()).toBe("Share");
      expect(item("Share")).toHaveAttribute("data-active", "");
    },
  );

  it.skipIf(isJSDOM)(
    "scrolls the active item into view in a list that scrolls",
    async () => {
      const names = Array.from({ length: 20 }, (_, i) => `Command ${i + 1}`);
      await render(() => (
        <CommandPalette.Root>
          <CommandPalette.Input aria-label="Search" />
          <CommandPalette.List
            aria-label="Commands"
            style={{ height: "60px", overflow: "auto" }}
          >
            <For each={names}>
              {(name) => (
                <CommandPalette.Item style={{ height: "20px" }}>
                  {name}
                </CommandPalette.Item>
              )}
            </For>
          </CommandPalette.List>
        </CommandPalette.Root>
      ));
      input().focus();

      await keyboard("{ArrowUp}");
      const list = screen.getByRole("listbox");
      const last = item("Command 20").getBoundingClientRect();
      expect(last.bottom).toBeLessThanOrEqual(
        list.getBoundingClientRect().bottom + 0.5,
      );
    },
  );

  it("calls onClick on a click, and closes the palette reporting item-press with the click", async () => {
    const onRun = vi.fn();
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Commands defaultOpen onRun={onRun} onOpenChange={onOpenChange} />
    ));

    await user.click(item("Sign out"));
    await afterFlush();

    expect(onRun).toHaveBeenCalledWith("sign-out");
    expect(onOpenChange).toHaveBeenCalledWith(false, {
      reason: "item-press",
      event: expect.any(MouseEvent),
    });
    expect(dialog().open).toBe(false);
  });

  it.skipIf(isJSDOM)(
    "follows an item rendered as a link on Enter",
    async () => {
      await render(() => (
        <Commands defaultOpen>
          <CommandPalette.Item
            render={(props) => <a {...props} href="#docs" />}
          >
            Docs
          </CommandPalette.Item>
        </Commands>
      ));
      await nextTask();
      input().focus();

      await keyboard("{Enter}");
      await nextTask();

      expect(location.hash).toBe("#docs");
      expect(dialog().open).toBe(false);
    },
  );

  it("passes aria-keyshortcuts through, and no key runs the item", async () => {
    const onClick = vi.fn();
    const { user } = await render(() => (
      <Commands defaultOpen>
        <CommandPalette.Item>Copy</CommandPalette.Item>
        <CommandPalette.Item aria-keyshortcuts="Control+S" onClick={onClick}>
          Save
        </CommandPalette.Item>
      </Commands>
    ));

    expect(item("Save")).toHaveAttribute("aria-keyshortcuts", "Control+S");
    input().focus();
    await user.keyboard("{Control>}s{/Control}");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disabled: has aria-disabled and data-disabled, is reached by the keys, and a click or Enter neither runs it nor closes the palette", async () => {
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Commands defaultOpen onOpenChange={onOpenChange}>
        <CommandPalette.Item>Copy</CommandPalette.Item>
        <CommandPalette.Item disabled onClick={onClick}>
          Paste
        </CommandPalette.Item>
      </Commands>
    ));
    expect(item("Paste")).toHaveAttribute("aria-disabled", "true");
    expect(item("Paste")).toHaveAttribute("data-disabled", "");

    input().focus();
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Paste");
    await user.keyboard("{Enter}");
    await user.click(item("Paste"));
    await afterFlush();

    expect(onClick).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(dialog().open).toBe(true);
  });

  it.skipIf(isJSDOM)(
    "does not follow a disabled item rendered as a link, on a click or Enter",
    async () => {
      await render(() => (
        <Commands defaultOpen>
          <CommandPalette.Item
            disabled
            render={(props) => <a {...props} href="#disabled-docs" />}
          >
            Docs
          </CommandPalette.Item>
        </Commands>
      ));
      await nextTask();
      input().focus();

      await keyboard("{Enter}");
      await press(centerOf(item("Docs")));
      await nextTask();

      expect(location.hash).not.toBe("#disabled-docs");
      expect(dialog().open).toBe(true);
    },
  );

  it("leaves the list when filtered out: the keys skip it", async () => {
    const [shown, setShown] = createSignal(["Copy", "Cut", "Paste"]);
    const { user } = await render(() => (
      <Commands defaultOpen>
        <For each={shown()}>
          {(name) => <CommandPalette.Item>{name}</CommandPalette.Item>}
        </For>
      </Commands>
    ));

    setShown(["Copy", "Paste"]);
    await afterFlush();
    input().focus();
    await user.keyboard("{ArrowDown}");

    expect(active()).toBe("Paste");
  });

  it("throws a descriptive error outside <CommandPalette.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.Item />
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette parts must be placed within <CommandPalette\.Root>/,
      ),
    ).toBeInTheDocument();
  });
});
