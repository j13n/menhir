// The test list and the cases left out are in ../README.md.
import { Errored } from "solid-js";
import { beforeAll, describe, expect, it } from "vitest";

import {
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import { input, item, list } from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { centerOf, nextTask, press } from "../../../test/floating/input.ts";
import { CommandPalette } from "../index.ts";

// jsdom has no scrolling: the keyboard's scroll into view is a no-op there.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describeConformance(
  "<CommandPalette.List />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.List {...props} />
    </CommandPalette.Root>
  ),
  { tagName: "DIV" },
);

describe("<CommandPalette.List />", () => {
  const { render } = createRenderer();
  stubDialog();

  it("renders a listbox with the id the Input names, named by its aria-label", async () => {
    await render(() => <Commands defaultOpen />);

    expect(screen.getByRole("listbox", { name: "Commands" })).toBe(list());
    expect(list().id).not.toBe("");
    expect(input()).toHaveAttribute("aria-controls", list().id);
  });

  it.skipIf(isJSDOM)(
    "keeps focus in the Input on a press, also on a disabled item",
    async () => {
      await render(() => (
        <Commands defaultOpen>
          <CommandPalette.Item disabled>Paste</CommandPalette.Item>
        </Commands>
      ));
      await nextTask();
      expect(document.activeElement).toBe(input());

      await press(centerOf(item("Paste")));

      expect(document.activeElement).toBe(input());
    },
  );

  it("throws a descriptive error outside <CommandPalette.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.List />
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette parts must be placed within <CommandPalette\.Root>/,
      ),
    ).toBeInTheDocument();
  });
});
