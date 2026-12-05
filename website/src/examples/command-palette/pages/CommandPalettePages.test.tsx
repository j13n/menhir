import { fireEvent, render, within } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import CommandPalettePages from "./CommandPalettePages";
import { untimedAttribution } from "../../../untimedAttribution";

/** Lets the palette's writes land: they follow the event's flush. */
async function settle() {
  await Promise.resolve();
  flush();
  await Promise.resolve();
  flush();
}

// jsdom has no showModal(), close(), getAnimations() or scrollIntoView().
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    setTimeout(() => this.dispatchEvent(new Event("close")));
  };
  Element.prototype.getAnimations = () => [];
  Element.prototype.scrollIntoView = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const name of ["showModal", "close"] as const) {
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>)[name];
  }
  delete (Element.prototype as Partial<Element>).getAnimations;
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

describe("the Command Palette page's Pages of commands recipe", () => {
  test("opens a page without closing, goes back on Backspace in an empty input, and runs a command of a page", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, getByText, unmount } = render(() => (
          <CommandPalettePages />
        ));
        fireEvent.click(getByRole("button", { name: "Commands" }));
        await settle();
        const dialog = getByRole("dialog", { name: "Commands" });
        const input = within(dialog).getByRole("combobox");
        const options = () =>
          within(dialog)
            .getAllByRole("option")
            .map((option) => option.textContent);

        fireEvent.input(input, { target: { value: "theme" } });
        await settle();
        fireEvent.keyDown(input, { key: "Enter" });
        await settle();

        expect(dialog).toHaveAttribute("open");
        expect(dialog).toHaveAccessibleName("Theme");
        expect(input).toHaveValue("");
        expect(options()).toEqual(["Light", "Dark", "System"]);

        fireEvent.keyDown(input, { key: "Backspace" });
        await settle();
        expect(options()).toEqual([
          "New file",
          "Change theme…",
          "Change language…",
        ]);

        fireEvent.click(
          within(dialog).getByRole("option", { name: "Change theme…" }),
        );
        await settle();
        fireEvent.click(within(dialog).getByRole("option", { name: "Dark" }));
        await settle();

        expect(dialog).not.toHaveAttribute("open");
        expect(getByText("Ran:")).toHaveTextContent("Ran: Dark");

        // Back on the first page once closed, for the next opening.
        await vi.waitFor(() =>
          expect(
            within(dialog)
              .getAllByRole("option", { hidden: true })
              .map((option) => option.textContent),
          ).toEqual(["New file", "Change theme…", "Change language…"]),
        );
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
