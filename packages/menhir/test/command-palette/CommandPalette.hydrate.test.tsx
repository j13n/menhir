import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createRenderer, isJSDOM, renderOnServer, screen } from "#test-utils";

import { stubDialog } from "../dialog/stubDialog.ts";
import { keyboard, nextTask } from "../floating/input.ts";
import CommandPaletteFixture from "./CommandPaletteFixture.tsx";

const fixture = "/test/command-palette/CommandPaletteFixture.tsx";
const combobox = (name: string) =>
  screen.getByRole("combobox", { name, hidden: true }) as HTMLInputElement;
const option = (name: string) =>
  screen.getByRole("option", { name, hidden: true });
const activeOf = (name: string) => {
  const id = combobox(name).getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : undefined;
};

describe("<CommandPalette.Root /> hydration", () => {
  const { render } = createRenderer();
  stubDialog();
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });
  afterEach(() => vi.restoreAllMocks());

  // The server render runs the modules: one that read `document` or
  // `window` there would fail it.
  it("renders the Trigger, a closed <dialog>, the Input naming the List, and the items with ids, none active, in the server HTML", async () => {
    const container = await renderOnServer(fixture);
    const trigger = screen.getByRole("button", { name: "Commands" });
    const popup = screen.getByTestId("popup");
    const list = screen.getByTestId("list");
    const input = combobox("Search commands");

    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K");
    expect(popup.tagName).toBe("DIALOG");
    expect(popup).not.toHaveAttribute("open");
    expect(popup).toHaveAttribute("data-closed", "");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(list.id).not.toBe("");
    expect(input).toHaveAttribute("aria-controls", list.id);
    expect(list).toHaveAttribute("role", "listbox");
    expect(option("Share").id).not.toBe("");
    expect(input).not.toHaveAttribute("aria-activedescendant");
    expect(container.querySelector("[data-active]")).toBeNull();
    // Nothing hydrates it, so cleanup would not remove it.
    container.remove();
  });

  it("adopts the server's elements without warnings, and makes an inline palette's first item active", async () => {
    const container = await renderOnServer(fixture);
    const serverPopup = screen.getByTestId("popup");

    // A hydration mismatch is reported on the console, not thrown.
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    await render(() => <CommandPaletteFixture />, { hydrate: container });
    await nextTask();

    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(screen.getByTestId("popup")).toBe(serverPopup);
    expect(activeOf("Search pages")).toBe("Billing");
    // The Popup has mounted: its closed list is not live.
    expect(screen.getByTestId("status")).toBeEmptyDOMElement();
    expect(combobox("Search commands")).not.toHaveAttribute(
      "aria-activedescendant",
    );
  });

  it.skipIf(isJSDOM)(
    "opens from the Trigger after hydration, filters as one types, and runs the top command on Enter",
    async () => {
      const container = await renderOnServer(fixture);
      const { user } = await render(() => <CommandPaletteFixture />, {
        hydrate: container,
      });
      await nextTask();
      const popup = screen.getByTestId("popup") as HTMLDialogElement;

      await user.click(screen.getByRole("button", { name: "Commands" }));
      await nextTask();
      expect(popup.open).toBe(true);
      expect(document.activeElement).toBe(combobox("Search commands"));
      expect(screen.getByTestId("status")).toHaveTextContent("3 commands");

      await keyboard("sett");
      await nextTask();
      expect(activeOf("Search commands")).toBe("Open settings");
      expect(screen.getByTestId("status")).toHaveTextContent("1 commands");

      await keyboard("{Enter}");
      await nextTask();
      expect(popup.open).toBe(false);
      expect(screen.getByTestId("ran")).toHaveTextContent("Open settings");
    },
  );
});
