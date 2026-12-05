import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

// `what` finishes "Renders the …".
const render = (what: string) => ({
  name: "render",
  type: "(props) => JSX.Element",
  description: `Renders the ${what}. Read once.`,
});

export const commandPaletteDoc: ComponentDoc = {
  slug: "command-palette",
  name: "Command Palette",
  category: "Menus & navigation",
  summary:
    "A search field over a list of commands, in a dialog opened by a button or Ctrl+K, or on the page.",
  description:
    "A search field over a list of commands, filtered as you type, where activating a command runs it, as a menu's item runs: in a modal dialog opened from a button or a shortcut such as Ctrl+K, or on the page itself, in a sidebar. Nothing is kept as a value: to pick a value for a form, use a Combobox. The Input is a combobox whose list is always shown, so aria-expanded stays true, and focus stays in it while aria-activedescendant names the active command. The first command is active as the palette opens and whenever the commands change, so typing then Enter runs the top result. You filter the commands, by rendering those that match, with includesText, which ignores case and accents, or your own search, on the server too; to rank them, sort your array. Inside CommandPalette.Popup the parts sit in a Dialog: the Root renders Dialog's Root, and Trigger, Title, Description and Close are Dialog's, so an app with both pays for them once, and everything the Dialog page says of the <dialog> holds, from the inert page to Escape closing it in one press. Running a command closes the palette, and the text is emptied once it has closed. Without a Popup, the Input, the List and the Status sit on the page, always live. Menhir binds no shortcut: the app binds Ctrl+K, as the section below does. Name the dialog with a Title, visually hidden if need be, the Input with aria-label and the List with aria-label.",
  anatomy: tsx`<CommandPalette.Root>
  <CommandPalette.Trigger />
  <CommandPalette.Popup>
    <CommandPalette.Title />
    <CommandPalette.Description />
    <CommandPalette.Input />
    <CommandPalette.List>
      <CommandPalette.Item />
      <CommandPalette.Group>
        <CommandPalette.GroupLabel />
        <CommandPalette.Item />
      </CommandPalette.Group>
    </CommandPalette.List>
    <CommandPalette.Status />
    <CommandPalette.Close />
  </CommandPalette.Popup>
</CommandPalette.Root>`,
  api: [
    {
      part: "Root",
      description:
        "Holds whether the palette is open, the text in the Input and which command is active, and renders no element. It renders Dialog's Root, so every Dialog part has data-open or data-closed.",
      props: [
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the palette is open, when controlled. Pair it with onOpenChange. Control it to open the palette from a shortcut, or to keep it open after a command that opens a page of further commands.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description:
            "Whether the palette is open at first, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean, details: { reason, event }) => void",
          description:
            'Called with the new value when the user opens or closes the palette, and why: "trigger-press", "close-press", "escape-key", "outside-press" (the backdrop), "close-request" (such as the back gesture on Android) or "item-press" (a command was run, with its click). A controlled palette changes only if open does: keeping open true on "item-press" keeps it open.',
        },
        {
          name: "inputValue",
          type: "string",
          description:
            "The text in the Input, when controlled. Pair it with onInputValueChange.",
        },
        {
          name: "defaultInputValue",
          type: "string",
          default: '""',
          description: "The text at first, when uncontrolled.",
        },
        {
          name: "onInputValueChange",
          type: "(text: string, details: { reason, event }) => void",
          description:
            'Called with the new text, and why: "input-change" (the user typed) or "close" (emptied once the palette has closed, after its exit animation, so the next opening shows every command). Filter the commands by the text. A controlled palette changes only if inputValue does.',
        },
      ],
    },
    {
      part: "Trigger",
      description:
        'Dialog\'s Trigger: a <button type="button" aria-haspopup="dialog"> that opens the palette. Name it with its content. Give it aria-keyshortcuts when the app binds a shortcut. Its render function must render a <button>.',
      props: [render("trigger with your own button component")],
    },
    {
      part: "Popup",
      description:
        "Dialog's Popup with focus on the Input as it opens: a <dialog>, opened with showModal(), named by the Title. Without it, the palette sits on the page. Style the backdrop with ::backdrop. Its render function must render a <dialog>. While it plays an exit animation it has data-closed and is inert.",
      props: [
        {
          name: "initialFocus",
          type: "HTMLElement | null | ((focused) => HTMLElement | null | undefined)",
          description:
            "Where focus goes once it has opened, instead of the Input. null leaves it to the browser, as on a Dialog: the element with autofocus, else the first focusable one.",
        },
        {
          name: "returnFocus",
          type: "HTMLElement | ((focused) => HTMLElement | null | undefined)",
          description:
            "Where focus goes once it has closed, instead of the browser's choice: the element focused before it opened.",
        },
        render(
          "popup with your own component, which spreads its props onto a <dialog>",
        ),
      ],
    },
    {
      part: "Title",
      description:
        "Dialog's Title: an <h2> that names the Popup. Takes your id, else a generated one. Hide it visually, rather than leave it out, when the Input says enough to the eye.",
      props: [render("title with your own component")],
    },
    {
      part: "Description",
      description:
        "Dialog's Description: a <p> that describes the Popup. Takes your id, else a generated one.",
      props: [render("description with your own component")],
    },
    {
      part: "Close",
      description:
        'Dialog\'s Close: a <button type="button"> that closes the palette. Its render function must render a <button>.',
      props: [render("close button with your own button component")],
    },
    {
      part: "Input",
      description:
        '<input type="text" role="combobox" aria-autocomplete="list" aria-expanded="true" autocomplete="off">, with aria-controls naming the List and aria-activedescendant naming the active command while the list is live: inline, or while the palette is open. Name it with aria-label.',
      props: [
        {
          name: "autocomplete",
          type: "string",
          default: '"off"',
          description:
            "What the browser may suggest. Off by default, so its own list does not cover the palette's.",
        },
        render("input with your own component"),
      ],
    },
    {
      part: "List",
      description:
        '<div role="listbox"> around the commands, with a generated id for the Input to name. A press on it keeps focus in the Input. Name it with aria-label or aria-labelledby.',
      props: [render("list with your own component")],
    },
    {
      part: "Item",
      description:
        '<div role="option">, a command, with aria-selected="true" and data-active while it is the active one. A click, or Enter in the Input, calls its onClick and closes the palette; inline, nothing closes. Rendered as a link, it follows itself. Takes your id, else a generated one. Show its shortcut as text, and describe it with aria-keyshortcuts: Menhir binds no key of an Item\'s.',
      props: [
        {
          name: "onClick",
          type: "(event: MouseEvent) => void",
          description: "Runs the command.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Whether it is disabled, with aria-disabled and data-disabled: the keys and the pointer still reach it, but it does not run, and the palette stays open.",
        },
        render("item with your own component"),
      ],
    },
    {
      part: "Group",
      description:
        '<div role="group"> for commands that belong together, named by its GroupLabel.',
      props: [render("group with your own component")],
    },
    {
      part: "GroupLabel",
      description: "<div> that names its Group. The keys do not reach it.",
      props: [render("label with your own component")],
    },
    {
      part: "Status",
      description:
        '<div role="status">, a polite live region, with what its function returns for the number of commands while the list is live, and nothing otherwise. It is the message for no commands, and tells a screen reader how many match.',
      props: [
        {
          name: "children",
          type: "(count: number) => JSX.Element",
          description:
            'What it says for the number of commands, such as (count) => count === 0 && "No commands found". Menhir writes no text of its own.',
        },
        render("status with your own component"),
      ],
    },
  ],
  keyboard: [
    { keys: "Space, Enter", action: "On the Trigger, opens the palette." },
    {
      keys: "A character",
      action:
        "Types it: filter the commands by the text. The first command becomes active.",
    },
    {
      keys: "Down Arrow",
      action: "Moves to the next command, and from the last to the first.",
    },
    {
      keys: "Up Arrow",
      action: "Moves to the previous command, and from the first to the last.",
    },
    {
      keys: "Enter",
      action:
        "Runs the active command and closes the palette. With no command, does nothing, and inline, a form submits.",
    },
    {
      keys: "Escape",
      action: "Closes the palette, with or without text. Inline, nothing.",
    },
    {
      keys: "Home, End, Left Arrow, Right Arrow",
      action: "Move the caret in the text, as in any text input.",
    },
    {
      keys: "Tab, Shift + Tab",
      action:
        "Moves focus to the next or previous element in the palette, wrapping, as in a Dialog.",
    },
  ],
  sections: [
    {
      id: "shortcut",
      title: "Opened with Ctrl+K",
      text: "The app binds the shortcut, since only it knows which keys are free and when a focused field should keep them. A listener on the document toggles a controlled open on Control+K or Command+K, cancelling the browser's own Control+K. The Trigger says the shortcut with aria-keyshortcuts, and on screen.",
    },
    {
      id: "pages",
      title: "Pages of commands",
      text: 'A command such as "Change theme…" opens a page of further commands instead of running. Its onClick switches the page and marks the close that follows as refused: a controlled open stays true on that "item-press". The text is controlled too, so each page starts from none, and Backspace in an empty Input goes back to the first page. The close event of the <dialog>, after its exit animation, puts it back on the first page for the next opening, so the page does not change while seen.',
    },
    {
      id: "loading",
      title: "Results that load",
      text: "Commands found by a search on the server come from an async computation, under Loading: the first answer shows the fallback, and createDeferred keeps the last results shown, with the first one active, while the next answer is on its way. isPending tells the Status to say so.",
    },
    {
      id: "inline",
      title: "On the page",
      text: "Without a Popup, the Input, the List and the Status sit on the page, as in a sidebar: the list is always live, a command runs on a click or Enter, and nothing closes. Escape does nothing.",
    },
  ],
};
