// The test list and the cases left out are in ../README.md.
import { createSignal, Errored, For } from "solid-js";
import { describe, expect, it } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { handle, item } from "../../../test/sortable/queries.ts";
import { Steps } from "../../../test/sortable/Steps.tsx";
import "../../../test/sortable/stubs.ts";
import { Sortable } from "../index.ts";

describeConformance(
  "<Sortable.Item />",
  (props) => (
    <Sortable.Root announce={() => undefined} instructions="" value={["A"]}>
      <Sortable.Item value="A" {...props} />
    </Sortable.Root>
  ),
  { tagName: "LI" },
);

describe("<Sortable.Item />", () => {
  const { render } = createRenderer();

  it("is a list item with data-picked-up while it is, and no value attribute", async () => {
    const { user } = await render(() => <Steps />);
    expect(screen.getAllByRole("listitem")[0]).toBe(item("A"));
    expect(item("A")).not.toHaveAttribute("value");

    handle("A").focus();
    await user.keyboard("{Enter}");
    expect(item("A")).toHaveAttribute("data-picked-up");
    expect(item("A")).not.toHaveAttribute("data-dragging");
    expect(item("B")).not.toHaveAttribute("data-picked-up");
  });

  it("has data-disabled while it, or the list, is disabled", async () => {
    const [disabled, setDisabled] = createSignal(false);
    await render(() => <Steps disabled={disabled()} disabledItems={["B"]} />);
    expect(item("A")).not.toHaveAttribute("data-disabled");
    expect(item("B")).toHaveAttribute("data-disabled");

    setDisabled(true);
    await afterFlush();
    expect(item("A")).toHaveAttribute("data-disabled");
  });

  it("takes a reactive value while it is disabled, without a diagnostic", async () => {
    const [items] = createSignal([{ id: "A" }, { id: "B" }]);
    await render(() => (
      <Sortable.Root
        announce={() => undefined}
        instructions=""
        value={items().map(({ id }) => id)}
      >
        <For each={items()} keyed={({ id }) => id}>
          {(each) => (
            <Sortable.Item disabled value={each().id}>
              {each().id}
            </Sortable.Item>
          )}
        </For>
      </Sortable.Root>
    ));
    expect(screen.getByText("A")).toHaveAttribute("data-disabled");
  });

  it("throws a descriptive error outside <Sortable.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <Sortable.Item value="A" />
      </Errored>
    ));

    expect(
      screen.getByText(/Sortable parts must be placed within <Sortable\.Root>/),
    ).toBeInTheDocument();
  });
});
