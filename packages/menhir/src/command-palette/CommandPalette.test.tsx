// The test list and the cases left out are in ./README.md.
import type { JSX } from "@solidjs/web";
import { Errored } from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, isJSDOM, screen } from "#test-utils";

import { Commands } from "../../test/command-palette/Commands.tsx";
import {
  active,
  button,
  dialog,
  item,
} from "../../test/command-palette/queries.ts";
import { stubDialog } from "../../test/dialog/stubDialog.ts";
import { nextTask } from "../../test/floating/input.ts";
import { CommandPalette } from "./index.ts";

describe("<CommandPalette />", () => {
  const { render } = createRenderer();
  stubDialog();
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });
  afterEach(() => vi.restoreAllMocks());

  it("opens from its Trigger and closes from Close, reporting each reason, every Dialog part with data-open or data-closed", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Commands onOpenChange={onOpenChange} />
    ));
    expect(button("Commands")).toHaveAttribute("data-closed", "");

    await user.click(button("Commands"));
    await afterFlush();
    expect(dialog().open).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true, {
      reason: "trigger-press",
      event: expect.any(MouseEvent),
    });
    for (const part of [
      button("Commands"),
      dialog(),
      screen.getByRole("heading", { hidden: true }),
      button("Done"),
    ]) {
      expect(part).toHaveAttribute("data-open", "");
    }

    await user.click(button("Done"));
    await vi.waitFor(() => expect(dialog().open).toBe(false));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "close-press",
      event: expect.any(MouseEvent),
    });
  });

  it("works inline, without a Popup: the first item is active, the Status shows its text, and a click runs an item", async () => {
    const onRun = vi.fn();
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Commands inline onRun={onRun} onOpenChange={onOpenChange} />
    ));

    expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
    expect(active()).toBe("New file");
    expect(item("New file")).toHaveAttribute("data-active", "");
    expect(screen.getByTestId("status")).toHaveTextContent("4 commands");

    await user.click(item("Share"));
    expect(onRun).toHaveBeenCalledWith("share");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it.skipIf(isJSDOM)(
    "makes an inline palette's first item active without scrolling the page to it",
    async () => {
      await render(() => (
        <>
          <div style={{ height: "3000px" }} />
          <Commands inline />
        </>
      ));
      await nextTask();
      await new Promise(requestAnimationFrame);

      expect(active()).toBe("New file");
      expect(window.scrollY).toBe(0);
    },
  );

  it.each<[string, () => JSX.Element, RegExp]>([
    [
      "Input",
      () => <CommandPalette.Input />,
      /CommandPalette parts must be placed within <CommandPalette\.Root>/,
    ],
    [
      "Popup",
      () => <CommandPalette.Popup />,
      /CommandPalette parts must be placed within <CommandPalette\.Root>/,
    ],
    [
      "Title",
      () => <CommandPalette.Title />,
      /must be placed within <Dialog\.Root>/,
    ],
  ])(
    "throws an error naming the Root it needs when its %s is outside CommandPalette.Root",
    async (_, part, message) => {
      await render(() => (
        <Errored fallback={(error) => <p>{String(error())}</p>}>
          {part()}
        </Errored>
      ));

      expect(screen.getByText(message)).toBeInTheDocument();
    },
  );
});
