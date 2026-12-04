# Calendar

A month of days shown as a grid, from which a date is picked by pointer or
by keys (#291): on the page, or inside a Date Picker (#292). It follows the
grid of the WAI-ARIA date picker dialog example, imports only `core`, and
takes the names of months and weekdays and the dates' text from
`Intl.DateTimeFormat`, with no dependency.

## Sources

In order of precedence (PLAN.md section 8).

| Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Read       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1), and the hydration notes of `solid-js`'s types (`isHydrating`: "render what the server rendered, and switch to the client-only value from `onSettled`")                                                                                                                                                                                                                                                                                                                                                  | 2026-12-04 |
| WAI-ARIA [date picker dialog example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): a `<table role="grid">` labelled by the month's heading, which is `aria-live="polite"`; each day a focusable `<td>`, one tab stop on it (roving `tabindex`), `aria-selected="true"` on the chosen day; Left and Right by a day, Up and Down by a week, Home and End to the week's first and last day, Page Up and Page Down by a month, with Shift by a year; Enter and Space choose the focused day; today has no attribute, and the cells of other months are empty | 2026-12-04 |
| WAI-ARIA [date picker combobox example](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/): the same grid in a non-modal popup; Space chooses the day without closing it                                                                                                                                                                                                                                                                                                                                                                                          | 2026-12-04 |
| WAI-ARIA [grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/): a composite with one tab stop whose cells take focus                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 2026-12-04 |
| HTML standard, [date strings](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#dates) and [month strings](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#months): `YYYY-MM-DD` and `YYYY-MM`, what `<input type="date">` gives the form, and its `min`, `max` and `required`                                                                                                                                                                                                                                                                                  | 2026-12-04 |
| ECMA-402, [`Intl.DateTimeFormat`](https://tc39.es/ecma402/#datetimeformat-objects): `dateStyle: "full"`, `{ month: "long", year: "numeric" }`, `weekday: "short"` and `"long"`, `day: "numeric"`, formatted in `timeZone: "UTC"` so that a date is the same day everywhere                                                                                                                                                                                                                                                                                                                      | 2026-12-04 |
| web-features and webstatus.dev for `temporal` (Baseline Limited: Chrome 144, Edge 144, Firefox 139; Safari in the 27.3 beta only) and `intl-locale-info` (`getWeekInfo()`, Baseline Newly available since 2026-07-21, Firefox 153; no `weekInfo` accessor in Firefox), and MDN browser-compat-data                                                                                                                                                                                                                                                                                              | 2026-12-04 |
| Number Field's hidden input, `format` and `locale` (`src/number-field/README.md`), Toast's Region for function children (`src/toast/README.md`), Toolbar's disabled items (`src/toolbar/README.md`)                                                                                                                                                                                                                                                                                                                                                                                             | 2026-12-04 |
| Size: PLAN.md section 6                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | 2026-12-04 |

## Shape

```tsx
import { Calendar } from "menhir/calendar";

<Calendar.Root name="date" defaultValue="2026-12-04" min="2026-01-01">
  <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
  <Calendar.Heading />
  <Calendar.Next aria-label="Next month">›</Calendar.Next>
  <Calendar.Grid>
    <Calendar.GridHead>
      {(weekday) => <Calendar.HeadCell weekday={weekday} />}
    </Calendar.GridHead>
    <Calendar.GridBody>
      {(week) => (
        <Calendar.Week week={week}>
          {(date) => <Calendar.Day date={date} />}
        </Calendar.Week>
      )}
    </Calendar.GridBody>
  </Calendar.Grid>
</Calendar.Root>
```

- `Calendar.Root` renders a `<div>` that holds the value and the month
  shown, then a visually hidden `<input type="date">` for the form.
- `Calendar.Heading` renders a `<div aria-live="polite">` with the month
  and year.
- `Calendar.Previous` and `Calendar.Next` render a `<button type="button">`
  each.
- `Calendar.Grid` renders a `<table role="grid">`, labelled by the Heading.
- `Calendar.GridHead` renders a `<thead>` with one `<tr>`, and calls its
  child for each weekday, in the week's order.
- `Calendar.HeadCell` renders a `<th scope="col">`.
- `Calendar.GridBody` renders a `<tbody>`, and calls its child for each of
  the six weeks shown.
- `Calendar.Week` renders a `<tr>`, and calls its child for each of its
  seven dates.
- `Calendar.Day` renders a `<td>`, the gridcell that takes focus.

### Decisions

#### Value and state

- **The value is an ISO date string**, `"2026-12-04"`: `value`,
  `defaultValue` and `onValueChange` on the Root, `null` for none
  (`undefined` means uncontrolled). It is what `<input type="date">` gives
  the form: no time and no time zone, the same on the server and in the
  browser, and serializable. A `Date` lost because it carries a time and a
  time zone that a date has not, so the same `Date` is two days on either
  side of the date line. `Temporal.PlainDate` lost because Temporal is
  Baseline Limited on 2026-12-04: Chrome 144, Edge 144 and Firefox 139 ship
  it, and Safari only in the 27.3 beta (PLAN.md section 5).
- **One date only.** A range is a value of another type, so a component or
  a part, not a flag, as Combobox left several values to Multi Combobox.
  A range would be an entry point of its own that builds on Calendar
  (`simpleBases` in `packages/menhir/layers.ts`), needing two values and a
  preview of the range's end under the pointer and the focused day.
- **The month shown is state of its own**: `month`, `defaultMonth` and
  `onMonthChange`, as an HTML month string, `"2026-12"`, so that an app can
  show a month without choosing a date in it. Shown first: the value's
  month; with none, today's month, from the `today` prop, else the system's
  date. **Hydration keeps the month the server rendered**: hydration adopts
  the server's text and attributes as they are, so a browser that computed
  another month near midnight in another time zone would hold a state its
  page does not show. The Heading carries the month as `data-month`, and
  while hydrating, the Root reads it from the server's Heading, found by
  the id the Root gives it, over every other source: whatever chose the
  month on the server chose that one. The Heading takes no `id` of its own.
- **The focused day**, the grid's tab stop, is the day the keys last moved
  to in the month shown; else the value, if in the month shown; else today,
  once known and if in the month shown; else the first available day of the
  month, else its first day. Previous and Next move it by a month, as the
  keys do.
- **Today**: a `today` prop wins when given. Otherwise today is read once,
  from the browser's clock once mounted (`onSettled`). The server marks no
  day as today and uses its own date only to choose the month shown first,
  so the server HTML and hydration agree, and hydration then adds
  `data-today` and `aria-current="date"`. Today does not move at midnight
  while the page is open (Left out).
- **Reasons**, as `{ reason, event }` (PLAN.md section 8, "Change
  callbacks"), typed in `core/changeReason.ts`, since they do not belong to
  a popup: `onValueChange` gets `item-press` for a pointer press and for
  Enter or Space, and `reset` with the form's `reset` event, as Input's
  does; `onMonthChange` gets `previous-press` and `next-press` for the
  buttons, `arrow-key` when a key moves focus across the month's edge
  (arrows, Home, End, the Page keys), and `item-press` when a day of
  another month is pressed.
- **A date prop that is not an ISO date is ignored.** `value`,
  `defaultValue`, `today`, `min` and `max` must be valid ISO dates, and
  `month` and `defaultMonth` ISO months: `isISODate` (`core/date.ts`)
  checks the format and that the day is one its month has, so
  `"2026-02-30"`, `"2026-13-01"` and `"2026-2-3"` are not. Such a prop is
  read as `null`, so it cannot break the grid's arithmetic, which would
  throw a `RangeError` or read a local date a day off: a value chooses no
  day, `today` falls back to the browser's date, `min` and `max` bound
  nothing, and a month shows the month shown first. Development builds
  warn, once per value: each prop is checked in a memo of its own.
- **The date code both Calendar and Date Picker need is in `core`**
  (`core/date.ts`): the ISO date checked, to and from a UTC `Date`, today's date on
  the system's clock, and the `min`/`max`/unavailable check, so an app with
  both pays for them once. Comparison is the strings' own: ISO dates of
  four-digit years sort as text. The grid's arithmetic (adding days and
  months, the weeks of a month) is Calendar's only, in `month.ts`.

#### Parts

- **Ten parts, repeated through function children**, as Toast's Region
  repeats its toasts: GridHead calls its child with each weekday, GridBody
  with each week, and Week with each date. The app writes every element,
  and each part's `render` and attributes reach it, without a state
  argument for `render`. Root, Heading, Previous, Next and Grid are the
  rest.
- **GridBody keys its weeks by their first date**, and Week its days by
  date, so a week shown in both months keeps its elements when the month
  changes, and a focused day that stays in the grid keeps focus.
- **Day is the `<td>` gridcell and takes focus itself**, as both of the
  pattern's examples do, with no button inside it. The Grid is
  `aria-labelledby` the Heading. Each Day has:
  - a roving `tabindex`: `0` on the focused day, `-1` on the rest;
  - `aria-selected="true"` on the chosen day;
  - `aria-current="date"` on today, which the examples leave out;
  - `aria-label`, the full date (`dateStyle: "full"`), and the day of the
    month as its text, in the locale's digits, which children replace;
  - `aria-disabled="true"` when unavailable;
  - `data-selected`, `data-today`, `data-outside-month` and
    `data-disabled`, each `""` when it applies and absent otherwise, and
    `data-readonly` and `data-required` as every part.
- **Always six weeks.** The grid's height does not change with the month,
  which matters most in Date Picker's popup.
- **Days of the months before and after** are rendered and live, unlike
  the examples, which leave those cells empty: each has
  `data-outside-month`, the keys reach it, and pressing it picks it and
  shows its month. A blank cell is a cell the keys skip and a press misses;
  the docs show how to hide them with CSS (`visibility: hidden`).
- **The text**: the Heading shows the month as `{ month: "long", year:
"numeric" }`, with a `format` prop as Number Field has, is
  `aria-live="polite"`, and is in the server HTML, so that a change of
  month is announced. A HeadCell shows the `short` weekday, with the
  `long` name as its `aria-label`. Previous and Next have no text of their
  own: the app names them, and the docs example says "Previous month" and
  "Next month".
- **Previous and Next** are `aria-disabled="true"`, with `data-disabled`,
  when the month they would show is wholly outside `min`/`max`, and do
  nothing when pressed: they stay focusable, so pressing Next up to `max`
  does not drop focus to the page, as a natively disabled button would.
  While the whole Calendar is `disabled` they are natively `disabled`.

#### Keys

- **As the date picker dialog example**: Left and Right Arrow move by a
  day, swapped right to left; Up and Down Arrow by a week; Home and End to
  the week's first and last day, by `firstDayOfWeek`; Page Up and Page
  Down by a month, and with Shift by a year, the day clamped to the
  month's last day, so 31 January plus a month is 28 February. Enter and
  Space pick the focused day. One tab stop, on the focused day. The month
  shown follows focus across its edge. A key with Alt, Control or Meta,
  and Shift with an arrow, is the browser's.
- **A date-based key handler of Calendar's own**, not
  `core/rovingFocus.ts`, which moves along one axis, always wraps, and
  moves only among items already rendered, while the grid's target may be
  in a month not yet shown. The handler works out the target date, clamps
  it to `min`/`max`, sets the focused date and the month, and focuses the
  grid's tab stop once flushed. Right to left is read from the Day's
  computed `direction`, as everywhere else. `rovingFocus` does not change.
- **Enter and Space both pick.** Inside a Date Picker both will close it
  too; the combobox example's Space picks without closing, a departure
  made for one rule.

#### Constraints and locale

- **Unavailable dates**: `min`, `max`, and `isDateUnavailable(date)`. An
  unavailable day stays focusable, as disabled items in a composite do in
  Toolbar, with `aria-disabled="true"` and `data-disabled`; pressing it, or
  Enter or Space on it, does nothing. The keys do not move outside
  `min`/`max`. An app's value that is unavailable is shown as chosen: the
  user's changes are checked, the app's are the app's, and the hidden
  input reports one outside `min`/`max` to the form.
- **The locale**: `locale`, an `Intl.LocalesArgument`, else the runtime's
  default; pass it when rendering on the server, so that the server and
  the browser agree, as Number Field advises. Every text is formatted in
  `timeZone: "UTC"`, the zone the ISO date is read in, so no date moves.
- **The first day of the week**: `firstDayOfWeek`, 1 to 7, numbered as
  `getWeekInfo()` numbers it (1 is Monday, 7 is Sunday), default **1**
  (ISO 8601). `Intl.Locale.prototype.getWeekInfo()` has been Baseline
  Newly available since 2026-07-21, when Firefox 153 shipped it (Chrome
  and Edge since 130, Safari since 17; Firefox has no `weekInfo`
  accessor). Under PLAN.md section 5 it is not used before 30 months of
  Widely available: **revisit about 2029-01**, when the default could come
  from the locale.
- **`disabled`**: Previous and Next are disabled, no day is a tab stop, the
  keys and presses do nothing, and the Grid has `aria-disabled="true"`.
  Every part has `data-disabled`, and the hidden input is disabled, so
  nothing is submitted.
- **`readOnly`**: the grid stays reachable and navigable and the month can
  change, but picking does nothing. A press on a day of another month still
  shows its month, as it does for an unavailable day: the pressed day takes
  focus, and the tab stop follows it. The Grid has `aria-readonly="true"`,
  every part `data-readonly`, and the value is still submitted.
- **`required`**: on the hidden input, so the browser gives
  `valueMissing`, and every part has `data-required`. The Grid has no
  `aria-required`, which ARIA 1.2 does not allow on a `grid`.

#### Form

- **Root renders a visually hidden `<input type="date">`**, as Number Field
  renders a hidden `<input type="number">`, after its `<div>`, with the ISO
  value under `name`, and `required`, `min`, `max`, `disabled`, `readonly`
  and `form`, so that the browser gives `valueMissing` and the range
  errors. As with a native date input, `readonly` takes it out of
  validation, as Number Field's does. It is clipped, not `display: none`, and its `onFocus` hands
  focus to the grid's tab stop when the browser blocks a submission. A
  pick writes it and fires its native `input` and `change` events, so the
  form's listeners see the new date; a controlled Calendar that declines
  puts it back after the flush.
- **A form reset** goes back to `defaultValue` through the setter
  (`core/formReset.ts`), with the reason `reset`.
- **Inside a Date Picker** (#292) Calendar reads Date Picker's context
  from `core/datePickerContext.ts`: it shows the Date Picker's value,
  takes its `min`, `max`, `isDateUnavailable`, `today`, `locale`,
  `firstDayOfWeek`, `disabled` and `readOnly` over its own, which give way
  with a development warning, renders no hidden input and so no
  `data-required`, which the Date Picker's parts show, and hands a pick to
  the Date Picker, which closes its popup. It registers a `show` with the
  context, which moves the month and the focused day when the popup opens
  and as a date is typed, with the reasons `trigger-press`, `arrow-key` and
  `input-change` for `onMonthChange`. Outside a Date Picker, `merge` of
  the props and a missing context returns the props themselves, so a
  Calendar alone pays only the context read and the branches, 143 B
  (Size). The date check, the formatter and the hidden input with its
  events and form reset are `core`'s (`date.ts`, `hiddenDateInput.tsx`),
  shared with Date Picker. Date Picker's tests cover it (`src/date-picker/README.md`).

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks each part against the
part conventions. "A" marks a case the date picker dialog example requires.
Cases of focus, layout and real pointer input run in Chromium only
(`it.skipIf(isJSDOM)`).

`core/date.test.ts`

- An ISO date reads as midnight UTC and writes back the same, across years, months and leap days
- `isISODate` takes a valid `YYYY-MM-DD` date, leap days included, and refuses a day its month has not (`2026-02-30`, `2027-02-29`, `1900-02-29`), a month past 12 or of 0, another format (`2026-2-3`, `+002026-12-04`, `2026-12-04T00:00`, `04.12.2026`) and anything else
- Today on the system's clock is the local date, not the UTC one
- A date is available inside `min` and `max`, inclusive, and unless `isDateUnavailable` rules it out

`root/CalendarRoot.test.tsx`

- Renders a `<div>` around its parts, then a visually hidden `<input type="date">`, hidden from assistive technology and the tab order
- Uncontrolled: starts at `defaultValue`, with none chosen without one, and calls `onValueChange` with each pick and `{ reason: "item-press", event }`
- Controlled: shows `value`, follows the app's changes, asks with the picked date and stays put when declined; `null` is none
- Changes before async work that `onValueChange` starts settles (PLAN.md "API conventions")
- The month shown first: `defaultMonth`; else the value's month; else today's, from `today`, else the system's date
- Controlled month: shows `month`, follows the app's changes, and asks with `onMonthChange` and stays put when declined
- Controlled month: when a key's month or Next is declined, the tab stop stays on the day focused before, not the value
- Today: `today` marks its day; without it, the system's date marks its day once mounted
- `disabled`: Previous and Next disabled, no day a tab stop, presses and keys do nothing, the Grid `aria-disabled`, `data-disabled` on every part, the hidden input disabled
- `readOnly`: the keys move and the month changes, picks do nothing, the Grid `aria-readonly`, `data-readonly` on every part
- `required`: the hidden input required, `data-required` on every part, and no `aria-required` on the Grid, which ARIA does not allow there
- A date prop that is not an ISO date is ignored, with a warning in development: a `value` or `defaultValue` chooses no day, `today` falls back to the system's date, `min` and `max` bound nothing, and a `month` or `defaultMonth` that is not an ISO month shows the value's month
- Form: submits the ISO date under `name`, nothing while none is chosen
- Form: submits to the form named by `form`
- Form: a pick fires native `input` and `change` events on the hidden input, which the form sees with the new date
- Form: a controlled Calendar that declines a pick puts the hidden input back
- Form: `required` blocks a submission while none is chosen, and not once a day is picked
- Form: the hidden input has `min` and `max`, so the browser reports `rangeUnderflow` and `rangeOverflow` for an app's value outside them
- Form: when the browser blocks the submission, focus moves to the grid's tab stop; Chromium only, since jsdom does not focus the invalid control
- Form: a reset goes back to `defaultValue` with the reason `reset`; at its default already, it calls nothing; a reset the app cancels calls nothing

`heading/CalendarHeading.test.tsx`

- Renders a `<div aria-live="polite">` with the month and year in `locale`, and `data-month` (A: live heading)
- Keeps the id the Grid names, over a consumer's `id`
- `format` changes the text; follows a change of month and of `locale`
- Labels the Grid (A)

`previous/CalendarPrevious.test.tsx` and `next/CalendarNext.test.tsx`

- Renders a `<button type="button">` with the consumer's name
- A press shows the month before or after, with `previous-press` or `next-press`, and moves the focused day by a month (A)
- `aria-disabled` and `data-disabled` when the month it would show is wholly outside `min` or `max`, and a press does nothing; stays focusable
- Natively disabled while the Calendar is disabled
- Warns in development when `render` does not render a `<button>`; throws a descriptive error outside `Calendar.Root`

`grid/CalendarGrid.test.tsx`, with GridHead, HeadCell, GridBody and Week

- The Grid is a `<table role="grid">` (A)
- GridHead calls its child with each weekday from `firstDayOfWeek`, Monday by default; HeadCell is a `<th scope="col">` with the short weekday as text and the long one as `aria-label`, in `locale`
- GridBody calls its child with six weeks, always, each of seven ISO dates, starting on `firstDayOfWeek`; Week calls its child with each date
- A month that starts on the week's first day, and February of a leap year, still show six weeks
- A week shown in both months keeps its elements when the month changes

`day/CalendarDay.test.tsx`

- Renders a `<td>` gridcell with the day of the month as its text, in the locale's digits, and the full date as `aria-label` (A)
- The chosen day has `aria-selected="true"` and `data-selected` (A)
- Today has `aria-current="date"` and `data-today`
- Days of the months before and after have `data-outside-month`
- The tab stop: `tabindex="0"` on the value's day, else today's, else the first available day of the month; `-1` on the rest (A)
- A press picks the day; a press on a day of another month picks it and shows its month, with `item-press`
- A press on a day of another month that cannot be picked, `readOnly` or unavailable, shows its month, focused and the tab stop, and picks nothing
- Unavailable days, by `min`, `max` and `isDateUnavailable`: `aria-disabled="true"` and `data-disabled`, focusable, and a press or Enter does nothing
- An app's value that is unavailable is shown as chosen
- The consumer's children replace the day's number; its `onClick` and `onKeyDown` run

`Calendar.keyboard.test.tsx`

- Right and Left move by a day, Down and Up by a week (A)
- Right to left, Left moves to the next day and Right to the previous (A: mirrored)
- Home and End move to the week's first and last day, with Monday or Sunday as `firstDayOfWeek` (A)
- Page Down and Page Up move by a month, with Shift by a year, the day clamped to the month's last: 31 January plus a month is 28 February, 29 February 2028 plus a year is 28 February 2029 (A)
- A key across the month's edge shows the next month, with `arrow-key`, and focuses the day (A)
- Enter and Space pick the focused day (A)
- The keys stop at `min` and `max`, also across a month
- A key with Alt, Control or Meta, and Shift with an arrow, does nothing and is not canceled
- One tab stop: Tab reaches the grid once, on the focused day (A)

`test/calendar/Calendar.hydrate.test.tsx`

- The server HTML has the heading, the grid and its days with no value, with the first day of the month as the tab stop and no day as today
- The server HTML with a value: the chosen day selected, the tab stop, and the hidden input's value
- Hydration adopts the server's elements without warnings, then marks today; a change of month and a pick change the grid and the form's data afterwards
- Hydration keeps the month the server rendered, even when the browser's date is in another month

Outside `src`:

- `test/bundle-size/fieldModules.test.ts`: `menhir/calendar` bundles no module of `src/field`
- `test/bundle-size/floating.test.ts` covers `menhir/calendar` with every simple component
- `test/bundle-size/comparison.ts`: Calendar's row

## Left out

| Case                                                                                 | Reason                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A range of two dates, or several dates                                               | A value of another type, so an entry point of its own that builds on Calendar, with two values and the preview of a range's end (Decisions)                                                                                                                                   |
| Several months side by side                                                          | They matter mostly for a range; one Root holds one month shown                                                                                                                                                                                                                |
| Week numbers                                                                         | Not asked for; an ISO week number is arithmetic the app can do from a Week's dates, in a cell it renders in the Week's child                                                                                                                                                  |
| A grid of months or years to jump to                                                 | Not asked for; Shift with Page Up and Page Down moves by a year, and `month` is controllable for an app's own picker                                                                                                                                                          |
| Time of day                                                                          | A date has none; a time is a field of its own                                                                                                                                                                                                                                 |
| Calendars other than the Gregorian                                                   | `Intl` formats them but does no arithmetic in them, and the ISO value is Gregorian                                                                                                                                                                                            |
| The first day of the week from the locale                                            | `getWeekInfo()` is Baseline Newly available, not Widely available for 30 months (PLAN.md section 5); revisit about 2029-01                                                                                                                                                    |
| Today moving at midnight while the page is open                                      | Today is read once; an app that cares passes `today` and updates it                                                                                                                                                                                                           |
| Joining a Field as `Field.Control`'s `render`                                        | Not asked for; the grid is labelled by its Heading, and a Field's label would name it twice. Inside a Date Picker the Input joins the Field                                                                                                                                   |
| Empty cells for the days of other months, as the examples have                       | A blank cell is one the keys skip and a press misses; the days are live, and the docs hide them with CSS (Decisions)                                                                                                                                                          |
| Space picking without closing a Date Picker, as the combobox example does            | One rule for both keys (Decisions)                                                                                                                                                                                                                                            |
| Two presses of Previous or Next in one task, such as two `click()` calls in a script | The month is right, but the tab stop falls back to the month's first available day, since the second press works out the day from a month not yet applied. A user cannot press twice in one task: each press is a task of its own, and the first is applied before the second |
| Switching between controlled and uncontrolled                                        | Warned of by `createControllableSignal` in development, as for every control                                                                                                                                                                                                  |
| A form the Calendar joins after it has settled, or a `form` attribute that changes   | The `reset` listener goes on the form the hidden input belongs to once it has settled, as Number Field's does                                                                                                                                                                 |

## Browsers and screen readers

Tried in Chromium (Playwright's headless build, through the test suite),
in `en-US` (weeks from Sunday), `de-DE` (weeks from Monday) and `ar-EG`,
written right to left, with Arabic-Indic digits. Not yet tried in Firefox
or WebKit, and no screen reader has been tried yet: the grid's name, the
announcement of the heading on a change of month, and each day's full
date and selected state are still to be heard in VoiceOver, NVDA and JAWS
(#295).

## Size

Measured as `test/bundle-size` measures an entry point: an app that uses
every part, Rolldown, minified, gzipped, Solid left out.
Measured on 2026-12-04, with Date Picker's support (#292).

| App                   | Size    | Budget |
| --------------------- | ------- | ------ |
| `menhir/calendar`     | 4,048 B | 4.2 kB |
| `menhir/number-field` | 3,201 B | 3.3 kB |
| `menhir/separator`    | 747 B   | 900 B  |

About 750 B of it is what every Menhir part has, `mergeElementProps` and
`renderElement` (Separator alone), and `createControllableSignal`, used
twice, for the value and the month shown. The rest is the grid's
arithmetic and key handler, the ten parts' attributes, the tab stop, the
hidden input with its events and form reset, and the formatters. No
dependency: the names and dates are `Intl.DateTimeFormat`'s.

Reading Date Picker's context, and the opening day's search for the
nearest available day, cost 143 B: 3,834 B before, with a budget of 4 kB,
which it then passed by 23 B; the budget is now 4.2 kB. Sharing the date
check, the formatter and the hidden input with Date Picker through `core`
cost Calendar alone 71 B more, 3,977 B before, and saves an app with both
9 B.

Checking the date props (`isISODate` and a memo for each of the seven)
cost 169 B: 3,647 B before, with a budget of 3.8 kB, which it then passed.
The helper takes each prop by name; one that took a getter was 5 B
smaller, but the Solid lint rule cannot tell that the getter reaches a
memo, and warned on each. Keeping the tab stop when the app declines a
month, and showing the month of a day that cannot be picked, cost 18 B
more.
