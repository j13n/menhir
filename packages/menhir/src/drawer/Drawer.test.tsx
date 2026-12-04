// The test list and the cases left out are in ./README.md.
import type { JSX } from "@solidjs/web";
import { Errored } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, screen } from "#test-utils";

import { stubDialog } from "../../test/dialog/stubDialog.ts";
import type { DialogRootProps } from "../dialog/root/DialogRoot.tsx";
import { Drawer } from "./index.ts";

function drawer() {
  return screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
}
const button = (name: string) =>
  screen.getByRole("button", { name, hidden: true });

function Filters(props: DialogRootProps) {
  return (
    <Drawer.Root
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      <Drawer.Trigger>Filters</Drawer.Trigger>
      <Drawer.Popup>
        <Drawer.Title>Filters</Drawer.Title>
        <Drawer.Description>Narrow the list down.</Drawer.Description>
        <Drawer.Close>Done</Drawer.Close>
      </Drawer.Popup>
    </Drawer.Root>
  );
}

describe("<Drawer />", () => {
  const { render } = createRenderer();
  stubDialog();
  afterEach(() => vi.restoreAllMocks());

  it("opens from its Trigger and closes from Close, reporting each reason", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <Filters onOpenChange={onOpenChange} />
    ));

    await user.click(button("Filters"));
    await afterFlush();
    expect(drawer().open).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true, {
      reason: "trigger-press",
      event: expect.any(MouseEvent),
    });

    await user.click(button("Done"));
    await vi.waitFor(() => expect(drawer().open).toBe(false));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "close-press",
      event: expect.any(MouseEvent),
    });
  });

  it("starts open with defaultOpen, every part with data-open", async () => {
    await render(() => <Filters defaultOpen />);

    expect(drawer().open).toBe(true);
    for (const part of [
      button("Filters"),
      drawer(),
      screen.getByText("Narrow the list down."),
      button("Done"),
    ]) {
      expect(part).toHaveAttribute("data-open", "");
    }
    expect(screen.getByRole("heading", { hidden: true })).toHaveAttribute(
      "data-open",
      "",
    );
  });

  it.each<[string, () => JSX.Element]>([
    ["Popup", () => <Drawer.Popup />],
    ["Title", () => <Drawer.Title />],
    ["Close", () => <Drawer.Close />],
  ])(
    "throws an error naming Dialog.Root, whose parts they are, when its %s is outside Drawer.Root",
    async (_, part) => {
      await render(() => (
        <Errored fallback={(error) => <p>{String(error())}</p>}>
          {part()}
        </Errored>
      ));

      expect(
        screen.getByText(/must be placed within <Dialog\.Root>/),
      ).toBeInTheDocument();
    },
  );
});
