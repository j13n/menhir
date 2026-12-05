// The test list and the cases left out are in ../README.md.
import { createSignal } from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";

import { afterFlush, createRenderer, fireEvent, screen } from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import {
  active,
  button,
  dialog,
  input,
  items,
} from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { CommandPalette } from "../index.ts";
import { untimedAttribution } from "../../../test/diagnostics.ts";

describe("<CommandPalette.Root />", () => {
  const { render } = createRenderer();
  stubDialog();
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });
  afterEach(() => vi.restoreAllMocks());

  it("renders no element of its own", async () => {
    const { container } = await render(() => (
      <CommandPalette.Root>
        <span data-testid="child" />
      </CommandPalette.Root>
    ));

    expect(container.firstElementChild).toBe(screen.getByTestId("child"));
  });

  it("is closed by default, and open at first with defaultOpen", async () => {
    await render(() => <Commands />);
    expect(dialog().open).toBe(false);
    screen.getByRole("dialog", { hidden: true }).remove();

    await render(() => <Commands defaultOpen />);
    expect(screen.getByRole("dialog").hasAttribute("open")).toBe(true);
  });

  it("only asks while controlled, and follows open changed from outside", async () => {
    const onOpenChange = vi.fn();
    const [open, setOpen] = createSignal(false);
    const { user } = await render(() => (
      <Commands open={open()} onOpenChange={onOpenChange} />
    ));

    await user.click(button("Commands"));
    await afterFlush();
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(dialog().open).toBe(false);

    setOpen(true);
    await afterFlush();
    expect(dialog().open).toBe(true);
  });

  it("starts with defaultInputValue, and reports typing as input-change", async () => {
    const onInputValueChange = vi.fn();
    const { user } = await render(() => (
      <Commands
        defaultOpen
        defaultInputValue="set"
        onInputValueChange={onInputValueChange}
      />
    ));
    expect(input().value).toBe("set");

    await user.type(input(), "t");
    expect(input().value).toBe("sett");
    expect(onInputValueChange).toHaveBeenLastCalledWith("sett", {
      reason: "input-change",
      event: expect.any(Event),
    });
  });

  it("only asks for a controlled inputValue, and keeps the controlled text", async () => {
    const onInputValueChange = vi.fn();
    const { user } = await render(() => (
      <Commands
        defaultOpen
        inputValue="sh"
        onInputValueChange={onInputValueChange}
      />
    ));

    await user.type(input(), "x");
    await afterFlush();
    expect(onInputValueChange).toHaveBeenLastCalledWith(
      "shx",
      expect.objectContaining({ reason: "input-change" }),
    );
    expect(input().value).toBe("sh");
  });

  it("empties the text once closed, reporting close with the close event, so the next opening shows every item", async () => {
    const onInputValueChange = vi.fn();
    const { user } = await render(() => (
      <Commands onInputValueChange={onInputValueChange} />
    ));
    await user.click(button("Commands"));
    await user.type(input(), "share");
    expect(items()).toEqual(["Share"]);

    await user.click(button("Done"));
    await vi.waitFor(() =>
      expect(onInputValueChange).toHaveBeenLastCalledWith("", {
        reason: "close",
        event: expect.objectContaining({ type: "close" }),
      }),
    );
    await afterFlush();
    expect(input().value).toBe("");
    expect(items()).toHaveLength(4);
  });

  it("asks a controlled text to empty once closed, and reports nothing for an empty one", async () => {
    const onInputValueChange = vi.fn();
    const [text, setText] = createSignal("sh");
    const { user } = await render(() => (
      <Commands
        defaultOpen
        inputValue={text()}
        onInputValueChange={(next, details) => {
          onInputValueChange(next, details);
          setText(next);
        }}
      />
    ));

    await user.click(button("Done"));
    await vi.waitFor(() =>
      expect(onInputValueChange).toHaveBeenCalledWith(
        "",
        expect.objectContaining({ reason: "close" }),
      ),
    );
    await afterFlush();
    expect(input().value).toBe("");

    onInputValueChange.mockClear();
    await user.click(button("Commands"));
    await user.click(button("Done"));
    await vi.waitFor(() => expect(dialog().open).toBe(false));
    await new Promise((resolve) => setTimeout(resolve));
    expect(onInputValueChange).not.toHaveBeenCalled();
  });

  it("names the first item as the palette opens and as the items change, with no value relayed through an effect", async () => {
    const [open, setOpen] = createSignal(false);
    await render(() => <Commands open={open()} onOpenChange={setOpen} />);

    // With attribution, which follows each re-run to its cause: Solid then
    // reports a value an effect relays (EFFECT_RELAY_TEAR), where the Input
    // and the first item would run twice per opening and per filtering.
    const { artifact } = await captureArtifact(
      async () => {
        for (let opening = 0; opening < 2; opening++) {
          setOpen(true);
          await afterFlush();
          expect(dialog().open).toBe(true);
          expect(active()).toBe("New file");

          input().value = "s";
          fireEvent.input(input());
          await afterFlush();
          expect(active()).toBe("Open settings");

          setOpen(false);
          // Emptied once closed, a task later.
          await vi.waitFor(() => expect(input()).toHaveValue(""));
        }
      },
      { attribution: untimedAttribution },
    );

    expectNoDiagnostics(artifact);
  });
});
