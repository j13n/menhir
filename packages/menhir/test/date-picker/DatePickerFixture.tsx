// Rendered on the server and hydrated in the test, so both sides get the
// same tree: a Date Picker with no value and one with a value, closed.
import { Calendar } from "../../src/calendar/index.ts";
import { DatePicker } from "../../src/date-picker/index.ts";

function Picker(props: { name: string; label: string; defaultValue?: string }) {
  return (
    <DatePicker.Root
      name={props.name}
      defaultValue={props.defaultValue}
      locale="en-US"
      today="2026-12-04"
    >
      <DatePicker.Input aria-label={props.label} />
      <DatePicker.Trigger
        label={(date) =>
          date ? `Change ${props.label}, ${date}` : `Choose ${props.label}`
        }
      >
        📅
      </DatePicker.Trigger>
      <DatePicker.Popup
        aria-label={props.label}
        data-testid={`${props.name}-popup`}
      >
        <Calendar.Root>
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
        </Calendar.Root>
      </DatePicker.Popup>
    </DatePicker.Root>
  );
}

export default function DatePickerFixture() {
  return (
    <form>
      <Picker name="due" label="due date" />
      <Picker name="start" label="start date" defaultValue="2026-12-10" />
    </form>
  );
}
