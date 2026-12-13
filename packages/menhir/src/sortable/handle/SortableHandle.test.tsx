// The test list and the cases left out are in ../README.md.
import { Errored } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { handle, item, order } from "../../../test/sortable/queries.ts";
import { Steps } from "../../../test/sortable/Steps.tsx";
import "../../../test/sortable/stubs.ts";
import { Sortable } from "../index.ts";

describeConformance(
  "<Sortable.Handle />",
  (props) => (
    <Sortable.Root announce={() => undefined} instructions="" value={["A"]}>
      <Sortable.Item value="A">
        <Sortable.Handle {...props} />
      </Sortable.Item>
    </Sortable.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<Sortable.Handle />", () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());

  it("is a named button, with no description of its own", async () => {
    await render(() => <Steps />);

    expect(handle("A").tagName).toBe("BUTTON");
    expect(handle("A")).toHaveAttribute("type", "button");
    expect(handle("A")).not.toHaveAttribute("aria-describedby");
  });

  it("is described by the Root's `instructions`", async () => {
    await render(() => <Steps instructions="Press to pick up." />);

    expect(handle("A")).toHaveAccessibleDescription("Press to pick up.");
    expect(handle("B")).toHaveAccessibleDescription("Press to pick up.");
  });

  it("is disabled with its Item, which the others still move past", async () => {
    const { user } = await render(() => <Steps disabledItems={["B"]} />);
    expect(handle("B")).toBeDisabled();
    expect(handle("B")).toHaveAttribute("data-disabled", "");
    expect(handle("A")).toBeEnabled();
    expect(handle("A")).not.toHaveAttribute("data-disabled");

    await user.click(handle("B"));
    expect(item("B")).not.toHaveAttribute("data-picked-up");

    handle("A").focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    await afterFlush();
    expect(order()).toBe("BACD");
  });

  it("is disabled with the Root", async () => {
    await render(() => <Steps disabled />);

    expect(handle("A")).toBeDisabled();
    expect(handle("D")).toBeDisabled();
  });

  it("warns when render does not render a <button>", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <Sortable.Root announce={() => undefined} instructions="" value={["A"]}>
        <Sortable.Item value="A">
          <Sortable.Handle render={(p) => <span {...p} />} />
        </Sortable.Item>
      </Sortable.Root>
    ));

    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("Sortable.Handle's render function"),
    );
  });

  it("throws a descriptive error outside <Sortable.Item>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <Sortable.Root announce={() => undefined} instructions="" value={[]}>
          <Sortable.Handle />
        </Sortable.Root>
      </Errored>
    ));

    expect(
      screen.getByText(
        /Sortable\.Handle must be placed within <Sortable\.Item>/,
      ),
    ).toBeInTheDocument();
  });
});
