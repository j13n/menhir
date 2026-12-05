// Items from an async computation (README, "Filtering is the consumer's").
// The test list and the cases left out are in README.md.
import {
  createDeferred,
  createSignal,
  For,
  isPending,
  Loading,
} from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, fireEvent, screen } from "#test-utils";

import { active, input, items } from "../../test/command-palette/queries.ts";
import { stubDialog } from "../../test/dialog/stubDialog.ts";
import { CommandPalette } from "./index.ts";

/** A search whose answers the test gives, one per query, in order. */
function createSearch() {
  const pending: { query: string; resolve: (names: string[]) => void }[] = [];
  const search = (query: string) =>
    new Promise<string[]>((resolve) => pending.push({ query, resolve }));
  const answer = async (names: string[]) => {
    pending.shift()!.resolve(names);
    // The answer lands, then the flush it causes.
    await Promise.resolve();
    await afterFlush();
  };
  return { search, answer, queries: () => pending.map((p) => p.query) };
}

function Pages(props: {
  search: (query: string) => Promise<string[]>;
  onRun: (name: string) => void;
}) {
  const [query, setQuery] = createSignal("");
  // After its first answer, a new query keeps the last items shown.
  const results = createDeferred(() => props.search(query()));
  return (
    <CommandPalette.Root defaultOpen onInputValueChange={setQuery}>
      <CommandPalette.Popup>
        <CommandPalette.Title>Go to a page</CommandPalette.Title>
        <CommandPalette.Input aria-label="Search pages" />
        <CommandPalette.List aria-label="Pages">
          <Loading>
            <For each={results()}>
              {(name) => (
                <CommandPalette.Item onClick={() => props.onRun(name)}>
                  {name}
                </CommandPalette.Item>
              )}
            </For>
          </Loading>
        </CommandPalette.List>
        <Loading fallback={<p>Loading pages</p>}>
          <CommandPalette.Status data-testid="status">
            {(count) =>
              isPending(() => results()) ? "Searching" : `${count} pages`
            }
          </CommandPalette.Status>
        </Loading>
      </CommandPalette.Popup>
    </CommandPalette.Root>
  );
}

describe("<CommandPalette.Root /> with items from an async computation", () => {
  const { render } = createRenderer();
  stubDialog();
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= () => {};
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows the fallback until the first answer, then its first item is active and Enter runs it", async () => {
    const { search, answer } = createSearch();
    const onRun = vi.fn();
    await render(() => <Pages search={search} onRun={onRun} />);

    expect(screen.getByText("Loading pages")).toBeInTheDocument();
    expect(items()).toEqual([]);

    await answer(["Billing", "Profile"]);

    expect(screen.queryByText("Loading pages")).toBeNull();
    expect(items()).toEqual(["Billing", "Profile"]);
    expect(active()).toBe("Billing");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onRun).toHaveBeenCalledWith("Billing");
  });

  it("keeps the text current while a new query's answer is in flight, and makes the first new item active once it lands", async () => {
    const { search, answer, queries } = createSearch();
    const { user } = await render(() => (
      <Pages search={search} onRun={() => {}} />
    ));
    await answer(["Billing", "Profile", "Security"]);

    await user.type(input(), "s");
    await afterFlush();

    expect(queries()).toEqual(["s"]);
    expect(input()).toHaveValue("s");
    expect(items()).toEqual(["Billing", "Profile", "Security"]);
    expect(screen.getByTestId("status")).toHaveTextContent("Searching");

    await answer(["Security"]);

    expect(items()).toEqual(["Security"]);
    expect(active()).toBe("Security");
    expect(screen.getByTestId("status")).toHaveTextContent("1 pages");
  });
});
