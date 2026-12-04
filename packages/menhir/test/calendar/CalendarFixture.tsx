// Rendered on the server and hydrated in the test, so both sides get the
// same tree. No value and no `today`: the month shown first is the system's.
import { TestCalendar } from "./TestCalendar.tsx";

export default function CalendarFixture() {
  return (
    <form>
      <TestCalendar name="date" locale="en-US" />
    </form>
  );
}
