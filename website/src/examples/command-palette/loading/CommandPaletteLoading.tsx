import { CommandPalette } from "menhir/command-palette";
import {
  createDeferred,
  createSignal,
  For,
  isPending,
  Loading,
} from "solid-js";

import "./loading.css";

const allPages = ["Billing", "Notifications", "Profile", "Security", "Team"];

/** Stands in for a search on the server, which takes a moment to answer. */
function searchPages(query: string): Promise<string[]> {
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve(
          allPages.filter((page) =>
            page.toLowerCase().includes(query.toLowerCase()),
          ),
        ),
      400,
    ),
  );
}

export default function CommandPaletteLoading() {
  const [query, setQuery] = createSignal("");
  // After the first answer, the last results stay shown while a new
  // query's answer is on its way.
  const results = createDeferred(() => searchPages(query()));
  return (
    <CommandPalette.Root onInputValueChange={setQuery}>
      <CommandPalette.Trigger>Go to a page</CommandPalette.Trigger>
      <CommandPalette.Popup class="loading-popup">
        <CommandPalette.Title>Go to a page</CommandPalette.Title>
        <CommandPalette.Input aria-label="Search pages" />
        <CommandPalette.List aria-label="Pages">
          <Loading>
            <For each={results()}>
              {(page) => (
                <CommandPalette.Item class="loading-item">
                  {page}
                </CommandPalette.Item>
              )}
            </For>
          </Loading>
        </CommandPalette.List>
        <Loading fallback={<p>Loading pages…</p>}>
          <CommandPalette.Status>
            {(count) =>
              isPending(() => results())
                ? "Searching…"
                : count === 0 && "No pages found"
            }
          </CommandPalette.Status>
        </Loading>
      </CommandPalette.Popup>
    </CommandPalette.Root>
  );
}
