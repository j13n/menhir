import { afterEach, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, renderOnServer } from "#test-utils";

import { announced, handle, item, order } from "./queries.ts";
import SortableFixture from "./SortableFixture.tsx";
import "./stubs.ts";

describe("<Sortable.Root /> hydration", () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());

  it("has the items in order, and their Handles with a description, in the server HTML", async () => {
    const container = await renderOnServer(
      "/test/sortable/SortableFixture.tsx",
    );

    expect(order()).toBe("ABCD");
    expect(handle("A")).toHaveAttribute("type", "button");
    expect(handle("A")).toHaveAccessibleDescription("Press to pick up.");
    expect(handle("C")).toBeDisabled();
    expect(item("C")).toHaveAttribute("data-disabled");
    expect(announced()).toBe("");
    // Nothing hydrates it, so cleanup would not remove it.
    container.remove();
  });

  it("adopts the server's elements; an item can be moved afterwards", async () => {
    const container = await renderOnServer(
      "/test/sortable/SortableFixture.tsx",
    );
    const serverItem = item("A");

    // A hydration mismatch is reported on the console, not thrown.
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    const { user } = await render(() => <SortableFixture />, {
      hydrate: container,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(item("A")).toBe(serverItem);

    handle("A").focus();
    await user.keyboard("{Enter}{End}{Enter}");
    await afterFlush();

    expect(order()).toBe("BCDA");
    expect(item("A")).toBe(serverItem);
    expect(handle("A")).toHaveFocus();
    expect(announced()).toBe("Dropped at place 4 of 4.");
  });
});
