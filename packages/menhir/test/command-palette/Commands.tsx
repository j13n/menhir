// A test palette: a Trigger, a Popup with a visually hidden Title, an
// Input, a List of four commands filtered by what is typed, unless children
// are given, a Status and a Close, and a button before it. `inline` leaves
// the Trigger, the Popup and Close out, so the rest sits on the page.
import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For } from "solid-js";

import {
  CommandPalette,
  includesText,
} from "../../src/command-palette/index.ts";
import type {
  CommandPalettePopupProps,
  CommandPaletteRootProps,
} from "../../src/command-palette/index.ts";

export const commands = [
  { id: "new-file", label: "New file" },
  { id: "open-settings", label: "Open settings" },
  { id: "share", label: "Share" },
  { id: "sign-out", label: "Sign out" },
];

export interface CommandsProps extends Omit<
  CommandPaletteRootProps,
  "children"
> {
  /** Without a Trigger, a Popup and Close. */
  inline?: boolean;
  /** Called with a command's `id` when it runs. */
  onRun?: (id: string) => void;
  /** Props for the Popup. */
  popup?: Omit<CommandPalettePopupProps, "children">;
  /** Items in place of the four commands. */
  children?: JSX.Element;
}

export function Commands(props: CommandsProps) {
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() =>
    commands.filter((command) => includesText(command.label, query())),
  );
  const content = () => (
    <>
      <CommandPalette.Input aria-label="Search commands" />
      <CommandPalette.List aria-label="Commands">
        {props.children ?? (
          <For each={shown()}>
            {(command) => (
              <CommandPalette.Item onClick={() => props.onRun?.(command.id)}>
                {command.label}
              </CommandPalette.Item>
            )}
          </For>
        )}
      </CommandPalette.List>
      <CommandPalette.Status data-testid="status">
        {(count) => `${count} commands`}
      </CommandPalette.Status>
    </>
  );
  return (
    <>
      <button type="button">Before</button>
      <CommandPalette.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
        inputValue={props.inputValue}
        defaultInputValue={props.defaultInputValue}
        onInputValueChange={(text, details) => {
          setQuery(text);
          props.onInputValueChange?.(text, details);
        }}
      >
        {props.inline ? (
          content()
        ) : (
          <>
            <CommandPalette.Trigger>Commands</CommandPalette.Trigger>
            <CommandPalette.Popup
              initialFocus={props.popup?.initialFocus}
              style={props.popup?.style}
            >
              <CommandPalette.Title>Commands</CommandPalette.Title>
              {content()}
              <CommandPalette.Close>Done</CommandPalette.Close>
            </CommandPalette.Popup>
          </>
        )}
      </CommandPalette.Root>
    </>
  );
}
