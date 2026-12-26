# menhir

## 0.1.47

### Patch Changes

- 0daed34: Form: an edit in a control with no error from `errors` no longer re-runs every Field in the form.

## 0.1.46

### Patch Changes

- f1f5796: Fix `Sortable.Item` logging a `STRICT_READ_UNTRACKED` warning in development when it is `disabled` and its `value` is reactive.

## 0.1.45

### Patch Changes

- 92f8530: Add Sortable (`menhir/sortable`): a list whose items the user puts in another order, with drag and drop by mouse, pen or touch, with the keyboard, or with a press on an item's Handle and one on the item whose place it takes. Render an Item for each `value` and set the new order in `onValueChange`, which is called once, on the drop. The stylesheet moves the items by `--sortable-y` or `--sortable-x`. Each step is announced to screen readers, in your words with `announce`, and the list or the page scrolls when an item is dragged near its edge.

## 0.1.44

### Patch Changes

- 114f648: In the styling skill's Bootstrap look, Prompt Input's Attach and Speech buttons are styled as Bootstrap's .input-group-text, with the text field's border colour and focus ring, so the input group reads as one control. Its example and the shadcn look's example keep a set width instead of growing with each word of a reply.

## 0.1.43

### Patch Changes

- 1c8edd3: The styling skill's shadcn and Bootstrap looks now have Prompt Input as a component to install with the shadcn CLI from menhir-ui.com, with its attachments: Submit, Stop, Attach and Speech render through the look's Button, in a box in the shadcn look and an input group in the Bootstrap look. The shadcn look's Button gains the `icon-sm` and `icon-xs` sizes, and sets its radius in `[:where(&)]`, so a class such as `rounded-full` overrides it.

## 0.1.42

### Patch Changes

- eb0246b: Prompt Input takes attachments: files a person picks with the new Attach part, pastes or drops on the Root, shown by Attachments, Attachment and AttachmentRemove with image previews and announcements, limited by accept, maxSize and maxFiles, and sent as onSubmit's files. onSubmit now receives { text, files }; an app without the attachment parts bundles none of them

## 0.1.41

### Patch Changes

- 6111419: Add Prompt Input, menhir/prompt-input: a multi-line field that sends a message to an assistant on Enter, stops a reply while it is written, recalls earlier prompts with the arrow keys, and has a toggle button for the app's speech

## 0.1.40

### Patch Changes

- 2acbd0d: The styling skill's shadcn and Bootstrap looks now have Tabs as a component to install with the shadcn CLI from menhir-ui.com: in the Bootstrap look the selected tab joins its panel in the background's colour.
- 4793b1d: The styling skill's shadcn and Bootstrap looks now have Badge as a component to install with the shadcn CLI from menhir-ui.com: a <span> with the look's variants as a variant prop, in place of the Bootstrap look's shared badge.module.css.
- 7248ebf: The styling skill's shadcn and Bootstrap looks now have Menu as a component to install with the shadcn CLI from menhir-ui.com: its Trigger renders through the look's Button, its checkbox and radio items add their indicator, and its submenu trigger its chevron.
- 2790cfb: The styling skill's shadcn and Bootstrap looks now have Field as a component to install with the shadcn CLI from menhir-ui.com: its Control is Menhir's Input, styled as the look's text field, and a `render` replaces it with another control, which keeps its own look.
- 67e6b53: The styling skill's shadcn and Bootstrap looks now have Dialog as a component to install with the shadcn CLI from menhir-ui.com: its Trigger and Close render through the look's Button, and its Popup adds the close button in its corner.
- 2d6fbd9: The styling skill's shadcn and Bootstrap looks now have Select as a component to install with the shadcn CLI from menhir-ui.com: its Trigger adds the chevron, its items add the check of the selected one, and the Trigger joins the look's Field as its Control.
- 2901e5e: The styling skill's shadcn and Bootstrap looks now have Popover as a component to install with the shadcn CLI from menhir-ui.com: its Trigger and Close render through the look's Button, and in the Bootstrap look its Popup adds the arrow.

## 0.1.39

### Patch Changes

- 55e3f9a: The styling skill's Bootstrap look now has Switch and Button as components to install with the shadcn CLI from menhir-ui.com, and its shared `button.module.css` is the Button component's. The package's description and keywords now name the styled components too.
- 04ab46a: The styling skill's shadcn look now has Switch and Button as components to install with the shadcn CLI from menhir-ui.com, and tells agents to use a look's components before its recipes.
- 5194d71: The styling skill's looks now declare the light `color-scheme` in their setup, beside the dark one. Without it, a production build for browsers that lack `light-dark()`, Vite's default, lost the look's light colours.

## 0.1.38

### Patch Changes

- 88edffa: The package's `LICENSE` is now the MIT text alone. The notices for the styling skill's shadcn and Bootstrap looks moved to a new `NOTICE` file in the package.

## 0.1.37

### Patch Changes

- 0c4bf3c: Fix `Toast.swipe` throwing "Context can only be accessed under a reactive root" when a `Toast.Root` is created inside a held transition, such as a Toaster that mounts with a toast already up while a route loads.

## 0.1.36

### Patch Changes

- 8654f30: Add Command Palette (`menhir/command-palette`): a search field over a list of commands, filtered as you type, where a click or Enter runs the active command. Inside `CommandPalette.Popup` it is a modal Dialog that closes with the reason `"item-press"` once a command runs; without a Popup it sits on the page. The first command is active as it opens and whenever the commands change. Its Root renders Dialog's Root, and Trigger, Title, Description and Close are Dialog's parts. The Root takes `inputValue`, `defaultInputValue` and `onInputValueChange`; the text is emptied once the palette has closed. `includesText` is exported from `menhir/command-palette` too, and is unchanged in `menhir/combobox`, `menhir/autocomplete` and `menhir/multi-combobox`.

## 0.1.35

### Patch Changes

- 44bd814: Add Drawer (`menhir/drawer`): a modal panel at an edge of the screen, from `side` (`top`, `right`, `bottom`, `left`, `start` or `end`), that is swiped away toward that edge by mouse, pen or touch, past `swipeThreshold` or with a flick, reporting the reason `"swipe"`. It is a Dialog whose Popup takes the side and the swipe: Root, Trigger, Title, Description and Close are Dialog's parts. A drag that starts in a text field, editable content, selected text or content that scrolls stays with it. `Toast.swipe` now also closes a toast on a flick, and only the primary pointer starts a swipe.

## 0.1.34

### Patch Changes

- ae43d28: Add Date Picker (`menhir/date-picker`): a field to type a date in, read in your locale's numeric order or as an ISO date, beside a popup that holds a Calendar from `menhir/calendar`, which takes the Date Picker's date, `min`, `max`, `isDateUnavailable` and locale. A hidden date input gives the form the ISO date, with `required`, `min` and `max`. Calendar now reads these from a Date Picker around it, and renders no hidden input there.

## 0.1.33

### Patch Changes

- 82c1ac0: Add Calendar (`menhir/calendar`): a month of days shown as a grid to pick a date from, by pointer or with the WAI-ARIA date picker's keys. The value is an ISO date string, such as `"2026-12-04"`; the month shown is state of its own; month and weekday names come from `Intl.DateTimeFormat` in the locale you pass; and a hidden date input gives the form the date, with `required`, `min` and `max`.

## 0.1.32

### Patch Changes

- e36091c: The styling skill's shadcn and Bootstrap looks style Tooltip, Preview Card, Progress, Meter, Avatar and Separator, and name every other component in a recipe; the Bootstrap look says how its declarations become Tailwind classes.
- 490cb88: The styling skill's shadcn and Bootstrap looks style a Field's label, description and error, the invalid state, Radio, Slider, Number Field and OTP Field, with worked examples of Field and Slider.

## 0.1.31

### Patch Changes

- d3871cc: The styling skill's looks say that a native scroller that repeats on a page, such as code blocks, takes `role="group"` with its name instead of `role="region"`, so that each is not a landmark.

## 0.1.30

### Patch Changes

- b056201: The styling skill now shows how to style a Collapsible or Accordion Panel that collapses only on narrow screens: `hidden={false}`, with the app's CSS hiding it on `data-closed` below the breakpoint.
- f67421f: The styling skill, and the AGENTS.md line the docs suggest for it, now send an agent there only for an app with no styles yet or for a look you ask for. In an app that already has styles, the agent styles a component from its page, to match them.

## 0.1.29

### Patch Changes

- 0d42751: The styling skill's shadcn and Bootstrap looks have a recipe for list popups (Menu, Context Menu, Menubar, Navigation Menu, Select, Combobox, Autocomplete and Multi Combobox) and worked examples of Menu and Select.

## 0.1.28

### Patch Changes

- 69291f3: The styling skill has a second look, the Bootstrap look: Bootstrap 5.3's default theme in plain CSS, with a CSS module for each component, worked examples of Switch, Dialog, Tabs and Popover, and Tailwind names for its tokens.

## 0.1.27

### Patch Changes

- 2b2d03a: The styling skill's shadcn look has a badge recipe, with its variants as classes: a badge is a styled `<span>`, not a component.

## 0.1.26

### Patch Changes

- 4f5d700: Components no longer fail with "React is not defined" when rendered on the server under `@cloudflare/vite-plugin`, or any setup that pre-bundles the server's dependencies. No `optimizeDeps.exclude` is needed for `menhir`

## 0.1.25

### Patch Changes

- 7179c2b: A part no longer logs Solid's `STRICT_READ_UNTRACKED` warning in development when its props are spread from an expression, such as `<Select.Trigger {...omit(props, "class")} />`

## 0.1.24

### Patch Changes

- 100685a: The package description on npm now says "UI components and primitives", so a search for SolidJS UI components finds it

## 0.1.23

### Patch Changes

- df70263: Add Toolbar (menhir/toolbar): a row of controls that is one tab stop, with arrow keys between them. Toggles, a Toggle Group's items, a Menu's or a Select's Trigger and Input join it through render and keep their own keys; disabled items stay focusable.
- 9c69636: Add Toast (menhir/toast): short messages at an edge of the screen that stack and leave by themselves. The app makes the list with createToastManager() and adds to it from anywhere; the Region is a polite live region in the top layer that stays usable above an open modal dialog. Timers pause on hover, focus and while the page is hidden; swipe to dismiss (Toast.swipe) and a stack's heights (Toast.measure) are refs an app without them does not bundle.

## 0.1.22

### Patch Changes

- b0a9904: Add Scroll Area (`menhir/scroll-area`): a native scroller with scrollbars of your own, which you style, while wheel, touch and keyboard scrolling stay the browser's.

## 0.1.21

### Patch Changes

- 77a9672: Add menhir/multi-combobox: an input that selects several values out of a list, each shown as a removable chip, with Backspace and the arrow keys between the chips and the input, and one form entry per value.

## 0.1.20

### Patch Changes

- 7f1a4ee: Add Preview Card (menhir/preview-card): a card that previews where a link leads, opened by hovering the link or by keyboard focus on it after a delay.

## 0.1.19

### Patch Changes

- 2074fe1: Add Avatar (`menhir/avatar`): a person's picture with a fallback such as initials while it loads and when it fails. The picture is a native `<img>` in the server HTML, its loading status is on every part as `data-*` and reported by `onLoadingStatusChange`, and a picture that loaded or failed before hydration is read once mounted.

## 0.1.18

### Patch Changes

- 7bff3e3: Add OTP Field (`menhir/otp-field`): a one-time code shown as a box per character, drawn from one real input with `autocomplete="one-time-code"`, so the phone's fill from a message, a paste and the form's validation are the browser's.

## 0.1.17

### Patch Changes

- a7587c4: Add a second skill for coding agents, `skills/menhir`, for wiring components into an app: entry points and parts, controlled and uncontrolled state, forms and Field. Point your agent at `node_modules/menhir/skills/menhir/SKILL.md`.

## 0.1.16

### Patch Changes

- 3552e0c: Context Menu: a press in the area, or on the element it opened from, while the menu is open now closes it as `outside-press`, not `trigger-press`.

## 0.1.15

### Patch Changes

- fda07e6: A form reset by a real press of a reset button now leaves Switch, Checkbox, Radio, Checkbox Group, Select, Combobox, Autocomplete and Field in step with what they show and submit, and every form control, and Form's errors, stay as they are when another listener cancels the reset.

## 0.1.14

### Patch Changes

- 88f2fc8: Add Slider (`menhir/slider`): a thumb dragged along a track or moved with the arrow keys, Page Up, Page Down, Home and End, on a visually hidden native `<input type="range">` that the form receives, with `onValueCommit` once a drag or key ends, and placed by your CSS with the `--slider` property.

## 0.1.13

### Patch Changes

- 6a18cf8: Add Number Field (`menhir/number-field`): a text input for a number with Increment and Decrement buttons, formatted and parsed in the user's locale with `Intl.NumberFormat`, stepped by the arrow keys, Page Up, Page Down, Home and End, and submitted to the form as the plain number.

## 0.1.12

### Patch Changes

- 0f4011a: Add Radio (`menhir/radio`): radio buttons that hold one value, with `value`, `defaultValue` and `onValueChange` (`null` while none is checked), submitted under the group's `name` as a native radio group. A `<fieldset role="radiogroup">` named by its `<legend>`, one tab stop on the checked radio, arrow keys that move focus and check, `required` and `disabled` for the group, `disabled` for one radio, and an `Indicator` for the dot. It joins a Field as `Field.Control`'s `render`. Switch and Checkbox now share their hidden input with it, about 30 B more each on their own and less in an app that uses Radio too.

## 0.1.11

### Patch Changes

- 04dcbde: Add Checkbox Group (`menhir/checkbox-group`): checkboxes that hold one list of values, with `value`, `defaultValue` and `onValueChange`, submitted as one entry per checked box under the group's `name`. A `<fieldset>` named by its `<legend>`, `required` meaning at least one box, `disabled` for the group or one box, and an optional `Parent` checkbox that checks all, none, or shows that some are checked. It joins a Field as `Field.Control`'s `render`.

## 0.1.10

### Patch Changes

- f45abd9: Field: a submission or an event that leaves a field's validity as it was no longer re-runs its Errors and the control's aria-invalid.
- e96895c: Input: an Input that a form reset removes, such as a list row the app's onReset drops, no longer calls onValueChange and writes its row back.
- e96895c: Add Form, in menhir/form: a form that shows errors from a server or a schema in its Fields by name, blocks a submission while a control is invalid and focuses it, and holds no values. issuesToErrors, in menhir/form/standard-schema, turns a schema's issues into its errors.

## 0.1.9

### Patch Changes

- 30f0d5a: Add Input (`menhir/input`): a native text input with `value`, `defaultValue` and `onValueChange`, whose controlled value holds through a declined edit, a form reset and an input method's composition. It joins a Field as `Field.Control`'s `render`.

## 0.1.8

### Patch Changes

- 28c4818: Add Field (menhir/field): a form control's label, description and error message, with its validity from the browser or from outside, shown once the field is touched.

## 0.1.7

### Patch Changes

- a15c892: Add Autocomplete, menhir/autocomplete: a text input with suggestions, whose value is the text. It builds on Combobox, so an app that uses both pays for the shared parts once.

## 0.1.6

### Patch Changes

- f2be058: Add Select, as `menhir/select`: a button that shows one value out of a list and opens the list to change it, with a hidden input for forms.
- cab274e: Add Combobox (`menhir/combobox`): an input that picks one value out of a list you filter as the user types, with `includesText` for filtering, a hidden input for forms, and a Status for empty lists and screen readers.

## 0.1.5

### Patch Changes

- e6dc76e: Adds Menu (`menhir/menu`): a list of actions that a button opens, with Root, Trigger, Popup, Item, CheckboxItem, RadioGroup, RadioItem, ItemIndicator, Group, GroupLabel, Submenu and SubmenuTrigger parts. The arrow keys, Home, End and typing move through the items; Enter, Space or a click activates one and closes every menu, except that Space changes a checkbox or radio item and leaves the menu open; submenus open by Right Arrow, Enter, Space or the pointer resting on their trigger, and stay open while the pointer crosses to them. `onOpenChange` reports two new reasons, `"item-press"` and `"arrow-key"`.
- d1366e9: Adds Context Menu (`menhir/context-menu`): Menu's menu, opened from an area by the `contextmenu` event, with Root, Trigger and Popup parts of its own and Menu's items, groups and submenus. A right-click, a Ctrl+click on macOS or a long press on Android opens it at the pointer; Shift+F10 or the Menu key opens it below the focused element; a right-click while it is open moves it. `disabled` on the Trigger lets the browser's own menu show. An app that uses Menu too pays for the shared parts once.
- babcfc2: Add Menubar (`menhir/menubar`): a row of menus that is one tab stop, built on Menu's parts, where moving along the bar while one menu is open opens the next.

## 0.1.4

### Patch Changes

- 9b9bceb: Ship a styling skill for coding agents, in the package's `skills/menhir-styling` folder, with the shadcn look: tokens, recipes and worked examples for Switch, Dialog, Tabs and Popover.
- 0e79a64: Adds Navigation Menu (`menhir/navigation-menu`): a site's navigation, with Root (a `<nav>`), Item, Trigger, Panel and Link parts. A Panel opens on a press and when the pointer rests on its Trigger, moving along the bar opens the next at once, and Escape, focus leaving the `<nav>`, a press outside and a Link close it. Panels are in the page's flow, `hidden` while closed, so their links are in the server HTML. `onValueChange` reports two new reasons, `"focus-out"` and `"link-press"`.

## 0.1.3

### Patch Changes

- 747bbb2: Adds Tooltip (`menhir/tooltip`): a description of its trigger, on a `popover="manual"` element, shown on hover after a delay and at once on keyboard focus, with Root, Trigger, Popup, Arrow and Group parts. `onOpenChange` reports the new reason `"trigger-focus"`.
- 566dc2a: Adds Dialog (`menhir/dialog`): a modal dialog on a native `<dialog>`, with Root, Trigger, Popup, Title, Description and Close parts.
- cdee2a7: Adds Alert Dialog (`menhir/alert-dialog`): a modal dialog with the `alertdialog` role that a press on the backdrop does not close, built on Dialog's parts, so an app with both pays for them once.
- 157eda0: Adds Popover (`menhir/popover`): a non-modal popup placed against its trigger, on a `popover="auto"` element, with Root, Trigger, Popup, Arrow, Title, Description and Close parts.

## 0.1.2

### Patch Changes

- 289963c: menhir now depends on `@floating-ui/dom` 1.8, for the positioned popups to come. Installs download it; an app bundles it only through a popup that is positioned.

## 0.1.1

### Patch Changes

- c79ff31: README: links to the docs at menhir-ui.com, and install commands for npm, pnpm, bun and vp

## 0.1.0

### Minor Changes

- 1cdf5eb: Initial release
