import { Calendar } from "menhir/calendar";
import { DatePicker } from "menhir/date-picker";

import "./date-picker.css";

export default function DatePickerExample() {
  return (
    <div class="date-field">
      <label for="due">Due date</label>
      <DatePicker.Root id="due" name="due" locale="en-US" class="date-picker">
        <DatePicker.Input class="input" />
        <DatePicker.Trigger
          class="trigger"
          label={(date) => (date ? `Change date, ${date}` : "Choose date")}
        >
          📅
        </DatePicker.Trigger>
        <DatePicker.Popup aria-label="Choose date" class="popup" sideOffset={4}>
          <Calendar.Root class="calendar">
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
                {(weekday) => (
                  <Calendar.HeadCell weekday={weekday} class="weekday" />
                )}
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
        </DatePicker.Popup>
      </DatePicker.Root>
    </div>
  );
}
