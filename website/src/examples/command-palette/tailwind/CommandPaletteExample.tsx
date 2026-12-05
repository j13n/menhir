import { CommandPalette, includesText } from "menhir/command-palette";
import { createMemo, createSignal, For } from "solid-js";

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
    <div class="flex flex-col items-start gap-3 text-sm">
      <CommandPalette.Root onInputValueChange={setQuery}>
        <CommandPalette.Trigger class="cursor-pointer rounded-md border border-stone-300 px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-600">
          Commands
        </CommandPalette.Trigger>
        {/* Near the top, so the card does not move as the list gets
            shorter. */}
        <CommandPalette.Popup class="mx-auto mt-[15dvh] mb-auto box-border w-[min(32rem,calc(100%-2rem))] max-w-none overflow-hidden rounded-xl border border-stone-200 bg-white p-0 text-sm text-inherit shadow-2xl transition-opacity duration-150 backdrop:bg-black/40 backdrop:transition-opacity backdrop:duration-150 data-closed:opacity-0 data-closed:backdrop:opacity-0 motion-reduce:transition-none dark:border-stone-700 dark:bg-stone-900 starting:open:opacity-0 starting:open:backdrop:opacity-0">
          <CommandPalette.Title class="sr-only">Commands</CommandPalette.Title>
          <CommandPalette.Input
            aria-label="Search commands"
            placeholder="Type a command"
            class="box-border w-full border-0 border-b border-stone-200 bg-transparent px-4 py-3 text-base text-inherit outline-none dark:border-stone-700"
          />
          <CommandPalette.List
            aria-label="Commands"
            class="max-h-72 overflow-y-auto p-1"
          >
            <For each={shown()}>
              {(group) => (
                <CommandPalette.Group>
                  <CommandPalette.GroupLabel class="px-2 pt-2 pb-1 text-xs opacity-70">
                    {group.name}
                  </CommandPalette.GroupLabel>
                  <For each={group.commands}>
                    {(command) => (
                      // aria-keyshortcuts only describes the shortcut: the
                      // app binds its keys, where the palette is closed.
                      <CommandPalette.Item
                        aria-keyshortcuts={command.keys}
                        class="flex cursor-default items-center justify-between gap-2 rounded-md p-2 select-none data-active:bg-stone-100 data-disabled:opacity-50 dark:data-active:bg-stone-800"
                        onClick={() => setRan(command.label)}
                      >
                        {command.label}
                        <kbd class="text-xs opacity-70" aria-hidden="true">
                          {command.shown}
                        </kbd>
                      </CommandPalette.Item>
                    )}
                  </For>
                </CommandPalette.Group>
              )}
            </For>
          </CommandPalette.List>
          <CommandPalette.Status class="px-4 py-3 opacity-70 empty:hidden">
            {(count) => count === 0 && "No commands found"}
          </CommandPalette.Status>
        </CommandPalette.Popup>
      </CommandPalette.Root>
      <p class="m-0">
        Ran: <output>{ran()}</output>
      </p>
    </div>
  );
}
