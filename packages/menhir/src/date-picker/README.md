# Date Picker

A field that holds a date, typed in a text input or picked from a Calendar
in a popup beside it (#292). It follows the WAI-ARIA date picker combobox
example, with a non-modal popup, builds on no popup (`floating`'s
positioning and presence only), and imports nothing of Calendar: the app
renders `menhir/calendar` inside the Popup, and Calendar reads Date
Picker's context from `core`.

## Sources

In order of precedence (PLAN.md section 8).

| Source                                                                                                                                                                                                                                                                                                                                                                                                | Read       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1)                                                                                                                                                                                                                                                                                                                | 2026-12-04 |
| WAI-ARIA [date picker combobox example](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/) (page last updated 2025-08-12): an `<input role="combobox" aria-haspopup="dialog">` with `aria-expanded` and `aria-controls`; Down Arrow and Alt+Down Arrow open the popup on the input's date, else today; a button with `tabindex="-1"`; Escape returns focus to the input | 2026-12-04 |
| WAI-ARIA [date picker dialog example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/) (page last updated 2025-08-12): the same grid in a modal dialog opened by a button whose name changes to "Change Date, DATE_STRING" once a date is chosen; Space and Enter on a day both choose it and close the dialog                                                      | 2026-12-04 |
| HTML standard, [date state of `<input>`](<https://html.spec.whatwg.org/multipage/input.html#date-state-(type=date)>): the value an ISO date string, `min` and `max`, `rangeUnderflow` and `rangeOverflow`, `valueMissing` with `required`                                                                                                                                                             | 2026-12-04 |
| ECMA-402, [`Intl.DateTimeFormat`](https://tc39.es/ecma402/#datetimeformat-objects): `formatToParts` for the order of day, month and year, `{ day: "2-digit", month: "2-digit", year: "numeric" }`, `dateStyle: "full"`, `timeZone: "UTC"`                                                                                                                                                             | 2026-12-04 |
| Calendar (`src/calendar/README.md`, #291), Combobox's manual popover, Trigger and focus leaving (`src/combobox/README.md`), Number Field's text committed on blur and Enter and its hidden input (`src/number-field/README.md`)                                                                                                                                                                       | 2026-12-04 |
| Size: PLAN.md section 6                                                                                                                                                                                                                                                                                                                                                                               | 2026-12-04 |

## The platform first

What one `<input type="date">` does, checked on 2026-12-04: the browser's
own picker, the locale's order of day, month and year, typing by segment,
`min`, `max` and `step`, the ISO value in the form with the browser's
validation, and the system's picker on a phone. Calendar's docs page shows
it as a recipe for an app that needs nothing more.

What it cannot do, and apps ask for, which is why Date Picker exists:

1. **A popup the page styles.** The browser's picker takes no CSS.
2. **The page's locale rather than the browser's.** The order of day,
   month and year, and the picker's names, follow the browser's language,
   not the page's `lang`, so a German page in an English browser asks for
   `mm/dd/yyyy`.
3. **Unavailable dates beyond `min` and `max`**, such as weekends or booked
   days: the native picker offers every day in the range.
4. **The page's own Calendar**, with its look, its first day of the week
   and its marks.

On a phone the system's picker may serve better than any popup; the docs
page says so.

## Shape

```tsx
import { Calendar } from "menhir/calendar";
import { DatePicker } from "menhir/date-picker";

<label for="due">Due date</label>
<DatePicker.Root id="due" name="due" locale="en-US" min="2026-01-01">
  <DatePicker.Input />
  <DatePicker.Trigger label={(date) => (date ? `Change date, ${date}` : "Choose date")}>
    📅
  </DatePicker.Trigger>
  <DatePicker.Popup aria-label="Choose date">
    <Calendar.Root>
      <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
      <Calendar.Heading />
      <Calendar.Next aria-label="Next month">›</Calendar.Next>
      <Calendar.Grid>…</Calendar.Grid>
    </Calendar.Root>
  </DatePicker.Popup>
</DatePicker.Root>
```

- `DatePicker.Root` renders a `<div>` around the Input and the Trigger,
  which holds the value and whether the popup is open, then a visually
  hidden `<input type="date">` for the form.
- `DatePicker.Input` renders an `<input type="text" role="combobox"
aria-haspopup="dialog">`, where the date is typed.
- `DatePicker.Trigger` renders a `<button type="button" tabindex="-1">`
  that opens and closes the popup.
- `DatePicker.Popup` renders a `<div popover="manual" role="dialog"
aria-modal="false">` in the top layer, placed against the Input.
- A `Calendar.Root` inside the Popup is the grid the date is picked from.

### Decisions

#### Scope

- **Built, not a recipe**, for the four gaps above (#292). Calendar's docs
  page keeps the native input as the recipe for apps that need none of
  them.
- **Typed in one text input** that parses the locale's numeric format. A
  field of segments, day, month and year each a spinbutton, would be a
  component of its own (Date Field), larger, with several tab stops and
  uneven support from screen readers and phone keyboards; left out unless
  asked.
- **A non-modal popup anchored to the Input**, as the combobox example's
  shape, over the dialog example's modal dialog: typing and picking sit
  side by side, the Input stays usable while the popup is open, and the
  typed date moves the grid. The example's popup has `aria-modal="true"`
  and wraps Tab inside it; Date Picker's says `aria-modal="false"`, since
  nothing outside it is inert, and Tab leaves it, which closes it.
- **Builds on no popup** (`popupBases` does not change): `floating`'s
  positioning (`offset`, `flip`, `shift`) and presence, with a
  `popover="manual"` Popup in the top layer, as Combobox's (ADR 0006).
  Popover's `popover="auto"` would light-dismiss on a press in the Input,
  which is not its invoker, and it costs more (Size). No dismissal module:
  the popup closes on Escape and on focus leaving, from its own handlers.
- **Calendar is a child** the app renders inside the Popup, so an app with
  both pays for Calendar once and styles its parts the same in and out of
  a popup. Date Picker imports none of it; Calendar reads Date Picker's
  context from `core/datePickerContext.ts`, as Field reads Form's through
  `core/formContext.ts`. `childComponents` in `packages/menhir/layers.ts`
  measures the two as a pair.

#### Parts

- **Four parts: Root, Input, Trigger, Popup.** No Positioner, as Popover
  and Combobox have none: the Popup takes the placement props.
- **Root** renders a `<div>`, a hook for the Input and Trigger's box, and
  where a Field's `data-*` attributes land. It hands a Field's `id`,
  `aria-describedby` and `aria-invalid` to the Input, as Number Field's
  Root does, and generates the Input's `id` otherwise.
- **Input**: `role="combobox"`, `aria-haspopup="dialog"`, `aria-expanded`,
  `aria-controls` naming the Popup, `autocomplete="off"`. Its text is the
  `value` attribute, bound as `defaultValue` and written as a property only
  when the value changes, as Number Field's.
- **Trigger**: `tabindex="-1"`, as the combobox example's button and
  Combobox's Trigger, since the Input takes the keys; `aria-haspopup`,
  `aria-expanded`, `aria-controls`; a press keeps focus where it is
  (`mousedown` cancelled). `label: (date: string | null) => string` names
  it, given the chosen date with `dateStyle: "full"`, or `null`, as the
  dialog example's "Change Date, DATE_STRING". It has no text of its own,
  so an app without `label` gives an `aria-label` itself.
- **Popup**: `role="dialog"`, `aria-modal="false"`, `tabindex="-1"`, so a
  press on its text or padding focuses the popup rather than the page and
  does not close it; `id` generated by the Root. Its name is the app's
  (`aria-label` or `aria-labelledby`). Anchored to the Input; `anchor`
  changes that, as Combobox's Popup.

#### Opening and closing

- **Opening**: the Trigger, Down Arrow or Alt+Down Arrow in the Input open
  the popup and move focus to the chosen day; with none, to today; if
  today is unavailable, to the nearest available day within a year either
  way, inside `min` and `max`. Typing, focus and a press in the Input open
  nothing. Opening first commits the Input's text, so the chosen day is
  the typed one.
- **Picking a day** (a press, Enter or Space) sets the value, closes the
  popup and returns focus to the **Input**, however it was opened.
- **Escape** in the popup or the Input closes it, changes nothing, and
  returns focus to where it was opened from: the Trigger when it opened
  it, else the Input. The key is cancelled, so a dialog around the Date
  Picker stays open.
- **The Trigger while open** closes it, and focus returns as for Escape.
- **Focus leaving** both the Input and the Popup closes it and changes
  nothing; focus lost to another window closes nothing, as Combobox's.
- **Reasons** (PLAN.md section 8): `trigger-press`, `arrow-key`,
  `escape-key`, `focus-out`, and `item-press` for a pick.
- **Enter and Space both pick and close**; the combobox example's Space
  picks without closing. One rule for both keys, as Calendar decided.

#### Typing

- **The order** of day, month and year comes from
  `Intl.DateTimeFormat#formatToParts` for the locale; any run of
  characters that are not digits separates them; the year needs four
  digits, day and month one or two. The locale's own digits, such as
  Arabic-Indic, are read as well as ASCII. An ISO date, `2026-12-04`, is
  always accepted. The parser is Date Picker's own, `parse.ts`.
- **Committed on blur or Enter**, as Number Field's text: half-typed text
  is not a date, and rewriting it would move the caret. Enter then goes on,
  so a form submits. Once committed, the Input shows the date as `{ day:
"2-digit", month: "2-digit", year: "numeric" }` in the Gregorian
  calendar, which reads back as typed.
- **While the popup is open**, a typed date that parses moves Calendar's
  month and focused day to it, without setting the value or moving focus.
- **Text that does not parse** (`31/02/2026`, `hello`, `12/4/26`): the
  Input goes back to the value's text and the value is unchanged, as
  Number Field's. Empty text sets `null`.
- **Outside `min` and `max`**: the value is set, as the native input does,
  and the hidden input reports `rangeUnderflow` or `rangeOverflow`, which a
  Field shows.
- **Unavailable by `isDateUnavailable`**: the value is set, and the hidden
  input gets `setCustomValidity(unavailableMessage)`, with a generic English
  message when the app gives none.
- **No placeholder**: the docs example builds a format hint from the
  locale's order.

#### Value and props

- **The value is Calendar's**: an ISO date string, `value`, `defaultValue`
  and `onValueChange(value, { reason, event })`, `null` for none, with the
  reasons `item-press` (picked), `input-change` (typed, once committed) and
  `reset`.
- **`open`, `defaultOpen`, `onOpenChange(open, { reason, event })`.**
- **`min`, `max`, `isDateUnavailable`, `today`, `locale`,
  `firstDayOfWeek`, `disabled` and `readOnly`** are set once, on the Root,
  so typing and the grid agree; a Calendar inside takes them through the context, and its own
  give way, with a development warning. A date prop that is not an ISO
  date is ignored, with a development warning, as Calendar's.
- **`disabled`**: the Input, the Trigger and the hidden input are disabled,
  nothing opens, and nothing is submitted.
- **`readOnly`**: the Input is `readonly`, nothing opens, and the value is
  still submitted.

#### Form

- **Root renders a visually hidden `<input type="date">`** after its
  `<div>`, as Calendar and Number Field do, with the ISO value under
  `name`, and `min`, `max`, `required`, `disabled`, `readonly` and `form`.
  A user's change writes it and fires its native `input` and `change`, so a
  Field and a Form see it; a controlled Date Picker that declines is put
  back after the flush. When the browser blocks a submission, focus moves
  from it to the Input.
- **A form reset** goes back to `defaultValue` through the setter, with
  the reason `reset`.
- **In a Field** it joins as `Field.Control`'s `render`, as Number Field
  does: the Field's label and description name the Input.

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks each part against the
part conventions. Cases of focus, layout and real pointer input run in
Chromium only (`it.skipIf(isJSDOM)`).

`parse.test.ts`

- Reads day, month and year in the locale's order: `en-US` month first, `de-DE` and `en-GB` day first, `ja-JP` year first
- Any run of non-digits separates: `4.12.2026`, `04 / 12 / 2026`, `4-12-2026`
- An ISO date is always read, in any locale
- The locale's digits are read, and ASCII digits too, in `ar-EG`
- Refuses a day its month has not (`31/02/2026`), a two-digit year, two or four groups, and text with no digits; empty text is `null`
- The Input's format reads back as the same date in every locale tried

`root/DatePickerRoot.test.tsx`

- Renders a `<div>` around the Input and Trigger, then a visually hidden `<input type="date">`, hidden from assistive technology and the tab order
- Uncontrolled: starts at `defaultValue`, the Input showing it formatted; none without one
- Controlled: shows `value`, follows the app's changes, asks with the picked or typed date and stays put when declined; `null` is none
- Changes before async work that `onValueChange` starts settles
- Controlled open: follows `open`, asks with `onOpenChange` and its reason, and stays closed when declined
- Controlled open declined: typed text is not committed and focus stays in the Input
- `defaultOpen` opens the popup at first
- `disabled`: the Input, the Trigger and the hidden input disabled, `data-disabled` on every part, nothing opens
- `readOnly`: the Input `readonly`, `data-readonly` on every part, nothing opens, the value still submitted
- A date prop that is not an ISO date is ignored, with a warning in development
- Form: submits the ISO date under `name`, nothing while none is chosen; to the form named by `form`
- Form: a pick and a typed date fire native `input` and `change` on the hidden input
- Form: a controlled Date Picker that declines puts the hidden input back
- Form: `required` blocks a submission while none is chosen
- Form: `min` and `max` on the hidden input, so a typed date outside them is set and reported as `rangeUnderflow` or `rangeOverflow`
- Form: a typed date `isDateUnavailable` rules out is set, and the hidden input has `unavailableMessage` as its custom validity, or a generic message; a later available date clears it
- Form: when the browser blocks the submission, focus moves to the Input; Chromium only, since jsdom does not focus the invalid control
- Form: a reset goes back to `defaultValue` with the reason `reset`

`input/DatePickerInput.test.tsx`

- Renders an `<input type="text" role="combobox" aria-haspopup="dialog">` with `aria-expanded` and `aria-controls` naming the Popup, `autocomplete="off"`, and the Root's `id`
- Typed text is committed on blur and on Enter, with `input-change`, and shown in the locale's format afterwards
- Text that does not parse goes back to the value's text and changes nothing; empty text sets `null`
- Text the user did not edit is not read again
- Typing opens nothing; focus and a press open nothing
- Down Arrow and Alt+Down Arrow open the popup with `arrow-key`, then commit typed text once the open is accepted
- While open, a typed date that parses shows its month in the Calendar and makes it the focused day, without setting the value or moving focus
- Escape while open closes the popup with `escape-key` and keeps focus in the Input; while closed it is not cancelled
- Focus leaving the Input for an element outside the popup closes it with `focus-out`; Chromium only
- In a Field, the Field's label names the Input and its description describes it

`trigger/DatePickerTrigger.test.tsx`

- Renders a `<button type="button" tabindex="-1">` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` naming the Popup
- `label` names it with the chosen date in full, or `null` for none, and follows the value
- A press opens the popup with `trigger-press`; a second press closes it
- A press keeps focus where it is; Chromium only
- Disabled while the Root is; warns in development when `render` does not render a `<button>`; throws a descriptive error outside `DatePicker.Root`

`popup/DatePickerPopup.test.tsx`

- Renders a `<div popover="manual" role="dialog" aria-modal="false" tabindex="-1">` with the Root's id, shown while open and hidden while closed
- Placed below the Input, or against `anchor`; Chromium only
- Escape in the popup closes it with `escape-key`, is cancelled, and returns focus to the Input when a key opened it, to the Trigger when the Trigger did
- Focus leaving the popup for an element outside the Date Picker closes it with `focus-out`, and moving to the Input does not; Chromium only

`DatePicker.calendar.test.tsx`, a Calendar inside the Popup

- Opening focuses the chosen day; with none, today; if today is unavailable, the nearest available day; in its month
- Picking a day by press, Enter or Space sets the value with `item-press`, closes the popup with `item-press`, and focuses the Input, whether the Trigger or a key opened it
- An unavailable day cannot be picked
- The Calendar shows the Root's value as chosen, and takes `min`, `max`, `isDateUnavailable`, `today`, `locale`, `firstDayOfWeek`, `disabled` and `readOnly` from the Root; its own give way, with a warning in development
- The Calendar takes `disabled` and `readOnly` from the Root, as `data-disabled` and `data-readonly` on its parts
- The Calendar renders no hidden input, so the form gets the date once
- The Calendar has no `data-required`, its own `required` ignored; the Popup has the Root's
- The keys move through the grid and across months without closing the popup; Chromium only

`test/date-picker/DatePicker.hydrate.test.tsx`

- The server HTML closed with no value: the Input empty, the hidden input empty, the Popup hidden, ids linked
- The server HTML closed with a value: the Input's text, the hidden input's value, the Trigger's name
- Hydration adopts the server's elements without warnings; opening, picking and typing work afterwards, and the form gets the date

Outside `src`:

- `test/bundle-size/pairSize.test.ts`: Date Picker and Calendar together cost at most their margin over Calendar alone, and `menhir/date-picker` alone bundles no module of Calendar
- `test/bundle-size/fieldModules.test.ts`: `menhir/date-picker` bundles no module of `src/field`
- `test/bundle-size/popupModules.ts`: no focus, scroll lock, hover, dismissal, list navigation or typeahead
- `test/bundle-size/floating.test.ts`: Calendar alone bundles nothing of `floating`

## Left out

| Case                                                                        | Reason                                                                                                                                             |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| A range of two dates                                                        | A value of another type; Calendar left it to an entry point of its own, and a range picker would build on that                                     |
| Time of day                                                                 | A date has none; a time is a field of its own                                                                                                      |
| Presets, such as "Today"                                                    | Buttons the app adds, that set the value; the docs example shows "Today"                                                                           |
| A field of segments (Date Field)                                            | Larger, several tab stops, and uneven support from screen readers and phone keyboards (Decisions); a ticket of its own if asked                    |
| A placeholder or format hint                                                | Menhir writes no text, since it does not know the app's language; the docs example builds one from the locale's order                              |
| Two-digit years                                                             | A two-digit year has to guess its century; the year needs four digits                                                                              |
| Month names typed, such as `4 Dec 2026`                                     | Numeric dates only; the order and digits come from the locale                                                                                      |
| Calendars other than the Gregorian                                          | The ISO value is Gregorian, and the Input writes the Gregorian date so that it reads back                                                          |
| Tab kept inside the popup                                                   | A non-modal popup: Tab leaves it, which closes it                                                                                                  |
| Alt+Up Arrow closing the popup                                              | Not in the combobox date picker example's keys; Escape closes it                                                                                   |
| A press outside closing the popup when focus does not move                  | A press outside on something focusable moves focus, which closes it; a press on the page's background moves focus to the body, which closes it too |
| Switching between controlled and uncontrolled                               | Warned of by `createControllableSignal` in development, as for every control                                                                       |
| A form the Date Picker joins after it has settled, or a `form` that changes | The `reset` listener goes on the form the hidden input belongs to once it has settled, as Number Field's does                                      |

## Browsers and screen readers

Tried in Chromium (Playwright's headless build, through the test suite),
in `en-US`, `de-DE` and `ar-EG`. Not yet tried in Firefox or WebKit, on a
phone, or with a screen reader: the Input announced as a combobox with a
dialog popup, the Trigger's name with the chosen date, and the grid inside
the popup are still to be heard in VoiceOver, NVDA and JAWS (#295).

## Size

Measured as `test/bundle-size` measures an entry point: an app that uses
every part, Rolldown, minified, gzipped, Solid left out.
Measured on 2026-12-04.

| App                               | Size     | Budget  |
| --------------------------------- | -------- | ------- |
| `menhir/date-picker`              | 10,598 B | 11 kB   |
| `menhir/calendar`                 | 4,048 B  | 4.2 kB  |
| Calendar and Date Picker together | 12,718 B | (pair)  |
| `menhir/popover`, for comparison  | 9,621 B  | 11.5 kB |

Most of Date Picker is `floating`'s, about 7.4 kB by the modules' own
measurements (`src/floating/positioning/README.md`,
`src/floating/presence/README.md`): `createPosition.ts` with
`@floating-ui/dom`, 5,545 B; `offset`, `flip` and `shift`, 1,386 B more;
and `presence.ts`, 525 B, as in Popover and Combobox. The rest is
the four parts, the text parser (`parse.ts`), the hidden input's
validity, and the context Calendar reads. The date check, the formatter
and the hidden input with its events and form reset are `core`'s, shared
with Calendar (`date.ts`, `hiddenDateInput.tsx`): an app with Date Picker
alone pays 100 B more for that than it did with copies of its own,
10,498 B, and one with both 9 B less.

**Building on Popover** would have cost an app with Date Picker alone at
least Popover's 9,621 B, its parts and its `auto` popover's handling
included, plus the Input, the parser and the form; and its `auto` popover
closes on a press in the Input (Decisions). Date Picker uses the same
`floating` modules directly instead.

**With Calendar**, an app pays 8,660 B more than for Calendar alone, as
`pairs.size-limit.js` measures both (4,058 B for Calendar alone there,
through the same re-exporting module as the pair):
`core` (`mergeElementProps`, `renderElement`, `createControllableSignal`,
`date.ts`, `hiddenDateInput.tsx`, `formReset.ts`) is counted once.
`childComponents` in `packages/menhir/layers.ts` holds the pair to a
margin of 10,500 B, and `test/bundle-size/pairSize.test.ts` checks that
Date Picker alone bundles no module of Calendar.
