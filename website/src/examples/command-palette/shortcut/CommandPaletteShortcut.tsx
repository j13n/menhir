import { CommandPalette, includesText } from "menhir/command-palette";
import { createMemo, createSignal, For, onSettled } from "solid-js";

import "./shortcut.css";

const commands = ["New file", "Open file", "Toggle sidebar"];

export default function CommandPaletteShortcut() {
  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() =>
    commands.filter((command) => includesText(command, query())),
  );
  // The app binds the shortcut, on the whole document: Control+K, or
  // Command+K on a Mac, opens the palette, and closes it again.
  onSettled(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.ctrlKey || event.metaKey)) return;
      if (event.altKey || event.shiftKey) return;
      // Not the browser's own Control+K, which searches the web.
      event.preventDefault();
      setOpen((wasOpen) => !wasOpen);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });
  return (
    <CommandPalette.Root
      open={open()}
      onOpenChange={setOpen}
      onInputValueChange={setQuery}
    >
      {/* Says the shortcut, to the eye and to a screen reader. */}
      <CommandPalette.Trigger aria-keyshortcuts="Control+K Meta+K">
        Commands <kbd>Ctrl K</kbd>
      </CommandPalette.Trigger>
      <CommandPalette.Popup class="shortcut-popup">
        <CommandPalette.Title>Commands</CommandPalette.Title>
        <CommandPalette.Input aria-label="Search commands" />
        <CommandPalette.List aria-label="Commands">
          <For each={shown()}>
            {(command) => (
              <CommandPalette.Item class="shortcut-item">
                {command}
              </CommandPalette.Item>
            )}
          </For>
        </CommandPalette.List>
      </CommandPalette.Popup>
    </CommandPalette.Root>
  );
}
