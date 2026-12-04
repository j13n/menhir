import calendarSize from "virtual:menhir-sizes/calendar";

import { calendarDoc } from "../../../componentDocs/calendar";
import ComponentPage from "../../../components/ComponentPage";
import {
  calendarExample,
  calendarSectionCode,
} from "../../../examples/calendar";

export default function CalendarPage() {
  return (
    <ComponentPage
      {...calendarDoc}
      size={calendarSize}
      example={calendarExample}
      sectionCode={calendarSectionCode}
    />
  );
}
