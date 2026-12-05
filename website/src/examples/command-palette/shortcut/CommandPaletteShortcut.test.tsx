import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import CommandPaletteShortcut from "./CommandPaletteShortcut";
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

describe("the Command Palette page's Opened with Ctrl+K recipe", () => {
  test("opens on Control+K or Command+K, cancelling the browser's, closes on it again, and leaves other keys alone", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { container, getByRole, unmount } = render(() => (
          <CommandPaletteShortcut />
        ));
        const dialog = container.querySelector("dialog")!;
        expect(getByRole("button", { name: /Commands/ })).toHaveAttribute(
          "aria-keyshortcuts",
          "Control+K Meta+K",
        );

        expect(fireEvent.keyDown(document.body, { key: "k" })).toBe(true);
        expect(
          fireEvent.keyDown(document.body, {
            key: "k",
            shiftKey: true,
            ctrlKey: true,
          }),
        ).toBe(true);
        await settle();
        expect(dialog).not.toHaveAttribute("open");

        expect(
          fireEvent.keyDown(document.body, { key: "k", ctrlKey: true }),
        ).toBe(false);
        await settle();
        expect(dialog).toHaveAttribute("open");

        fireEvent.keyDown(document.activeElement!, { key: "k", metaKey: true });
        await settle();
        expect(dialog).not.toHaveAttribute("open");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
