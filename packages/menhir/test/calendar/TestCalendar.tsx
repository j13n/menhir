// Every part of a Calendar, for the tests: the props go to the Root.
import { omit } from "solid-js";

import { Calendar } from "../../src/calendar/index.ts";
import type { CalendarRootProps } from "../../src/calendar/root/CalendarRoot.tsx";

export function TestCalendar(props: CalendarRootProps) {
  const rootProps = omit(props, "children");
  return (
    <Calendar.Root {...rootProps}>
      <Calendar.Previous>Previous month</Calendar.Previous>
      <Calendar.Heading />
      <Calendar.Next>Next month</Calendar.Next>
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
      {props.children}
    </Calendar.Root>
  );
}

/** The Day of an ISO date, by its full date in English. */
export function dayCell(date: string): HTMLElement {
  const cell = document.querySelector<HTMLElement>(
    `td[aria-label="${fullDate(date)}"]`,
  );
  if (!cell) throw new Error(`No day for ${date}`);
  return cell;
}

/** An ISO date as en-US writes it in full, as a Day's name. */
export const fullDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(new Date(date));
