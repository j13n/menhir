import { DatePicker } from "@kobalte/core/date-picker";
import { Show } from "solid-js";

// Kobalte's date picker is a button that opens a calendar in a popover:
// there is no field to type a date in.
export default function DatePickerDemo() {
  return (
    <DatePicker selectionMode="single" class="stack">
      <DatePicker.Label>Date</DatePicker.Label>
      <DatePicker.Trigger>
        <DatePicker.Value>Pick a date</DatePicker.Value>
      </DatePicker.Trigger>
      <DatePicker.Portal>
        <DatePicker.Content class="popup padded">
          <DatePicker.Calendar class="calendar">
            <DatePicker.CalendarHeader class="row">
              <DatePicker.CalendarPrevTrigger>‹</DatePicker.CalendarPrevTrigger>
              <DatePicker.CalendarHeading />
              <DatePicker.CalendarNextTrigger>›</DatePicker.CalendarNextTrigger>
            </DatePicker.CalendarHeader>
            <DatePicker.CalendarBody>
              <DatePicker.CalendarGrid>
                <DatePicker.CalendarGridHeader>
                  <DatePicker.CalendarGridHeaderRow>
                    {(weekDay) => (
                      <DatePicker.CalendarGridHeaderCell>
                        {weekDay()}
                      </DatePicker.CalendarGridHeaderCell>
                    )}
                  </DatePicker.CalendarGridHeaderRow>
                </DatePicker.CalendarGridHeader>
                <DatePicker.CalendarGridBody>
                  {(weekIndex) => (
                    <DatePicker.CalendarGridBodyRow weekIndex={weekIndex()}>
                      {(date) => (
                        <Show when={date()}>
                          {(day) => (
                            <DatePicker.CalendarGridBodyCell date={day()}>
                              <DatePicker.CalendarGridBodyCellTrigger />
                            </DatePicker.CalendarGridBodyCell>
                          )}
                        </Show>
                      )}
                    </DatePicker.CalendarGridBodyRow>
                  )}
                </DatePicker.CalendarGridBody>
              </DatePicker.CalendarGrid>
            </DatePicker.CalendarBody>
          </DatePicker.Calendar>
        </DatePicker.Content>
      </DatePicker.Portal>
    </DatePicker>
  );
}
