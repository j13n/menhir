# Command Palette

A search field over a list of commands, filtered as one types, where
activating a command runs it: in a modal dialog opened from a button or a
shortcut such as Ctrl+K, or on the page itself, in a sidebar. It builds on
Dialog (`src/dialog/README.md`), whose decisions it keeps for the dialog
unless this README says otherwise, and moves through its commands with
`floating/list-navigation`'s active-descendant list (#294; PLAN.md section 8,
"API conventions", "Command palettes").

## When to use it

Use Command Palette for a list of things to do, found by typing: "Open
settings", "New file", "Go to profile". Activating one runs it, as a menu's
item runs; nothing is kept as a value.

Use Combobox to pick a value for a form, Autocomplete for free text with
suggestions, and Menu for a short list of commands under a button, reached
without typing.

## Sources

In order of precedence (PLAN.md section 8). None of the WAI-ARIA patterns
covers a palette as a whole: each decides a part of it, and "Decisions"
records what was decided where they stop.

| Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Read       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 2026-12-05 |
| WAI-ARIA [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (no date on the page): the popup is "hidden by default" and `aria-expanded` follows it; it describes no popup that is always shown. `aria-controls` names the popup, `aria-activedescendant` the option the keys are on, `aria-autocomplete` is `none`, `list` or `both`, and `aria-haspopup` is `listbox` by default. Down Arrow moves into the list, Enter accepts the active option, "standard single line text editing keys" stay with the text; automatic selection highlights the first suggestion | 2026-12-05 |
| WAI-ARIA [listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) (no date on the page): options sit in the listbox or in a `group` inside it, named by `aria-label` or `aria-labelledby`; no separator is mentioned; selection following focus is optional and "can severely degrade accessibility" in some lists                                                                                                                                                                                                                                                           | 2026-12-05 |
| WAI-ARIA [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) (no date on the page): focus is "generally" set on the first focusable element; Escape closes; Tab and Shift+Tab wrap; focus returns to the element that opened it; named by a visible title in `aria-labelledby`, or `aria-label`                                                                                                                                                                                                                                                               | 2026-12-05 |
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#listbox), the `listbox` role's required owned elements: `group` and `option`, so a `separator` is not an allowed child                                                                                                                                                                                                                                                                                                                                                                                                                | 2026-12-05 |
| Size: PLAN.md section 6, rules 4 and 6. The budget was set before the behaviour ("Size")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 2026-12-05 |

## Shape

`CommandPalette.Root` renders no element: it holds whether the palette is
open, the text in its input and its list navigation. `CommandPalette.Input`
renders an `<input type="text" role="combobox">`, `CommandPalette.List` a
`<div role="listbox">`, `CommandPalette.Item` a `<div role="option">`,
`CommandPalette.Group` a `<div role="group">` named by its
`CommandPalette.GroupLabel`, and `CommandPalette.Status` a `<div
role="status">` with the number of items. `CommandPalette.Popup` is Dialog's
Popup, a `<dialog>` opened with `showModal()`; `Trigger`, `Title`,
`Description` and `Close` are Dialog's parts, re-exported.

```tsx
const commands = [
  { id: "new", label: "New file", run: newFile },
  { id: "open", label: "Open settings", run: openSettings },
];
const [query, setQuery] = createSignal("");
const shown = createMemo(() =>
  commands.filter((command) => includesText(command.label, query())),
);

<CommandPalette.Root onInputValueChange={setQuery}>
  <CommandPalette.Trigger aria-keyshortcuts="Control+K Meta+K">
    Commands
  </CommandPalette.Trigger>
  <CommandPalette.Popup>
    <CommandPalette.Title class="visually-hidden">Commands</CommandPalette.Title>
    <CommandPalette.Input aria-label="Search commands" />
    <CommandPalette.List aria-label="Commands">
      <For each={shown()}>
        {(command) => (
          <CommandPalette.Item onClick={command.run}>
            {command.label}
          </CommandPalette.Item>
        )}
      </For>
    </CommandPalette.List>
    <CommandPalette.Status>
      {(count) => (count === 0 ? "No commands found" : `${count} commands`)}
    </CommandPalette.Status>
  </CommandPalette.Popup>
</CommandPalette.Root>
```

Without the Popup, the Input, List and Status sit on the page:

```tsx
<CommandPalette.Root onInputValueChange={setQuery}>
  <CommandPalette.Input aria-label="Search commands" />
  <CommandPalette.List aria-label="Commands">…</CommandPalette.List>
</CommandPalette.Root>
```

What the browser does, the `floating` layer adds, and the parts decide:

- **The browser** (`<dialog>` and `showModal()`, ADR 0006): the top layer,
  the inert page, Escape as the dialog's cancel.
- **The `floating` layer**, through Dialog's shared Popup code: presence,
  dismissal (`dialogClose`, `outsidePress`), focus (the Tab wrap, initial
  and return focus) and the scroll lock; and `list-navigation/activeDescendant`
  for the items. `menhir/command-palette` bundles no positioning,
  `@floating-ui/*`, hover, typeahead or roving list
  (`test/bundle-size/popupModules.ts`).

### Decisions

Settled by the maintainer before any code (#294, "Decisions"), and recorded
with what the build found:

- **One entry point, usable inline.** The Root without a Popup puts the
  search field and the list on the page; wrapped in a Popup they sit in a
  modal dialog. The Root knows a Popup is there because the Popup registers
  itself once mounted (`onSettled`), as a Title does. Inline, the list is
  always **live**: an item is active, the Input names it and the Status
  shows its text, and an Item's `onClick` just runs. With a Popup, the list
  is live only while the palette is open. The server HTML, and hydration's
  first render, know of no Popup yet, so a closed palette's Status may show
  its text there, in a `<dialog>` that is not shown; it empties once the
  Popup has mounted.
- **It builds on Dialog** (`popupBases`: `"command-palette": "dialog"`).
  The Root renders Dialog's Root, so `open`, `defaultOpen` and
  `onOpenChange` are Dialog's, and Dialog's Trigger, Title, Description and
  Close work inside it unchanged. The Popup calls `renderDialogPopup` with
  Dialog's outside press, with focus on the Input as it opens: an
  `initialFocus` of `undefined`, as a wrapper forwards it, is the Input
  ("`undefined` is a value", PLAN.md section 8), and `null` leaves focus to
  the browser, as on Dialog. Dialog's
  code and types did not change, so its development messages name Dialog.
  Its own Root, Input, List, Group, GroupLabel, Item and Status use
  `floating/list-navigation`'s active-descendant list.
- **Not Combobox.** Combobox ties the active item, `aria-activedescendant`
  and its Status to its list being open, closes on blur, empties its text
  on Escape and writes the chosen label into the input. Its Popup brings
  about 5.5 kB of positioning a palette never uses. A list always shown
  would grow every Combobox. Measured on 2026-12-05, before the behaviour,
  in bytes gzipped as `test/bundle-size` measures an entry point:

  | App                                                       | Size     |
  | --------------------------------------------------------- | -------- |
  | `menhir/dialog`                                           | 3,546 B  |
  | Dialog, the active-descendant list and `includesText`     | 4,372 B  |
  | `menhir/combobox` with `includesText`                     | 11,674 B |
  | Combobox and Dialog, a palette built on Combobox at least | 13,680 B |

- **`includesText` moved to `core`** (`core/includesText.ts`):
  `menhir/combobox`, `menhir/autocomplete`, `menhir/multi-combobox` and
  `menhir/command-palette` re-export it, so Combobox's size did not change.
- **Parts.** Dialog's Trigger, Title, Description and Close, and a Popup
  of its own; its own Root, Input, List, Group, GroupLabel, Item and Status.
  Left out: an **Empty** part, since a Status whose function returns text
  for no items says it; a **Separator**, since `separator` is not an
  allowed child of a `listbox` (WAI-ARIA 1.2), and groups and CSS spacing
  do its work; an **ItemIndicator**, since there is no value. Group and
  GroupLabel are copies of Combobox's, since the palette may import only
  Dialog (PLAN.md section 6, rule 4); a fix to one belongs in both.
- **The Input** is an `<input type="text" role="combobox">` with
  `aria-autocomplete="list"`, `aria-expanded="true"` that never changes,
  `aria-controls` naming the List and `aria-activedescendant` naming the
  active item while the list is live. Not a plain textbox: screen readers
  announce a change of `aria-activedescendant` reliably on a combobox. The
  pattern's popup opens and closes; here the dialog does, and the list is
  always shown inside it, so `aria-expanded` stays `"true"`.
  `autocomplete="off"` keeps the browser's suggestions from covering the
  list; the consumer's wins. It is named by the consumer's `aria-label`:
  there is no Label part. Its `value` binds to a draft of the text, written
  on each edit, as Combobox's does (`src/combobox/README.md`, "The input's
  `value` binds to a draft").
- **The Status** works as Combobox's: a `<div role="status">`, a polite
  live region, whose children are a function of the number of items,
  `(count) => …`, shown while the list is live and called always; Menhir
  writes no text. Its announcement is unverified, as Combobox's is (#245).
- **The dialog is named by the Title**, following Dialog's rule; the
  examples use a visually hidden Title.
- **Activating an item** (GLOSSARY.md, "Activate"): a click on an Item
  calls its `onClick`, and Enter in the Input clicks the active Item, so an
  Item rendered as a link follows itself. The palette then closes with
  `onOpenChange(false, { reason: "item-press", event })`, the click as its
  event; inline, nothing closes. Enter is cancelled while an item is
  active, so a form around an inline palette is not submitted.
- **Keeping it open**, for an item that opens a page of further commands:
  the consumer controls `open` and keeps it on the `item-press` close.
  There is no new prop (PLAN.md section 8, the docs page's "Pages of
  commands").
- **The active item**: the first item becomes active when the list turns
  live, as the palette opens or the Root mounts inline, and whenever the
  items change, as filtering does, so typing then Enter runs the top
  result. Combobox leaves out automatic selection, since a screen reader
  would read an option on every key and Tab or blur would pick an item the
  user never chose; here there is no value to pick by mistake, the dialog
  keeps Tab inside it, and the top result is the one to run. The pointer
  moving onto an item makes it active, and Down and Up move, wrapping, since
  Home, End, Left and Right belong to the text, as in Combobox. The first
  item is derived, not written to the list: each **round** of the list,
  from when it turns live and from each change of its items, starts on its
  first item, and the list's own active item counts from the user's first
  key or pointer move in the round. Written by an effect as the round
  started, the first build made the Input and the first item run twice per
  opening and per filtering, which Solid reports as `EFFECT_RELAY_TEAR`
  (found by the docs site's recipe tests), as Select found
  (`src/select/README.md`, "Whenever the list opens"). An effect still
  scrolls the first item into view as a round starts, once the Popup is
  shown or while focus is in the Input inline, since a scroll writes no
  signal.
- **What list navigation gained** (`floating/list-navigation/README.md`):
  `move(item, quietly)` makes an item active as the pointer does, without
  focus or scrolling, which the palette uses for the pointer and to hand
  the round's first item to the list before a key moves from it; and a
  list with `open` left out, always shown, no longer focuses or scrolls its
  active item as it mounts. The first build scrolled the page to an inline
  palette's first item as it mounted.
- **Escape** closes the palette in one press, text or not: the native
  `<dialog>` cancel, which the Input leaves alone. Inline, it does nothing.
- **The input text**: `inputValue`, `defaultInputValue` and
  `onInputValueChange(text, { reason, event })` on the Root, as Combobox's.
  The reasons: `input-change` (the user typed) and `close` (below).
  **Once the palette has closed, the text is emptied** (`close`, with the
  `<dialog>`'s `close` event, after its exit animation), so the next
  opening starts from the whole list: an uncontrolled palette empties it,
  a controlled one is asked. #294 decided the text resets "on each
  opening"; the build moved it to the close, which has an event to report
  where a controlled `open` changed from outside has none, and keeps
  `defaultInputValue` for the first opening. The list is hidden by then,
  so nothing is seen to change either way.
- **Disabled items**: `aria-disabled="true"` and `data-disabled`. The keys
  and the pointer still reach them, as in Combobox. A click and Enter do
  nothing: `onClick` is not called, a link does not follow itself, and the
  palette stays open.
- **A press on the List keeps focus in the Input**: the List cancels its
  `mousedown`, as Combobox's Popup does, since an item takes no focus.
- **Filtering is the consumer's**, with `includesText`, as Combobox's
  (`src/combobox/README.md`, "Filtering is the consumer's"). Items that
  leave the list leave list navigation. Items that load come from an async
  computation under `<Loading>`, as Combobox's (`Combobox.async.test.tsx`).
- **Examples, not features**: the Ctrl+K or Command+K shortcut, which the
  app binds and which opens the palette through a controlled `open`, with
  `aria-keyshortcuts="Control+K Meta+K"` on the Trigger; shortcuts shown
  on items, which are text and styling, with `aria-keyshortcuts` on an
  Item only describing it (Menhir binds no key of an Item's); pages of
  commands, with Backspace in an empty input going back; results that load
  under `<Loading>`.

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks every part of its own
that renders an element against the part conventions. "A" marks a case a
WAI-ARIA pattern requires, "C" a case that runs only in Chromium
(`it.skipIf(isJSDOM)`): jsdom has no `showModal()`, no layout and no real
input. In jsdom an opened dialog gets `open` from a stub
(`test/dialog/stubDialog.ts`). The re-exported parts and Dialog's Popup
code are Dialog's, tested in `src/dialog`; `CommandPalette.test.tsx` checks
that the namespace wires them up.

`CommandPalette.test.tsx`

- The Trigger opens it and Close closes it, reporting `trigger-press` and `close-press`; every Dialog part carries `data-open` or `data-closed`
- Inline, without a Popup: the first item is active once mounted, the Status shows its text, and a click on an item calls its `onClick`, with nothing to close
- An inline palette below the fold makes its first item active without scrolling the page (C)
- A part outside `CommandPalette.Root` throws an error that names it; a re-exported Dialog part names `Dialog.Root`

`root/CommandPaletteRoot.test.tsx`

- Renders no element of its own: its children are rendered in its place
- Closed by default; `defaultOpen` starts open; controlled `open` only asks, and follows a change from outside
- `defaultInputValue` is the text at first; typing calls `onInputValueChange` with the text and `input-change`
- Controlled `inputValue`: typing only asks, and the input keeps the controlled text
- Once closed, the text is emptied, reporting `close` with the `close` event; a controlled text is asked; an empty text reports nothing
- The first item is named as the palette opens and as the items change, with no value relayed through an effect (no `EFFECT_RELAY_TEAR`)

`popup/CommandPalettePopup.test.tsx`

- Renders a `<dialog>`, closed until opened
- Opened, it is modal and named by its Title (A, C)
- Focus moves to the Input as it opens, not to the first focusable element; `initialFocus` wins (A, C)
- An `initialFocus` of `null` leaves focus to the browser, as on Dialog, and `undefined` moves it to the Input (A, C)
- Escape closes it in one press, with text in the Input, reporting `escape-key` (A, C)
- Focus returns to the Trigger once closed (A, C)
- A press on the backdrop closes it, reporting `outside-press` (C)
- With a Popup, the list is live only while open: no item active and the Status empty while closed
- `render` with a `<dialog>` keeps its behaviour
- Throws a descriptive error outside `CommandPalette.Root`

`input/CommandPaletteInput.test.tsx`

- Renders an `<input type="text">` with the `combobox` role, `aria-autocomplete="list"`, `aria-expanded="true"`, `aria-controls` naming the List and `autocomplete="off"`; the consumer's `autocomplete` wins (A)
- `aria-expanded` stays `"true"` whether the palette is open or closed
- Named by the consumer's `aria-label` (A)
- The first item is active, named in `aria-activedescendant`, once the palette opens (A)
- Down and Up move the active item, wrapping; focus stays in the Input (A)
- Home, End, Left and Right are not taken from the text (A)
- Typing that filters the items makes the first of them active
- Typing that leaves the same items keeps the active item
- Enter clicks the active item: its `onClick` runs, the palette closes reporting `item-press`, and the key is cancelled (A)
- Enter on an empty list does nothing and is not cancelled
- A key down while an input method composes does nothing
- Throws a descriptive error outside `CommandPalette.Root`

`list/CommandPaletteList.test.tsx`

- Renders a `<div role="listbox">` with the Root's `id`, named by the consumer's `aria-label` (A)
- A press on it keeps focus in the Input (C)
- Throws a descriptive error outside `CommandPalette.Root`

`item/CommandPaletteItem.test.tsx`

- Renders a `<div role="option">` with an `id`, the consumer's if given, and `aria-selected="true"` only while active (A)
- The active item has `data-active`, only while the list is live
- The pointer moving onto an item makes it active (C)
- The active item is scrolled into view in a list that scrolls (A, C)
- A click calls its `onClick` and closes the palette, reporting `item-press` with the click (A)
- Rendered as a link, Enter follows it (C)
- `aria-keyshortcuts` passes through, and no key runs it
- A disabled item has `aria-disabled` and `data-disabled`, is reached by the keys, and a click or Enter calls no `onClick`, follows no link and leaves the palette open
- Items the consumer filters out leave the list: the keys skip them
- Throws a descriptive error outside `CommandPalette.Root`

`group/CommandPaletteGroup.test.tsx`

- Renders a `<div role="group">` named by its `CommandPalette.GroupLabel`; the consumer's `aria-labelledby` wins (A)
- The keys move through the items of groups in document order, and the first item of the first group is active
- The GroupLabel throws a descriptive error outside a Group

`status/CommandPaletteStatus.test.tsx`

- Renders a `<div role="status">`, empty while the palette is closed
- While open, shows what its function returns for the number of items, and follows filtering, down to an empty list
- Throws a descriptive error outside `CommandPalette.Root`

`CommandPalette.async.test.tsx`, items from an async computation

- `<Loading>` shows its fallback until the first answer lands, then the first item is active and Enter runs it
- A new query keeps the input's text current while its answer is in flight, and the first new item is active once it lands

`core/includesText.test.ts`

- Whether a text contains a query, case and accents ignored; an empty query matches everything

`test/command-palette/CommandPalette.hydrate.test.tsx`

- The server HTML of a closed palette has the Trigger, a closed `<dialog>` with `data-closed`, the Input with `role="combobox"`, `aria-expanded="true"` and `aria-controls` naming the List, the items with ids, and no item active (PLAN.md section 10)
- Hydration adopts the server's elements without warnings, and an inline palette's first item is active
- After hydration the Trigger opens it, typing filters, and Enter runs the top command and closes it (C)

`test/bundle-size`

- `popupModules.test.ts`: `menhir/command-palette` bundles no `@floating-ui/*`, positioning, hover, typeahead or roving list
- `pairSize.test.ts`: Command Palette with Dialog costs at most its margin over Dialog alone

`website/src/Home.test.tsx`

- The home page's Command Palette opens from its Trigger, filters as one types, runs the top command on Enter, closes, and links to its page

`website/src/examples/command-palette/`, the docs page's recipes

- Opened with Ctrl+K: Control+K or Command+K opens it and closes it again, cancelling the browser's; other keys are left alone; no diagnostics
- Pages of commands: an item that opens a page keeps the palette open on it with no text, Backspace in the empty Input goes back, and a command of a page runs and closes it; no diagnostics

`website/src/BundleSize.test.tsx`

- The comparison's notes say the libraries without a command palette are measured by their dialog module and the module of a filtered list: Base UI's autocomplete, Kobalte's combobox

## Left out

| Left out                                                   | Reason                                                                                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Fuzzy matching and ranking by how well an item matches     | Filtering is the consumer's ("Decisions"); a ranking is a sort of the consumer's array, as the docs page's description says                 |
| Recently used commands                                     | The app's state: a group the consumer renders first from its own list                                                                       |
| Virtualised lists                                          | Items register from the document, and filtering keeps the list short, as Combobox's                                                         |
| An Empty part, a Separator, an ItemIndicator               | "Decisions", "Parts"                                                                                                                        |
| A Label part                                               | The Input is named by the consumer's `aria-label`, the dialog by its Title                                                                  |
| Binding the shortcut that opens it, or an item's shortcut  | The app owns its shortcuts and decides when a focused field keeps the keys; the docs page binds Ctrl+K and Command+K in an example          |
| A prop that keeps the palette open after an item           | A controlled `open` does it (PLAN.md section 8); if the pages example read badly, an opt-out on the Item would come back to the issue first |
| PageUp and PageDown                                        | Not in the combobox pattern for an editable combobox, where the list is short once filtered                                                 |
| Development messages of the re-exported parts that name it | They are in Dialog's shared code, which #294 left unchanged                                                                                 |
| Cases of the re-exported parts and Dialog's Popup code     | They are Dialog's, tested in `src/dialog` (the Tab wrap, the scroll lock, nesting, a refused Escape, `returnFocus`)                         |
| Firefox and WebKit                                         | Tests run in Chromium (PLAN.md section 5), as for Combobox                                                                                  |

## Browsers and screen readers

Tried in Chromium (Playwright's headless build, through the test suite).
VoiceOver with Chrome on macOS is to be tried by hand (#294, "Records"),
with the checks listed in #307:

- [ ] VoiceOver with Chrome on macOS: not yet tried. What it announces for
      the active item and the Status is unverified, as for Combobox (#245).

## Size

Measured as `test/bundle-size` measures an entry point: an app that uses
every part and `includesText`, Rolldown, minified, gzipped, Solid left out.

The budget, 7 kB, was set on 2026-12-05 before the behaviour, from the
estimate of 6 to 6.5 kB: Dialog, the active-descendant list and
`includesText` measured 4,372 B together ("Decisions"), and the parts of
its own add the rest.

| Measured on 2026-12-05                                    | Size    |
| --------------------------------------------------------- | ------- |
| `menhir/command-palette`                                  | 5,468 B |
| Dialog alone, as `pairSize.test.ts` measures it           | 3,550 B |
| Dialog and Command Palette together                       | 5,528 B |
| The difference, against a margin of 2,400 B (`layers.ts`) | 1,978 B |

Dialog's code did not change (3,540 B as an entry point now; the
3,546 B in "Decisions" was the same code, which gzip measured a few bytes
apart), nor did
Combobox (11,671 B), whose `includesText` moved to `core`. The list
navigation files grew by 4 to 5 B (`floating/list-navigation/README.md`).
The first build, which wrote the first item in an effect ("The active
item"), measured 5,358 B.

The comparison on the docs site measures, for the libraries that have no
command palette, their dialog module and their module for a list filtered
as one types, imported together
(`test/bundle-size/comparison.ts`): Base UI's dialog and autocomplete,
51,903 B, and Kobalte's dialog and combobox, 30,012 B, on 2026-12-05.
