import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

// `what` finishes "Renders the …".
const render = (what: string) => ({
  name: "render",
  type: "(props) => JSX.Element",
  description: `Renders the ${what}. Read once.`,
});

export const datePickerDoc: ComponentDoc = {
  slug: "date-picker",
  name: "Date Picker",
  category: "Pickers",
  description:
    'A date picker: a field to type a date in, or pick one from a Calendar in a popup beside it. The WAI-ARIA date picker combobox example, with a non-modal popup. The value is an ISO date string, "2026-12-04", as <input type="date"> gives the form. The Input reads the date in the locale\'s numeric order, such as 12/04/2026 in en-US and 04.12.2026 in de-DE, once you leave it or press Enter, and an ISO date in any locale; text that is not a date goes back to the value\'s. Down Arrow or the Trigger opens the popup on the chosen day, else today; picking a day closes it and returns focus to the Input, and Escape closes it and changes nothing. You render a Calendar, from menhir/calendar, inside the Popup: it takes the Date Picker\'s date, min, max, isDateUnavailable, today, locale, firstDayOfWeek, disabled and readOnly, so an app with both pays for Calendar once. The Popup is a popover="manual" element in the top layer, placed below the Input with Floating UI. A visually hidden date input gives the form the date, with required, min and max.',
  anatomy: tsx`<label for="due" />
<DatePicker.Root id="due">
  <DatePicker.Input />
  <DatePicker.Trigger />
  <DatePicker.Popup>
    <Calendar.Root>…</Calendar.Root>
  </DatePicker.Popup>
</DatePicker.Root>`,
  api: [
    {
      part: "Root",
      description:
        "A <div> around the Input and the Trigger, which holds the date and whether the popup is open, then a visually hidden <input type=\"date\"> with the date, the form's view of it. Its id, aria-describedby and aria-invalid go on the Input, so it joins a Field as Field.Control's render. Every part has data-open or data-closed, data-disabled, data-readonly and data-required. A date prop that is not a valid ISO date is ignored, with a warning in development.",
      props: [
        {
          name: "value",
          type: "string | null",
          description:
            'The chosen date as an ISO date, "2026-12-04", when controlled. Pair it with onValueChange. null for none.',
        },
        {
          name: "defaultValue",
          type: "string | null",
          default: "null",
          description:
            "The date to start with, when uncontrolled. A form reset goes back to it.",
        },
        {
          name: "onValueChange",
          type: '(value: string | null, details: { reason: "item-press" | "input-change" | "reset", event: Event }) => void',
          description:
            "Called with the new date when the user picks a day (item-press), types one and leaves the Input or presses Enter (input-change; null for empty text), and on a form reset (reset).",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the popup is open, when controlled. Pair it with onOpenChange.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the popup is open at first, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: '(open: boolean, details: { reason: "trigger-press" | "arrow-key" | "escape-key" | "focus-out" | "item-press", event: Event }) => void',
          description:
            "Called with the new state when the Trigger or Down Arrow opens the popup, or the Trigger, Escape, focus leaving or a pick closes it.",
        },
        {
          name: "min",
          type: "string",
          description:
            "The earliest date the user can pick in the Calendar. A typed date before it is set, and the form reports it as a range error.",
        },
        {
          name: "max",
          type: "string",
          description:
            "The latest date the user can pick in the Calendar. A typed date after it is set, and the form reports it as a range error.",
        },
        {
          name: "isDateUnavailable",
          type: "(date: string) => boolean",
          description:
            "Whether the user cannot pick a date, such as a weekend. A typed one is set, and the hidden input reports unavailableMessage as its validation message.",
        },
        {
          name: "unavailableMessage",
          type: "string",
          description:
            "The validation message of a date isDateUnavailable rules out. Default: a generic English one.",
        },
        {
          name: "today",
          type: "string",
          description:
            "Today, as an ISO date, for the Calendar: the day the popup opens on with no date chosen. Default: the browser's date.",
        },
        {
          name: "locale",
          type: "Intl.LocalesArgument",
          description:
            "The language of the Input's format, of the Trigger's date and of the Calendar, else the runtime's default. Pass it when rendering on the server, so that the server and the browser agree.",
        },
        {
          name: "firstDayOfWeek",
          type: "number",
          default: "1",
          description:
            "The first day of the week in the Calendar, 1 for Monday to 7 for Sunday.",
        },
        {
          name: "name",
          type: "string",
          description: "The name the date is submitted under.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description: "Whether the form can be submitted only with a date.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Whether every part ignores the user: the Input, the Trigger and the hidden input are disabled, nothing opens, and the form submits nothing.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Whether the user can see the date but not change it: the Input is readonly and nothing opens. The date is still submitted.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form the date belongs to, when the Date Picker is not inside it.",
        },
        render("Root as another element"),
      ],
    },
    {
      part: "Input",
      description:
        'Where the date is typed: an <input type="text" role="combobox" aria-haspopup="dialog"> with aria-expanded and aria-controls naming the Popup, and the Root\'s id. It shows the date with two-digit day and month and the full year, in the locale\'s order and digits, and reads typed text back on blur and on Enter: day, month and year in that order, any characters between them, a four-digit year. It has no placeholder: give it a hint of the format yourself (In a Field, with a format hint).',
      props: [
        render("input with your own component, which must render an <input>"),
      ],
    },
    {
      part: "Trigger",
      description:
        'The button that opens and closes the popup: a <button type="button" tabindex="-1"> with aria-haspopup="dialog", aria-expanded and aria-controls naming the Popup. Out of the tab order, since the Input takes the keys; a press keeps focus where it is. Opening focuses the Calendar\'s chosen day, and Escape returns focus here.',
      props: [
        {
          name: "label",
          type: "(date: string | null) => string",
          description:
            'Its name, given the chosen date written in full, such as "Friday, December 4, 2026", or null for none: (date) => date ? `Change date, ${date}` : "Choose date". Without it, give it an aria-label.',
        },
        render("button with your own component, which must render a <button>"),
      ],
    },
    {
      part: "Popup",
      description:
        'The box the Calendar shows in: a <div popover="manual" role="dialog" aria-modal="false" tabindex="-1"> in the top layer, placed below the Input, aligned to its start, and kept shown until its exit animation has ended. Name it with aria-label or aria-labelledby. A press on its text focuses it rather than the page, so it stays open. Place a Calendar.Root inside it.',
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"bottom"',
          description: "The side of the anchor it is placed against.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          description:
            "Where along that side, following the writing direction.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "0",
          description: "The gap from the anchor, in pixels.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          description: "The shift along the anchor's side, in pixels.",
        },
        {
          name: "collisionPadding",
          type: "number",
          default: "5",
          description: "The space kept from the viewport's edges, in pixels.",
        },
        {
          name: "anchor",
          type: "Element | VirtualElement | (() => Element | VirtualElement | undefined)",
          description:
            "What it is placed against instead of the Input, such as the Root's box around the Input and the Trigger.",
        },
        render("popup as another element"),
      ],
    },
  ],
  keyboard: [
    {
      keys: "ArrowDown",
      action:
        "In the Input, opens the popup on the chosen day, else today, and moves focus to it. With Alt too.",
    },
    {
      keys: "Enter",
      action:
        "In the Input, reads the typed date, and a form submits. On a day, picks it, closes the popup and returns focus to the Input.",
    },
    {
      keys: "Space",
      action:
        "On a day, picks it, closes the popup and returns focus to the Input.",
    },
    {
      keys: "Escape",
      action:
        "Closes the popup and changes nothing. Focus returns to the Trigger if it opened the popup, else to the Input.",
    },
    {
      keys: "Tab",
      action:
        "Moves through the popup's buttons and grid, and out of it, which closes it.",
    },
    {
      keys: "Arrows, Home, End, PageUp, PageDown",
      action:
        "In the Calendar, move through the days and months, as Calendar's keys do.",
    },
  ],
  sections: [
    {
      id: "in-a-field",
      title: "In a Field, with a format hint",
      text: "The Root joins a Field as Field.Control's render: the Field's label names the Input, its description describes it, and its error shows the browser's message for a missing date, one outside min and max, or one isDateUnavailable rules out. Menhir writes no text, so the format hint is yours: build it from the locale's order with Intl.DateTimeFormat's formatToParts.",
    },
    {
      id: "today",
      title: "A Today button",
      text: "Presets, such as Today, are buttons you add: they set a controlled value. Read today's date when the button is pressed, in the browser, so that the server needs none.",
    },
    {
      id: "native-date-input",
      title: "The native date input, and phones",
      text: "An app that needs none of a popup the page styles, the page's own locale, unavailable dates or the page's own Calendar may need no component: <input type=\"date\"> gives a field with the browser's picker, min, max, required and the form's value (Calendar's page shows it). On a phone, the system's picker may serve better than any popup: it fills the screen, and the thumb knows it.",
    },
  ],
  tryFirst: {
    section: "native-date-input",
    text: "A native date input needs no JavaScript, and on a phone the system's picker may serve better.",
  },
};
