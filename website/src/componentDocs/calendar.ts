import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

const renderProp = (element: string) => ({
  name: "render",
  type: "(props) => JSX.Element",
  description: `Renders the part with your own component, which must render a ${element}. Read once.`,
});

export const calendarDoc: ComponentDoc = {
  slug: "calendar",
  name: "Calendar",
  category: "Pickers",
  description:
    'A calendar to pick a date from, shown as a month of days in a grid: the WAI-ARIA date picker example\'s grid. The value is an ISO date string, "2026-12-04", as <input type="date"> gives the form, with no time and no time zone. Each day is a gridcell named by its full date; the arrow keys move by day and week, Page Up and Page Down by month, and the month shown follows. The names of months and weekdays come from Intl.DateTimeFormat in the locale you pass, and a visually hidden date input gives the form the date, with required, min and max.',
  anatomy: tsx`<Calendar.Root>
  <Calendar.Previous />
  <Calendar.Heading />
  <Calendar.Next />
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
</Calendar.Root>`,
  api: [
    {
      part: "Root",
      description:
        "A <div> around the parts, which holds the date and the month shown, then a visually hidden <input type=\"date\"> with the date, the form's view of it. Every part has data-disabled, data-readonly and data-required. A date prop that is not a valid ISO date, such as \"2026-02-30\", is ignored, with a warning in development. Inside a Date Picker's Popup, it shows the Date Picker's date and takes its min, max, isDateUnavailable, today, locale, firstDayOfWeek, disabled and readOnly over its own, renders no hidden input and has no data-required (the Date Picker's parts have it), and a pick closes the popup.",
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
          type: '(value: string | null, details: { reason: "item-press" | "reset", event: Event }) => void',
          description:
            "Called with the new date when the user picks a day, by a press, Enter or Space (item-press), and on a form reset (reset).",
        },
        {
          name: "month",
          type: "string",
          description:
            'The month shown, "2026-12", when controlled. Pair it with onMonthChange.',
        },
        {
          name: "defaultMonth",
          type: "string",
          description:
            "The month to show first, when uncontrolled. Default: the value's month, else today's.",
        },
        {
          name: "onMonthChange",
          type: '(month: string, details: { reason: "previous-press" | "next-press" | "arrow-key" | "item-press" | "trigger-press" | "input-change", event: Event }) => void',
          description:
            "Called with the month to show when the user presses Previous or Next, moves focus across the month's edge with a key, or presses a day of another month; inside a Date Picker, also when it opens on a date of another month (trigger-press, arrow-key) or one is typed (input-change).",
        },
        {
          name: "today",
          type: "string",
          description:
            "Today, as an ISO date, marked with data-today and aria-current. Default: the browser's date, read once mounted; the server marks no day as today, and uses its own date only to choose the month shown first. Pass it to mark today in the server HTML, or to keep it right past midnight.",
        },
        {
          name: "min",
          type: "string",
          description:
            "The earliest date the user can pick. Days before it are unavailable, the keys stop at it, and Previous is disabled before its month.",
        },
        {
          name: "max",
          type: "string",
          description:
            "The latest date the user can pick. Days after it are unavailable, the keys stop at it, and Next is disabled after its month.",
        },
        {
          name: "isDateUnavailable",
          type: "(date: string) => boolean",
          description:
            "Whether the user cannot pick a date, such as a weekend. Such a day stays focusable, with aria-disabled and data-disabled.",
        },
        {
          name: "locale",
          type: "Intl.LocalesArgument",
          description:
            "The language of the month and weekday names and of each day's full date, else the runtime's default. Pass it when rendering on the server, so that the server and the browser agree.",
        },
        {
          name: "firstDayOfWeek",
          type: "number",
          default: "1",
          description:
            "The first day of the week, 1 for Monday to 7 for Sunday, as Intl.Locale's getWeekInfo() numbers it. Pass 7 for a locale whose weeks start on Sunday.",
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
            "Whether every part ignores the user: no day is a tab stop, Previous and Next are disabled, and the form submits nothing.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description:
            "Whether the user can move through the days and months, but not pick a day. The date is still submitted.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The id of the form the date belongs to, when the Calendar is not inside it.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description: "Renders the Root as another element. Read once.",
        },
      ],
    },
    {
      part: "Heading",
      description:
        'The month shown and its year, such as "December 2026": a <div aria-live="polite">, so that a change of month is announced, which names the Grid. data-month is the month as "2026-12".',
      props: [
        {
          name: "format",
          type: "Intl.DateTimeFormatOptions",
          default: '{ month: "long", year: "numeric" }',
          description: "How the month is written.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the heading as another element, such as an <h2>. Read once.",
        },
      ],
    },
    {
      part: "Previous",
      description:
        'A <button type="button"> that shows the month before. It has no text of its own: give it a name, such as aria-label="Previous month". When the month before is wholly before min it has aria-disabled and data-disabled and does nothing, but stays focusable.',
      props: [renderProp("<button>")],
    },
    {
      part: "Next",
      description:
        'A <button type="button"> that shows the month after, named by you, such as aria-label="Next month". When the month after is wholly after max it has aria-disabled and data-disabled and does nothing.',
      props: [renderProp("<button>")],
    },
    {
      part: "Grid",
      description:
        'The month\'s days: a <table role="grid">, labelled by the Heading, with aria-disabled and aria-readonly from the Root.',
      props: [renderProp("<table>")],
    },
    {
      part: "GridHead",
      description:
        "The weekdays' row: a <thead> with one <tr>. Its child is a function, called with each weekday in the week's order, from firstDayOfWeek, that renders a HeadCell.",
      props: [
        {
          name: "children",
          type: "(weekday: number) => JSX.Element",
          description:
            "Renders one weekday's header, given the weekday, 1 for Monday to 7 for Sunday.",
        },
        renderProp("<thead>"),
      ],
    },
    {
      part: "HeadCell",
      description:
        'A weekday\'s header: a <th scope="col"> with the short weekday, such as "Mon", as its text, and the long one as its aria-label.',
      props: [
        {
          name: "weekday",
          type: "number",
          description: "The weekday, as GridHead's child is given it.",
        },
        renderProp("<th>"),
      ],
    },
    {
      part: "GridBody",
      description:
        "The weeks: a <tbody>. Its child is a function, called with each of the six weeks shown, that renders a Week. Always six, so the grid's height does not change with the month.",
      props: [
        {
          name: "children",
          type: "(week: string[]) => JSX.Element",
          description: "Renders one week, given its seven dates as ISO dates.",
        },
        renderProp("<tbody>"),
      ],
    },
    {
      part: "Week",
      description:
        "A week: a <tr>. Its child is a function, called with each of the week's dates, that renders a Day.",
      props: [
        {
          name: "week",
          type: "string[]",
          description: "The week's dates, as GridBody's child is given them.",
        },
        {
          name: "children",
          type: "(date: string) => JSX.Element",
          description: "Renders one day, given its ISO date.",
        },
        renderProp("<tr>"),
      ],
    },
    {
      part: "Day",
      description:
        'A day: the <td role="gridcell">, which takes focus itself, named by its full date, with the day of the month as its text, which children replace. The focused day has tabindex="0", the rest -1. It has aria-selected and data-selected when chosen, aria-current="date" and data-today on today, data-outside-month for the days of the months before and after, and aria-disabled and data-disabled when unavailable.',
      props: [
        {
          name: "date",
          type: "string",
          description: "The day's ISO date, as Week's child is given it.",
        },
        renderProp("<td>"),
      ],
    },
  ],
  keyboard: [
    {
      keys: "ArrowRight",
      action: "Moves to the next day. Right to left, the day before.",
    },
    {
      keys: "ArrowLeft",
      action: "Moves to the day before. Right to left, the next day.",
    },
    { keys: "ArrowDown", action: "Moves to the same day of the next week." },
    { keys: "ArrowUp", action: "Moves to the same day of the week before." },
    { keys: "Home", action: "Moves to the first day of the week." },
    { keys: "End", action: "Moves to the last day of the week." },
    {
      keys: "PageDown",
      action:
        "Moves to the same day of the next month, or its last day if shorter. With Shift, of the next year.",
    },
    {
      keys: "PageUp",
      action:
        "Moves to the same day of the month before, or its last day if shorter. With Shift, of the year before.",
    },
    { keys: "Enter", action: "Picks the focused day." },
    { keys: "Space", action: "Picks the focused day." },
  ],
  sections: [
    {
      id: "unavailable-dates",
      title: "Unavailable dates",
      text: "min and max bound the dates the user can pick, and isDateUnavailable rules out others, such as weekends. An unavailable day stays focusable, so the keys pass through it, with aria-disabled and data-disabled; a press, Enter or Space on it does nothing. The keys stop at min and max, and Previous and Next are disabled at a month wholly outside them. The hidden input has min and max, so a date of yours outside them is a range error the form reports.",
    },
    {
      id: "other-months",
      title: "Hiding the days of other months",
      text: "The grid always shows six weeks, with the days of the months before and after, which have data-outside-month: the keys reach them, and a press picks one and shows its month. To show only the month's own days, hide the others, keeping their cells so the grid does not move.",
    },
    {
      id: "native-date-input",
      title: "The native date input",
      text: "An app that needs no calendar on the page may need no component: <input type=\"date\"> gives a field with the browser's own picker, in the browser's locale, with min, max, required and the form's value, and on a phone the system's picker, which may serve better than any popup. It cannot be styled beyond its field, follow the page's locale rather than the browser's, mark dates unavailable other than by min and max, or show the page's own Calendar.",
    },
  ],
};
