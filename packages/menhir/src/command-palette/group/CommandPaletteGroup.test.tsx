// The test list and the cases left out are in ../README.md.
import { Errored } from "solid-js";
import { beforeAll, describe, expect, it } from "vitest";

import { createRenderer, describeConformance, screen } from "#test-utils";

import { Commands } from "../../../test/command-palette/Commands.tsx";
import { active, input } from "../../../test/command-palette/queries.ts";
import { stubDialog } from "../../../test/dialog/stubDialog.ts";
import { CommandPalette } from "../index.ts";

// jsdom has no scrolling: the keyboard's scroll into view is a no-op there.
beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

describeConformance(
  "<CommandPalette.Group />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Group {...props} />
    </CommandPalette.Root>
  ),
  { tagName: "DIV" },
);

describeConformance(
  "<CommandPalette.GroupLabel />",
  (props) => (
    <CommandPalette.Root>
      <CommandPalette.Group>
        <CommandPalette.GroupLabel {...props} />
      </CommandPalette.Group>
    </CommandPalette.Root>
  ),
  { tagName: "DIV" },
);

function Grouped() {
  return (
    <Commands defaultOpen>
      <CommandPalette.Group>
        <CommandPalette.GroupLabel>File</CommandPalette.GroupLabel>
        <CommandPalette.Item>New file</CommandPalette.Item>
        <CommandPalette.Item>Open file</CommandPalette.Item>
      </CommandPalette.Group>
      <CommandPalette.Group aria-labelledby="account-heading">
        <div id="account-heading">Your account</div>
        <CommandPalette.Item>Sign out</CommandPalette.Item>
      </CommandPalette.Group>
    </Commands>
  );
}

describe("<CommandPalette.Group />", () => {
  const { render } = createRenderer();
  stubDialog();

  it("renders a group named by its GroupLabel, or by the consumer's aria-labelledby", async () => {
    await render(() => <Grouped />);

    expect(screen.getByRole("group", { name: "File" })).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Your account" }),
    ).toBeInTheDocument();
  });

  it("moves through the items of groups in document order, from the first item of the first group", async () => {
    const { user } = await render(() => <Grouped />);
    expect(active()).toBe("New file");

    input().focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Sign out");
  });

  it("throws a descriptive error for a GroupLabel outside a Group", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <CommandPalette.GroupLabel />
      </Errored>
    ));

    expect(
      screen.getByText(
        /CommandPalette\.GroupLabel must be placed within <CommandPalette\.Group>/,
      ),
    ).toBeInTheDocument();
  });
});
