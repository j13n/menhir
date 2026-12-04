import { Calendar } from "menhir/calendar";

import "./calendar.css";

export default function CalendarExample() {
  return (
    <Calendar.Root
      name="date"
      defaultValue="2026-12-04"
      locale="en-US"
      class="calendar"
    >
      <div class="header">
        <Calendar.Previous aria-label="Previous month" class="nav">
          ‹
        </Calendar.Previous>
        <Calendar.Heading class="heading" />
        <Calendar.Next aria-label="Next month" class="nav">
          ›
        </Calendar.Next>
      </div>
      <Calendar.Grid class="grid">
        <Calendar.GridHead>
          {(weekday) => <Calendar.HeadCell weekday={weekday} class="weekday" />}
        </Calendar.GridHead>
        <Calendar.GridBody>
          {(week) => (
            <Calendar.Week week={week}>
              {(date) => <Calendar.Day date={date} class="day" />}
            </Calendar.Week>
          )}
        </Calendar.GridBody>
      </Calendar.Grid>
    </Calendar.Root>
  );
}
