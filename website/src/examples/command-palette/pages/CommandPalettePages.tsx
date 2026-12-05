import { CommandPalette, includesText } from "menhir/command-palette";
import { createMemo, createSignal, For } from "solid-js";

import "./pages.css";

type Command = { label: string; page?: string };

const titles: Record<string, string> = {
  home: "Commands",
  theme: "Theme",
  language: "Language",
};

const pages: Record<string, Command[]> = {
  home: [
    { label: "New file" },
    { label: "Change theme…", page: "theme" },
    { label: "Change language…", page: "language" },
  ],
  theme: [{ label: "Light" }, { label: "Dark" }, { label: "System" }],
  language: [{ label: "English" }, { label: "Français" }, { label: "Deutsch" }],
};

export default function CommandPalettePages() {
  const [open, setOpen] = createSignal(false);
  const [page, setPage] = createSignal("home");
  // Controlled, so a new page can start from no text.
  const [query, setQuery] = createSignal("");
  const shown = createMemo(() =>
    pages[page()]!.filter((command) => includesText(command.label, query())),
  );
  const [ran, setRan] = createSignal("nothing yet");
  // Set by an item that opens a page, so the close that follows its click
  // is refused.
  let keepOpen = false;
  const goTo = (next: string) => {
    setPage(next);
    setQuery("");
  };
  return (
    <>
      <CommandPalette.Root
        open={open()}
        onOpenChange={(next, { reason }) => {
          if (!next && reason === "item-press" && keepOpen) {
            keepOpen = false;
            return;
          }
          setOpen(next);
        }}
        inputValue={query()}
        onInputValueChange={setQuery}
      >
        <CommandPalette.Trigger>Commands</CommandPalette.Trigger>
        {/* The <dialog>'s close, after its exit animation, so the page
            does not change while seen: the next opening starts on the
            first page. */}
        <CommandPalette.Popup class="pages-popup" onClose={() => goTo("home")}>
          <CommandPalette.Title>{titles[page()]}</CommandPalette.Title>
          <CommandPalette.Input
            aria-label="Search commands"
            onKeyDown={(event) => {
              // Backspace in an empty input goes back to the first page.
              if (event.key === "Backspace" && query() === "") goTo("home");
            }}
          />
          <CommandPalette.List aria-label="Commands">
            <For each={shown()}>
              {(command) => (
                <CommandPalette.Item
                  class="pages-item"
                  onClick={() => {
                    if (command.page) {
                      keepOpen = true;
                      goTo(command.page);
                    } else {
                      setRan(command.label);
                    }
                  }}
                >
                  {command.label}
                </CommandPalette.Item>
              )}
            </For>
          </CommandPalette.List>
        </CommandPalette.Popup>
      </CommandPalette.Root>
      <p>
        Ran: <output>{ran()}</output>
      </p>
    </>
  );
}
