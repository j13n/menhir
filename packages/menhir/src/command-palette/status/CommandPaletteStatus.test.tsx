// The test list and the cases left out are in ../README.md.
import { Errored } from "solid-js";
import { beforeAll, describe, expect, it } from "vitest";

import { createRenderer, describeConformance, screen } from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import { button, input } from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { CommandPalette } from "../index.ts";

// jsdom has no scrolling: the keyboard's scroll into view is a no-op there.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describeConformance(
  "<CommandPalette.Status />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Status {...props}>{() => "Ready"}</CommandPalette.Status>
    </CommandPalette.Root>
  ),
  { tagName: "DIV" },
);

describe("<CommandPalette.Status />", () => {
  const { render } = createRenderer();
  stubDialog();
  const status = () => screen.getByTestId("status");

  it("renders a status, empty while the palette is closed", async () => {
    await render(() => <Commands />);

    expect(status()).toHaveAttribute("role", "status");
    expect(status()).toBeEmptyDOMElement();
  });

  it("shows what its function returns for the number of items while open, following filtering down to none", async () => {
    const { user } = await render(() => <Commands />);

    await user.click(button("Commands"));
    expect(status()).toHaveTextContent("4 commands");
    await user.type(input(), "s");
    expect(status()).toHaveTextContent("3 commands");
    await user.type(input(), "zzz");
    expect(status()).toHaveTextContent("0 commands");
  });

  it("throws a descriptive error outside <CommandPalette.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.Status>{() => ""}</CommandPalette.Status>
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette parts must be placed within <CommandPalette\.Root>/,
      ),
    ).toBeInTheDocument();
  });
});
