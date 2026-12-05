import { CommandPalette, includesText } from "menhir/command-palette";
import { createMemo, createSignal, For } from "solid-js";

import "./inline.css";

const commands = ["New file", "Open file", "Toggle sidebar", "Sign out"];

export default function CommandPaletteInline() {
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() =>
    commands.filter((command) => includesText(command, query())),
  );
  const [ran, setRan] = createSignal("nothing yet");
  // No Popup: the search field and the list sit on the page, always live.
  return (
    <section aria-labelledby="inline-commands-heading">
      <h3 id="inline-commands-heading">Commands</h3>
      <CommandPalette.Root onInputValueChange={setQuery}>
        <CommandPalette.Input aria-label="Search commands" />
        <CommandPalette.List aria-label="Commands">
          <For each={shown()}>
            {(command) => (
              <CommandPalette.Item
                class="inline-item"
                onClick={() => setRan(command)}
              >
                {command}
              </CommandPalette.Item>
            )}
          </For>
        </CommandPalette.List>
        <CommandPalette.Status>
          {(count) => count === 0 && "No commands found"}
        </CommandPalette.Status>
      </CommandPalette.Root>
      <p>
        Ran: <output>{ran()}</output>
      </p>
    </section>
  );
}
