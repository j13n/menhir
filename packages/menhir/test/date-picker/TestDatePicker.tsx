// Every part of a Date Picker, with a Calendar in its Popup, for the
// tests: the props go to the Root, and `calendar` to the Calendar's Root.
import { omit } from "solid-js";

import type { CalendarRootProps } from "../../src/calendar/root/CalendarRoot.tsx";
import { DatePicker } from "../../src/date-picker/index.ts";
import type { DatePickerRootProps } from "../../src/date-picker/root/DatePickerRoot.tsx";
import { TestCalendar } from "../calendar/TestCalendar.tsx";

export function TestDatePicker(
  props: DatePickerRootProps & { calendar?: CalendarRootProps },
) {
  const rootProps = omit(props, "calendar", "children");
  return (
    <DatePicker.Root locale="en-US" {...rootProps}>
      <DatePicker.Input aria-label="Due date" />
      <DatePicker.Trigger
        label={(date) => (date ? `Change date, ${date}` : "Choose date")}
      >
        📅
      </DatePicker.Trigger>
      <DatePicker.Popup aria-label="Calendar" data-testid="popup">
        <TestCalendar {...props.calendar} />
      </DatePicker.Popup>
      {props.children}
    </DatePicker.Root>
  );
}
