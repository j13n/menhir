// Rendered on the server and hydrated in the test, so both sides get the
// same tree. A controlled value, and `today` given.
import { createSignal } from "solid-js";

import { TestCalendar } from "./TestCalendar.tsx";

export default function CalendarValueFixture() {
  const [date, setDate] = createSignal<string | null>("2026-12-04");
  return (
    <form>
      <TestCalendar
        name="date"
        locale="en-US"
        value={date()}
        onValueChange={setDate}
        today="2026-12-10"
      />
      <output data-testid="date">{String(date())}</output>
    </form>
  );
}
