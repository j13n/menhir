import { CommandPalette, includesText } from "menhir/command-palette";
import { createMemo, createSignal, For } from "solid-js";

import "./command-palette.css";

const groups = [
  {
    name: "File",
    commands: [
      { label: "New file", keys: "Control+N", shown: "Ctrl N" },
      { label: "Open file", keys: "Control+O", shown: "Ctrl O" },
      { label: "Save", keys: "Control+S", shown: "Ctrl S" },
    ],
  },
  {
    name: "View",
    commands: [
      { label: "Toggle sidebar", keys: "Control+B", shown: "Ctrl B" },
      { label: "Zoom in", keys: "Control+=", shown: "Ctrl =" },
    ],
  },
];

export default function CommandPaletteExample() {
  // The text the user typed, which the commands are filtered by.
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() =>
    groups
      .map((group) => ({
        ...group,
        commands: group.commands.filter((command) =>
          includesText(command.label, query()),
        ),
      }))
      .filter((group) => group.commands.length > 0),
  );
  const [ran, setRan] = createSignal("nothing yet");
  return (
    <div class="command-palette-example">
      <CommandPalette.Root onInputValueChange={setQuery}>
        <CommandPalette.Trigger class="command-palette-button">
          Commands
        </CommandPalette.Trigger>
        <CommandPalette.Popup class="command-palette-popup">
          <CommandPalette.Title class="command-palette-hidden">
            Commands
          </CommandPalette.Title>
          <CommandPalette.Input
            aria-label="Search commands"
            placeholder="Type a command"
            class="command-palette-input"
          />
          <CommandPalette.List
            aria-label="Commands"
            class="command-palette-list"
          >
            <For each={shown()}>
              {(group) => (
                <CommandPalette.Group>
                  <CommandPalette.GroupLabel class="command-palette-group-label">
                    {group.name}
                  </CommandPalette.GroupLabel>
                  <For each={group.commands}>
                    {(command) => (
                      // aria-keyshortcuts only describes the shortcut: the
                      // app binds its keys, where the palette is closed.
                      <CommandPalette.Item
                        aria-keyshortcuts={command.keys}
                        class="command-palette-item"
                        onClick={() => setRan(command.label)}
                      >
                        {command.label}
                        <kbd class="command-palette-kbd" aria-hidden="true">
                          {command.shown}
                        </kbd>
                      </CommandPalette.Item>
                    )}
                  </For>
                </CommandPalette.Group>
              )}
            </For>
          </CommandPalette.List>
          <CommandPalette.Status class="command-palette-status">
            {(count) => count === 0 && "No commands found"}
          </CommandPalette.Status>
        </CommandPalette.Popup>
      </CommandPalette.Root>
      <p>
        Ran: <output>{ran()}</output>
      </p>
    </div>
  );
}
