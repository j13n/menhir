// The `core` layer (PLAN.md section 6). Internal only: it is not listed in
// `exports`. Components import each helper from its own module, so a
// component's bundle holds only the helpers it uses:
//
// - mergeElementProps.ts: a part's own props merged with the consumer's.
// - renderElement.tsx: a part's element, or the consumer's `render`.
// - createControllableSignal.ts: a controlled/uncontrolled value.
// - listValue.ts: a controlled/uncontrolled value that lists items, one at
//   a time or several, shared by Toggle Group and Accordion.
// - button.ts: the props type and dev warning of a part that is a native
//   button, and the own props of one that flips a state it announces in
//   `aria-pressed` or `aria-expanded`, shared by Toggle, Toggle Group and
//   Collapsible.
// - rovingFocus.ts: one tab stop among a group's items, with arrow keys
//   between them, shared by Toggle Group, Tabs and Radio.
// - range.ts: the value, attributes and text of a part along a range,
//   shared by Progress and Meter.
// - hiddenInput.tsx: the visually hidden checkbox or radio input that is
//   the form's view of a control whose element is a button, shared by
//   Switch, Checkbox and Radio.
// - formReset.ts: a part's answer to a form reset, in a task after the
//   `reset` event unless the app cancels it, shared by every form control
//   and Form (#165).
// - toggleButton.ts: the own props of a part that is a toggle button
//   (`aria-pressed` and `data-pressed`), shared by Toggle and Toggle Group.
// - slot.ts: a value one part registers once mounted, for another part to
//   read, such as the id of a popup's Title, shared by Dialog and Popover.
// - date.ts: dates as ISO date strings, checked, a date prop read with a
//   warning when it is not one, to and from a UTC `Date`, formatted in
//   UTC, today on the system's clock, and the `min`/`max`/unavailable
//   check, shared by Calendar and Date Picker.
// - hiddenDateInput.tsx: the visually hidden `<input type="date">` that is
//   the form's view of a date, with its native events and form reset,
//   shared by Calendar and Date Picker.
// - datePickerContext.ts: what a Date Picker shares with the Calendar
//   inside its Popup, so that neither imports the other.
// - changeReason.ts: the reasons of a change that is not a popup's, such as
//   a Calendar's pick or month, typed for a change callback's details.
// - includesText.ts: whether a text contains a query, case and accents
//   ignored, the filter Combobox, Autocomplete, Multi Combobox and Command
//   Palette re-export, each from its entry point (#294).
// - preference/: a reader's choice saved in `localStorage` or a cookie and
//   applied to `<html>`, with its pre-paint head script. What the
//   color-scheme and theme utilities share.
//
// The visually hidden style of a hidden input is a copy in each file that
// renders one, not a module here: imported, it is no constant to the Solid
// compiler, which then sets it from an effect instead of the template, 30
// to 40 B more per part (measured on 2026-11-25, #165).
//
// Ids need no helper: parts call Solid's `createUniqueId`, which matches
// between the server render and hydration (test/core/ids.hydrate.test.tsx).
export {};
