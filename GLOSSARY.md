# Menhir

Unstyled and styled UI components for SolidJS 2.0: accessible primitives, the looks that style them, and the few utilities that keep a reader's display choices.

## Language

### Display choices

**Color scheme**:
The reader's choice of light, dark or system, where system follows the operating system's preference.
_Avoid_: Color mode, appearance, dark mode (as the name of the choice)

**Theme**:
A named set of colours out of the app's list, such as sepia or high contrast, whether it is light or dark.
_Avoid_: Palette, skin, color scheme

### Popups

**Popup**:
Content shown above the page while it is open, and gone again when it closes: a dialog, a popover, a tooltip, a preview card or a menu.
_Avoid_: Overlay, floating element, layer, portal

**Panel**:
Content in the page's flow that a Trigger shows and hides, `hidden` while closed: a Collapsible's, an Accordion's, a Navigation Menu's. Unlike a Popup, it is not in the top layer; the consumer's CSS places it.
_Avoid_: Content, dropdown, popup (for a Panel)

**Trigger**:
The element a popup or a Panel opens from: the button that opens a dialog or a menu, the area a context menu opens from, the item of a menubar that opens its menu, the item that opens a submenu, the button beside a combobox's input that opens its list, the element a tooltip describes, the link a preview card previews, or the button that shows a Collapsible's, an Accordion's or a Navigation Menu's Panel.
_Avoid_: Invoker, activator, toggle, opener

**Anchor**:
What a positioned popup is placed against, usually its trigger.
_Avoid_: Reference, reference element, target

**Arrow**:
The part of a positioned popup that points at the middle of its anchor, on the popup's edge that faces it.
_Avoid_: Caret, pointer, tip, beak

**Side**:
The edge of the anchor a positioned popup is placed against: top, right, bottom or left. Of a Drawer, the edge of the screen it is at and is swiped away toward: top, right, bottom, left, or start or end, the inline edges (#293).
_Avoid_: Placement (for the side alone), position, edge (for a drawer's side), anchor (for a drawer's side)

**Alignment**:
Where along its side a positioned popup sits against the anchor: start, center or end, following the writing direction.
_Avoid_: Placement (for the alignment alone), justify

**Modal**:
Of a popup: the rest of the page cannot be reached while it is open. A popup that is not modal leaves the page usable.
_Avoid_: Blocking; "a modal" as a noun for a dialog

**Backdrop**:
The layer that covers the rest of the page behind a modal popup. It is the browser's `::backdrop`, not a part.
_Avoid_: Overlay, scrim, underlay, mask

**Scroll lock**:
While a modal popup is open, the page behind it does not scroll.
_Avoid_: Body lock, scroll block, no-scroll

**Dismiss**:
To close a popup from outside it: Escape, an outside press, or another close request from the browser, such as the back gesture on Android.
_Avoid_: Hide (for a dismissal), cancel

**Outside press**:
A press outside a popup that dismisses it: on a dialog's backdrop, or anywhere outside a popover. It counts on release, and only if the press also started outside.
_Avoid_: Click outside, interact outside, pointer down outside

**Swipe**:
A drag by mouse, pen or touch that moves a Drawer or a toast toward an edge and closes it once let go past its threshold, or flicked toward the edge faster than about 0.5 px/ms (#207, #293). A press that moves 5 px or less is a click, not a swipe.
_Avoid_: Swipe to dismiss (as a name), drag to close, gesture (for this one)

**Drawer**:
A modal panel at an edge of the screen that is swiped away toward that edge, `menhir/drawer` (#293): a Dialog whose Popup takes a side and a swipe.
_Avoid_: Sheet, bottom sheet, side panel, off-canvas (words a description may use, since people search for them)

**Command palette**:
A search field over a list of commands, filtered as one types, where activating a command runs it, `menhir/command-palette` (#294): in a Dialog, or on the page without one. Its list is always shown while it is live, so it holds no open state of its own, and nothing is kept as a value.
_Avoid_: Command menu, quick open, spotlight, launcher, omnibox (words a description may use, since people search for them)

**Leaving**:
Of a popup: closed, but still shown while its exit animations run. It takes no focus and no press, and is hidden once they have ended.
_Avoid_: Exiting, unmounting, closing (for this phase)

**Hover delay**:
How long the pointer rests on a trigger before its popup opens (`delay`), or how long after it has left before the popup closes (`closeDelay`).
_Avoid_: Hover intent (for the delay alone), debounce

**Safe area**:
The space between where the pointer left a trigger and its popup, or the popup and its trigger, that the pointer may cross without the popup closing.
_Avoid_: Safe triangle, safe polygon, hover bridge

**Delay group**:
Triggers whose popups open at once, without the hover delay, while one of them is open or shortly after it closed, such as the tooltips of a toolbar.
_Avoid_: Tooltip provider, delay provider

**Tab stop**:
An element that Tab moves focus to. A radio group is one tab stop, however many radios it has.
_Avoid_: Tabbable (as a noun), focus stop

**Tab wrap**:
In a modal popup, Tab from the last tab stop moving to the first, and Shift+Tab from the first to the last, so focus stays inside.
_Avoid_: Focus trap, focus lock, focus loop

**Active item**:
The item of a list popup that the keyboard acts on: focused in a menu, or named in `aria-activedescendant` by a select's Trigger or a combobox's or a command palette's input, which keeps focus. It carries `data-active`, and none is active while the popup is closed. A command palette's first item is active whenever its list turns live or its items change.
_Avoid_: Highlighted item, current item, focused item (it may not have focus), selected item (a selection is a value)

**Submenu**:
A menu that an item of another menu opens: its Popup is the sibling right after that item, Escape closes it alone, and activating an item in it closes every menu.
_Avoid_: Nested menu, child menu, flyout, cascading menu

**Menubar**:
A row of menus that stays on screen, one tab stop, whose items each open a menu: once one is open, moving to another item opens that one. For an application's commands; links to a site's pages are a Navigation Menu.
_Avoid_: Menu bar, toolbar (a toolbar's items are controls, a menu button among them; a menubar's each open a menu), top menu

**Toolbar**:
A row of controls, such as the buttons above a text editor, that is one tab stop, with arrow keys between them, `menhir/toolbar` (#209). Its items are buttons, links and text fields; a control of another component, such as a Toggle Group's item or a Menu's Trigger, joins as an item's `render`.
_Avoid_: Button bar, action bar, menubar (a menubar's items each open a menu)

**Toast**:
A short message that appears at an edge of the screen, stacks with the others and leaves by itself, `menhir/toast` (#207). Code adds one to the app's list of toasts; nothing on the page opens it, so it is not a popup.
_Avoid_ as its name: Notification, snackbar (words a description may use, since people search for them), alert (an alert is a toast of high priority), banner

**Toast manager**:
The list of toasts an app makes with `createToastManager()` and hands to `Toast.Provider`: code anywhere adds, updates and removes toasts through it.
_Avoid_: Toaster, toast store, toast queue

**Region** (of toasts):
The element the toasts are in: a landmark, a polite live region and a `manual` popover in the top layer, which moves into an open modal dialog.
_Avoid_: Viewport, container, toaster

**Activate**:
To use an item of a menu, by a click, Enter or Space: it calls its `onClick` and closes every open menu. A command palette's item is activated by a click, or by Enter in its input while it is the active item, and the palette closes.
_Avoid_: Select (a selection is a value), choose, trigger (as a verb)

**Select** (the verb):
To make an item of a select or a combobox its value, by a click, Enter, Space or Tab on a select, a click or Enter on a combobox: the list closes. On a multi combobox a click or Enter adds the item to the values and the list stays open; selecting a selected item takes it out. Moving the active item selects nothing.
_Avoid_: Activate (a menu's), pick, choose, check (a checkbox item's)

**Selected item**:
The item whose `value` is the select's or the combobox's value, or one of a multi combobox's values. It carries `data-selected` and `aria-selected="true"`, and stays selected while the list is closed.
_Avoid_: Active item (the keys' position), current item, checked item

**Input value**:
The text in a combobox's input, apart from its value: what the user typed, or the selected item's label. A multi combobox's is only what the user typed, emptied once an item is selected. The form receives the value, not the text. An autocomplete has no input value apart from its value: its value is the text. A command palette's input value is only what the user typed, emptied once it has closed; it has no value.
_Avoid_: Query (the app's filter, which follows the text only while the user types), search term, input text

**Accept**:
To put a suggestion's `value` in an autocomplete's input, by a click or Enter: the list closes. It leaves no selected item, since an autocomplete's value is its text.
_Avoid_: Select (a combobox's, which sets a value apart from the text), pick, choose

**Base popup**:
The popup another popup builds on, whose parts it re-exports: Dialog is Alert Dialog's (#32), Drawer's (#293) and Command Palette's (#294), Menu is Context Menu's (#100) and Menubar's (#101), and Combobox is Autocomplete's (#104) and Multi Combobox's (#206). The only popup it may import (PLAN.md section 6, rule 4).
_Avoid_: Parent popup, super-component

### Popup parts

The parts every popup is built from, as `Dialog.Root`, `Dialog.Trigger` and so on (#31).

**Root**:
The part that holds a component's state and shares it with the other parts. A popup's Root holds whether it is open and renders no element. Navigation Menu's Root renders a `<nav>`: it is the landmark, and the boundary that focus leaving and a press outside are measured against.
_Avoid_: Provider, container, wrapper

**Popup** (the part):
The element the browser shows in the top layer: a `<dialog>` for a dialog, a `popover` element otherwise.
_Avoid_: Content, panel, positioner

**Title**:
The heading that names a popup, through the Popup's `aria-labelledby`.
_Avoid_: Label, heading, header

**Description**:
The text that says what a popup is for, through the Popup's `aria-describedby`.
_Avoid_: Body, subtitle

**Close**:
A button inside a popup that closes it.
_Avoid_: Dismiss button, cancel (as the part's name)

**Item**:
An entry of a list popup that the keys move through: a menu's action, checkbox or radio option, or a submenu's trigger, which does something when activated, a select's or a combobox's entry, which is selected, an autocomplete's suggestion, which is accepted, or a command palette's command, which is activated. A select's, a combobox's, an autocomplete's or a command palette's Item has the `option` role. Outside popups, one control of a group that holds one value: a Toggle Group's toggle button, a Checkbox Group's checkbox, a Radio's radio button; or one entry of a Sortable, an `<li>` that holds its Handle and whatever else the app puts in it.
_Avoid_: Option (as the part's name), entry, row, menu entry

**List** (the part):
The `listbox` that holds a combobox's or a command palette's items; around it, the Popup also holds a Status or a loading message.
_Avoid_: Listbox (as the part's name), options, menu

**Status** (the part):
A combobox's or a command palette's live region, which says the number of items in the app's words while the list is open (a command palette's, while live): a message for an empty list, or a count for a screen reader.
_Avoid_: Empty (it says more than that), live region (as the part's name), announcer

**Value** (the part):
The part inside a select's Trigger that shows the selected item's label, or a placeholder while none is selected; in a multi combobox, the part that renders a Chip for each value.
_Avoid_: Selected value, label, display value

**Chip** (the part):
One of a multi combobox's values, shown in its box beside the input, with a button that takes it out (ChipRemove). Backspace in the empty input and the arrow keys reach it; Backspace and Delete take it out.
_Avoid_: Tag, token, pill, badge

**Chips** (the part):
A multi combobox's box: the element around its chips and its input, which looks like the input and which its Popup is placed against.
_Avoid_: Control, field, container, tag list

### Forms

**Field**:
A form control together with its label, description and error message, and its validity (#141). It holds no value.
_Avoid_: Form control (for the whole), form item, form group

**Control** (the part):
The element the user fills in or changes inside a Field: an `<input>`, a `<textarea>`, a `<select>` or a Menhir control such as a Switch or a Select's Trigger.
_Avoid_: Input (for any control), widget

**Input** (the component):
A native text `<input>` whose value can be controlled, `menhir/input` (#142). It joins a Field as a Control, through `Field.Control`'s `render`.
_Avoid_: Text field (for the component), Input (for any control)

**Checkbox Group**:
Several checkboxes that hold one list of values, `menhir/checkbox-group` (#146): a `<fieldset>` around Items, each a Checkbox with a `value`, checked while the list has it. The form receives one entry per checked box under the group's name.
_Avoid_: Checkbox list, multi-checkbox, checkboxes (for the component)

**Parent checkbox**:
A checkbox over some of a Checkbox Group's boxes, its `Parent` part: checked while all of them are, mixed while some are. A click checks all, unchecks all, or brings back the combination checked when it was last mixed.
_Avoid_: Select all, master checkbox, tri-state checkbox (for the part)

**Radio**:
A group of radio buttons that holds one value, `menhir/radio` (#147): a `<fieldset role="radiogroup">` around Items, each a radio button with a `value`, checked while the group's value is its own. The form receives the checked value under the group's name.
_Avoid_: Radio group (as the component's name), RadioGroup, radio button (for the whole)

**Number Field**:
A text input for a number with buttons that step it, `menhir/number-field` (#149): the WAI-ARIA spinbutton, whose `Input` shows the number formatted for a locale and reads typed text back on blur and Enter, with `Increment` and `Decrement` buttons. The form receives the plain number from a hidden number input.
_Avoid_: Number input, spinner, stepper (for the component); spin button (for a part)

**Commit** (typed text):
Reading what the user typed into a Number Field's Input as its value, on blur or Enter; until then the text is kept as typed and the value as it was. Not each key.
_Avoid_: Parse (for the moment it happens), submit

**Slider**:
A value picked along a range by moving a thumb, `menhir/slider` (#148): the WAI-ARIA slider, whose `Thumb` holds a visually hidden native range input, placed by the consumer's CSS with `--slider` inside a `Track` that takes the pointer. The form receives the number from that input.
_Avoid_: Range (for the component; a range is two thumbs, left out), range input (for the component), scrubber

**Commit** (a slider's value):
The end of a change to a Slider: a drag released or canceled, a key released or focus leaving first, a form reset once taken. Overlapping changes, such as a key during a drag, commit once, when the last ends. `onValueCommit` and the input's `change` event mark it; `onValueChange` and `input` mark each step before it.
_Avoid_: Change end, release (for the moment it happens)

**OTP Field**:
A one-time code shown as a box per character, `menhir/otp-field` (#203): one real input with `autocomplete="one-time-code"`, invisible over its Slots, which draw its text, caret and selection. The form receives the code as one value.
_Avoid_: PIN input, OTP input, verification code input (for the component); an input per digit

**Slot** (the part):
One box of an OTP Field, at its `index` in the code: shows that character, and whether the box is in the Input's selection (`data-active`) or holds its caret (`data-caret`). Hidden from assistive technology.
_Avoid_: Cell, digit, box (for the part)

**Sortable**:
A list whose items the user puts in another order, by dragging, by keys or by single presses, `menhir/sortable` (#368). It is one column or one row; items do not move between lists.
_Avoid_: Reorderable list, draggable list, sortable list (words a description may use, since people search for them), drag and drop (one way of using it)

**Handle**:
The button that a Sortable's item is moved by.
_Avoid_: Grip (an icon), drag handle (it also takes presses and keys), trigger

**Pick up**:
To take a Sortable's item in hand, by a drag, a press on its Handle, or Enter or Space. While it is picked up it is shown where it would land, and the order has not changed. It ends in a drop, which changes the order, or in putting it back, which does not.
_Avoid_: Grab, lift, activate; cancel (for putting back)

**Prompt Input**:
A multi-line field where a person writes a message to an assistant and sends it, `menhir/prompt-input` (#350): a `<form>` whose Textarea is an Input as a `<textarea>`; Enter sends, Submit stops a reply while it is written, Up and Down recall earlier prompts, and Speech is a toggle button for the app's speech.
_Avoid_: Chat input, composer, message box (for the component)

**Prompt**:
The text a person sends to an assistant through a Prompt Input, the `text` of the message `onSubmit` receives, beside its `files`, the attachments. Earlier prompts, newest last, are its `history`.
_Avoid_: Message (for the text alone: a message is what is sent, text and files), query

**Status** (of a reply):
The app's state of an assistant's reply, a Prompt Input's controlled `status`: `ready` (none in progress), `streaming` (being written) or `stopping` (a stop asked for). While it is not `ready`, Submit is Stop and Enter sends nothing.
_Avoid_: Loading, busy, pending (for the state)

**Recall** (a prompt):
Bringing an earlier prompt of the history back into a Prompt Input's field with Up, or a later one with Down; past the newest, the empty draft comes back. Editing a recalled prompt makes it the draft.
_Avoid_: Undo, history navigation (for the action)

**Attachment**:
A file a person adds to a prompt, from Attach's file picker, by pasting or by dropping it on the Root, and sends with its text: one `File` of a Prompt Input's `files`, which is its own id, shown as an Attachment in the Attachments list (#351). A file the Root's `accept`, `maxSize` or `maxFiles` leaves out is turned down (`onFileReject`), not attached.
_Avoid_: Upload (the app uploads; an attachment is not uploaded yet), file chip

**Touched**:
A Field the user has been through: focus has left it, its control has changed, or a submission of its form was attempted. A form reset clears it. Its error shows only once it is touched.
_Avoid_: Visited, blurred, dirty (a changed value, which Field does not track)

**Error from outside**:
An error message or invalid state the app hands a Field, such as a server's answer or a schema's issue, beside the browser's constraint validation.
_Avoid_: Server error (for every such error), external validation

### Avatars

**Avatar**:
A person's picture, with a Fallback while it loads and when it fails, `menhir/avatar` (#204). The picture is a native `<img>`, named by its `alt`.
_Avoid_: User image, image (for the component)

**Loading status**:
Where an Avatar's picture has got: `idle` (no `src`), `loading`, `loaded` or `error`, on every part as `data-*` and reported by `onLoadingStatusChange`. A new `src` starts over at `loading`.
_Avoid_: State, load state

**Fallback** (the part):
What an Avatar shows in place of its picture, such as initials, until the picture has loaded. Named as the picture is, with `role="img"` and `aria-label`.
_Avoid_: Placeholder, initials (for the part)

### Scroll areas

**Scroll Area**:
A native scroller whose scrollbars are the page's own, `menhir/scroll-area` (#208). Scrolling stays the browser's; the component hides the system's scrollbars and draws a Scrollbar and Thumb for each axis.
_Avoid_: Scroll view, custom scrollbar (for the component), scroller (for the component)

**Viewport** (of a Scroll Area):
The element that scrolls: a plain scroller with `role="region"`, named by the consumer, and the tab stop while it overflows.
_Avoid_: Container, scroll container (for the part)

**Native scroller**:
An element that scrolls with `overflow: auto`, styled only by CSS such as `scrollbar-width` and `scrollbar-color`: the recipe to try before a Scroll Area.
_Avoid_: Plain scroll area, CSS scroll area

### Calendars

**Calendar**:
A month of days shown as a grid, from which a date is picked by pointer or by keys, `menhir/calendar` (#291): on the page, or inside a Date Picker. Its value is an ISO date.
_Avoid_: Date grid, month view (for the component); date picker (a field with a popup, #292)

**ISO date**:
A date as the HTML standard's date string, `YYYY-MM-DD`, such as `"2026-12-04"`: what `<input type="date">` gives the form, with no time and no time zone. A Calendar's value, and every date its parts are given. An ISO month, `YYYY-MM`, is the month shown.
_Avoid_: Date (for a `Date` object), date string (unqualified)

**Date Picker**:
A field that holds a date, typed in a text input or picked from a Calendar in a popup beside it, `menhir/date-picker` (#292). The app renders the Calendar inside its Popup; the Calendar reads the Date Picker's value and constraints from `core`. Its value is an ISO date.
_Avoid_: Date input, date field (a field of segments, left out); datepicker (one word)

**Month shown**:
The month a Calendar's grid shows, state of its own (`month`, `defaultMonth`, `onMonthChange`), apart from the value: Previous, Next and the keys change it without picking a date.
_Avoid_: Visible month, current month, page

**Focused day**:
The Day with the grid's one tab stop: the day the keys last moved to in the month shown, else the value, else today, else the month's first available day.
_Avoid_: Active day, highlighted day

**Unavailable** (a date):
A date the user cannot pick: before `min`, after `max`, or ruled out by `isDateUnavailable`. Its Day stays focusable, with `aria-disabled` and `data-disabled`.
_Avoid_: Disabled date, blocked date

**Day** (the part):
One cell of a Calendar's grid, the `<td role="gridcell">` that takes focus itself, named by its full date. Days of the months before and after are Days too, with `data-outside-month`.
_Avoid_: Cell, date button

### Styling

**Look**:
A complete visual style for Menhir's components, such as the shadcn look: tokens, recipes and its look components, shipped in the styling skill and on the website. An app has one look; a look can have several themes.
_Avoid_: Theme, style, skin, preset

**Token**:
A named value of a look, such as `primary` or `radius`, that every component in the look uses instead of a raw colour or size.
_Avoid_: Variable (for the named value), design token (in full)

**Recipe**:
A look's rule for one kind of part, such as its buttons, focus ring or popup surface, written as the classes that make it.
_Avoid_: Variant, pattern

**Look component**:
A component's parts styled in a look, or an element every look needs such as a button, in a file of the website (`website/src/looks/<look>/components/`) that an app copies or installs from the registry and then owns, such as the shadcn look's Switch. It is not an entry point of the package.
_Avoid_: Styled component, wrapper, recipe (recipes are the look's rules)

**Registry item**:
A look component, or a look's tokens, as the JSON the shadcn CLI installs from the website's registry (`/r/<look>/<x>.json`).
_Avoid_: Package, block

**Worked example**:
A look component with an example of its use, generated into the styling skill, for an agent to start from.
_Avoid_: Template, snippet, recipe (recipes are the look's rules)

**Badge**:
A small label on or beside something else, such as a status or a count: a styled `<span>`, a look component in each look, not an entry point of the package.
_Avoid_: Chip (a multi combobox's part), tag, pill
