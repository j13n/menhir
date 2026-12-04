import { Calendar } from "menhir/calendar";
import { DatePicker } from "menhir/date-picker";
import { createSignal } from "solid-js";

/** Today on the browser's clock, as an ISO date. */
function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

export default function DatePickerToday() {
  const [date, setDate] = createSignal<string | null>(null);
  return (
    <div>
      <label for="delivery">Delivery</label>
      <DatePicker.Root
        id="delivery"
        name="delivery"
        locale="en-US"
        value={date()}
        onValueChange={(value) => setDate(value)}
      >
        <DatePicker.Input />
        <DatePicker.Trigger
          label={(date) => (date ? `Change date, ${date}` : "Choose date")}
        >
          📅
        </DatePicker.Trigger>
        <DatePicker.Popup aria-label="Choose date">
          <Calendar.Root>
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
        </DatePicker.Popup>
      </DatePicker.Root>
      {/* Read when pressed, in the browser, so the server needs no date. */}
      <button type="button" onClick={() => setDate(today())}>
        Today
      </button>
    </div>
  );
}
