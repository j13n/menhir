// The test list and the cases left out are in ../README.md.
import { Errored } from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  fireEvent,
  screen,
} from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import {
  active,
  button,
  dialog,
  input,
  list,
} from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { CommandPalette } from "../index.ts";

describeConformance(
  "<CommandPalette.Input />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Input {...props} />
    </CommandPalette.Root>
  ),
  { tagName: "INPUT" },
);

describe("<CommandPalette.Input />", () => {
  const { render } = createRenderer();
  stubDialog();
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });
  afterEach(() => vi.restoreAllMocks());

  it("renders a text input with the combobox role, aria-autocomplete, aria-expanded, aria-controls and autocomplete off", async () => {
    await render(() => <Commands />);

    expect(input()).toHaveAttribute("type", "text");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveAttribute("aria-controls", list().id);
    expect(input()).toHaveAttribute("autocomplete", "off");
  });

  it("takes the consumer's autocomplete, and is named by its aria-label", async () => {
    await render(() => (
      <CommandPalette.Root>
        <CommandPalette.Input aria-label="Search" autocomplete="on" />
      </CommandPalette.Root>
    ));

    expect(screen.getByRole("combobox", { name: "Search" })).toHaveAttribute(
      "autocomplete",
      "on",
    );
  });

  it("keeps aria-expanded true while the palette is closed and open", async () => {
    const { user } = await render(() => <Commands />);
    expect(input()).toHaveAttribute("aria-expanded", "true");

    await user.click(button("Commands"));
    expect(dialog().open).toBe(true);
    expect(input()).toHaveAttribute("aria-expanded", "true");
  });

  it("names the first item in aria-activedescendant once the palette opens, and none while closed", async () => {
    const { user } = await render(() => <Commands />);
    expect(input()).not.toHaveAttribute("aria-activedescendant");

    await user.click(button("Commands"));
    expect(active()).toBe("New file");
  });

  it("moves the active item with Down and Up, wrapping, with focus kept in the input", async () => {
    const { user } = await render(() => <Commands defaultOpen />);
    input().focus();

    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Open settings");
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(active()).toBe("Sign out");
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("New file");
    expect(document.activeElement).toBe(input());
  });

  it("leaves Home, End, Left and Right to the text", async () => {
    await render(() => <Commands defaultOpen />);
    fireEvent.keyDown(input(), { key: "ArrowDown" });

    for (const key of ["Home", "End", "ArrowLeft", "ArrowRight"]) {
      // `fireEvent` returns false for a cancelled event.
      expect(fireEvent.keyDown(input(), { key })).toBe(true);
    }
    expect(active()).toBe("Open settings");
  });

  it("makes the first item active when typing filters the items", async () => {
    const { user } = await render(() => <Commands defaultOpen />);
    input().focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Share");

    await user.type(input(), "s");
    expect(active()).toBe("Open settings");
    await user.type(input(), "ig");
    expect(active()).toBe("Sign out");
  });

  it("keeps the active item when typing leaves the same items", async () => {
    const { user } = await render(() => <Commands defaultOpen />);
    await user.type(input(), "s");
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Share");

    // The case is ignored, so the same three items match.
    input().value = "S";
    fireEvent.input(input());
    await afterFlush();

    expect(active()).toBe("Share");
  });

  it("runs the active item on Enter, closes the palette reporting item-press, and cancels the key", async () => {
    const onRun = vi.fn();
    const onOpenChange = vi.fn();
    await render(() => (
      <Commands defaultOpen onRun={onRun} onOpenChange={onOpenChange} />
    ));
    // Not user-event, whose focus tracking flushes inside the effect that
    // closes the dialog, as Chromium moves focus out of it.
    input().value = "sha";
    fireEvent.input(input());
    await afterFlush();
    expect(active()).toBe("Share");

    // `fireEvent` returns false for a cancelled event.
    expect(fireEvent.keyDown(input(), { key: "Enter" })).toBe(false);
    await afterFlush();

    expect(onRun).toHaveBeenCalledWith("share");
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "item-press",
      event: expect.any(MouseEvent),
    });
    expect(dialog().open).toBe(false);
  });

  it("does nothing on Enter with an empty list, and does not cancel it", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Commands defaultOpen onOpenChange={onOpenChange} />
    ));
    await user.type(input(), "nothing matches");
    expect(input()).not.toHaveAttribute("aria-activedescendant");

    expect(fireEvent.keyDown(input(), { key: "Enter" })).toBe(true);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("runs nothing on a key down while an input method composes", async () => {
    const onRun = vi.fn();
    await render(() => <Commands defaultOpen onRun={onRun} />);

    fireEvent.keyDown(input(), { key: "Enter", isComposing: true });
    fireEvent.keyDown(input(), { key: "ArrowDown", isComposing: true });

    expect(onRun).not.toHaveBeenCalled();
    expect(active()).toBe("New file");
  });

  it("throws a descriptive error outside <CommandPalette.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.Input />
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette parts must be placed within <CommandPalette\.Root>/,
      ),
    ).toBeInTheDocument();
  });
});
