// The test list and the cases left out are in ../README.md.
import { createSignal, Errored } from "solid-js";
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
  button,
  dialog,
  input,
  item,
} from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { keyboard, nextTask, press } from "../../../test/floating/input.ts";
import { CommandPalette } from "../index.ts";

// jsdom has no scrolling: the keyboard's scroll into view is a no-op there.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describeConformance(
  "<CommandPalette.Popup />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Popup {...props} />
    </CommandPalette.Root>
  ),
  { tagName: "DIALOG" },
);

describe("<CommandPalette.Popup />", () => {
  const { render } = createRenderer();
  stubDialog();
  afterEach(() => vi.restoreAllMocks());

  it("renders a <dialog>, closed until opened", async () => {
    await render(() => <Commands />);

    expect(dialog().tagName).toBe("DIALOG");
    expect(dialog().open).toBe(false);
  });

  it("keeps the list live only while open: no item active and the Status empty while closed", async () => {
    const { user } = await render(() => <Commands />);
    expect(screen.getByTestId("status")).toBeEmptyDOMElement();
    expect(item("New file")).not.toHaveAttribute("data-active");
    expect(input()).not.toHaveAttribute("aria-activedescendant");

    await user.click(button("Commands"));
    expect(screen.getByTestId("status")).toHaveTextContent("4 commands");
    expect(item("New file")).toHaveAttribute("data-active", "");
  });

  it("keeps its behaviour when render returns a <dialog>", async () => {
    await render(() => (
      <CommandPalette.Root defaultOpen>
        <CommandPalette.Popup
          data-testid="popup"
          render={(props) => <dialog {...props} />}
        >
          <CommandPalette.Title>Commands</CommandPalette.Title>
        </CommandPalette.Popup>
      </CommandPalette.Root>
    ));

    expect(screen.getByTestId("popup")).toHaveAttribute("open");
    expect(screen.getByTestId("popup")).toHaveAccessibleName("Commands");
  });

  it("throws a descriptive error outside <CommandPalette.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.Popup />
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette parts must be placed within <CommandPalette\.Root>/,
      ),
    ).toBeInTheDocument();
  });

  describe.skipIf(isJSDOM)("in the browser", () => {
    it("is modal once opened, and named by its Title", async () => {
      const { user } = await render(() => <Commands />);

      await user.click(button("Commands"));
      await nextTask();

      expect(dialog().matches(":modal")).toBe(true);
      expect(dialog()).toHaveAccessibleName("Commands");
    });

    it("moves focus to the Input as it opens, not to the first focusable element", async () => {
      const { user } = await render(() => (
        <CommandPalette.Root>
          <CommandPalette.Trigger>Commands</CommandPalette.Trigger>
          <CommandPalette.Popup>
            <CommandPalette.Close>Close</CommandPalette.Close>
            <CommandPalette.Input aria-label="Search commands" />
          </CommandPalette.Popup>
        </CommandPalette.Root>
      ));
      await user.click(button("Commands"));
      await nextTask();
      expect(document.activeElement).toBe(input());
    });

    it("leaves focus to the browser for an initialFocus of null, and moves it to the Input for undefined", async () => {
      const [initialFocus, setInitialFocus] = createSignal<null | undefined>(
        null,
      );
      const { user } = await render(() => (
        <CommandPalette.Root>
          <CommandPalette.Trigger>Commands</CommandPalette.Trigger>
          <CommandPalette.Popup initialFocus={initialFocus()}>
            <CommandPalette.Close>Close</CommandPalette.Close>
            <CommandPalette.Input aria-label="Search commands" />
          </CommandPalette.Popup>
        </CommandPalette.Root>
      ));
      await user.click(button("Commands"));
      await nextTask();
      // The browser's choice: the first focusable element.
      expect(document.activeElement).toBe(button("Close"));

      await user.click(button("Close"));
      await nextTask();
      setInitialFocus(undefined);
      await user.click(button("Commands"));
      await nextTask();
      expect(document.activeElement).toBe(input());
    });

    it("moves focus to initialFocus when given", async () => {
      const { user } = await render(() => (
        <Commands popup={{ initialFocus: () => button("Done") }} />
      ));
      await user.click(button("Commands"));
      await nextTask();
      expect(document.activeElement).toBe(button("Done"));
    });

    it("closes on one Escape with text in the Input, reporting escape-key, and returns focus to the Trigger", async () => {
      const onOpenChange = vi.fn();
      const { user } = await render(() => (
        <Commands onOpenChange={onOpenChange} />
      ));
      await user.click(button("Commands"));
      await nextTask();
      await keyboard("share");

      await keyboard("{Escape}");
      await nextTask();

      expect(dialog().open).toBe(false);
      const [open, details] = onOpenChange.mock.calls.at(-1)!;
      expect(open).toBe(false);
      expect(details.reason).toBe("escape-key");
      expect(document.activeElement).toBe(button("Commands"));
    });

    it("closes on a press on the backdrop, reporting outside-press", async () => {
      const onOpenChange = vi.fn();
      const { user } = await render(() => (
        <Commands onOpenChange={onOpenChange} />
      ));
      await user.click(button("Commands"));
      await nextTask();

      await press({ x: 5, y: 5 });
      await afterFlush();
      await nextTask();

      expect(dialog().open).toBe(false);
      expect(onOpenChange.mock.calls.at(-1)![1].reason).toBe("outside-press");
    });
  });
});
