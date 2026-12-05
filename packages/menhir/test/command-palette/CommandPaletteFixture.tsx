// Rendered on the server and hydrated in the test, so both sides get the
// same tree: a closed palette in a Popup, whose items filter as one types
// and which records the command it ran, and an inline palette, whose list
// is live from the start (src/command-palette/README.md, "Decisions").
import { createMemo, createSignal, For } from "solid-js";

import {
  CommandPalette,
  includesText,
} from "../../src/command-palette/index.ts";

const commands = ["New file", "Open settings", "Share"];

export default function CommandPaletteFixture() {
  const [query, setQuery] = createSignal("");
  const [ran, setRan] = createSignal("");
  const shown = createMemo(() =>
    commands.filter((command) => includesText(command, query())),
  );
  return (
    <>
      <p data-testid="ran">{ran()}</p>
      <CommandPalette.Root onInputValueChange={setQuery}>
        <CommandPalette.Trigger aria-keyshortcuts="Control+K Meta+K">
          Commands
        </CommandPalette.Trigger>
        <CommandPalette.Popup data-testid="popup">
          <CommandPalette.Title>Commands</CommandPalette.Title>
          <CommandPalette.Input aria-label="Search commands" />
          <CommandPalette.List aria-label="Commands" data-testid="list">
            <CommandPalette.Group>
              <CommandPalette.GroupLabel>Actions</CommandPalette.GroupLabel>
              <For each={shown()}>
                {(command) => (
                  <CommandPalette.Item onClick={() => setRan(command)}>
                    {command}
                  </CommandPalette.Item>
                )}
              </For>
            </CommandPalette.Group>
          </CommandPalette.List>
          <CommandPalette.Status data-testid="status">
            {(count) => `${count} commands`}
          </CommandPalette.Status>
        </CommandPalette.Popup>
      </CommandPalette.Root>
      <CommandPalette.Root>
        <CommandPalette.Input aria-label="Search pages" />
        <CommandPalette.List aria-label="Pages">
          <CommandPalette.Item>Billing</CommandPalette.Item>
          <CommandPalette.Item>Profile</CommandPalette.Item>
        </CommandPalette.List>
      </CommandPalette.Root>
    </>
  );
}
