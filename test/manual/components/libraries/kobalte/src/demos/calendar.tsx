import { Calendar } from "@kobalte/core/calendar";
import { Show } from "solid-js";

// Kobalte's parts render the heading, the weekday names, the day numbers
// and the previous and next buttons' labels; the page adds only the arrows.
export default function CalendarDemo() {
  return (
    <Calendar selectionMode="single" class="calendar">
      <Calendar.Header class="row">
        <Calendar.PrevTrigger>‹</Calendar.PrevTrigger>
        <Calendar.Heading />
        <Calendar.NextTrigger>›</Calendar.NextTrigger>
      </Calendar.Header>
      <Calendar.Body>
        <Calendar.Grid>
          <Calendar.GridHeader>
            <Calendar.GridHeaderRow>
              {(weekDay) => (
                <Calendar.GridHeaderCell>{weekDay()}</Calendar.GridHeaderCell>
              )}
            </Calendar.GridHeaderRow>
          </Calendar.GridHeader>
          <Calendar.GridBody>
            {(weekIndex) => (
              <Calendar.GridBodyRow weekIndex={weekIndex()}>
                {(date) => (
                  <Show when={date()}>
                    {(day) => (
                      <Calendar.GridBodyCell date={day()}>
                        <Calendar.GridBodyCellTrigger />
                      </Calendar.GridBodyCell>
                    )}
                  </Show>
                )}
              </Calendar.GridBodyRow>
            )}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Body>
    </Calendar>
  );
}
