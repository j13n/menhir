import type { ComponentExampleProps } from "../../components/ComponentExample";

import CssExample from "./css/CalendarExample";
import cssExampleCode from "./css/CalendarExample.tsx?highlight";
import cssCode from "./css/calendar.css?highlight";
import nativeDateInputCode from "./native-date-input/NativeDateInput.tsx?highlight";
import otherMonthsCode from "./other-months/hide-other-months.css?highlight";
import TailwindExample from "./tailwind/CalendarExample";
import tailwindExampleCode from "./tailwind/CalendarExample.tsx?highlight";
import unavailableDatesCode from "./unavailable-dates/CalendarUnavailableDates.tsx?highlight";

/** The Calendar page's example, with plain CSS and with Tailwind CSS. */
export const calendarExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "CalendarExample.tsx", code: cssExampleCode },
      { name: "calendar.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "CalendarExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the Calendar page's further sections, by their id. */
export const calendarSectionCode = {
  "unavailable-dates": unavailableDatesCode,
  "other-months": otherMonthsCode,
  "native-date-input": nativeDateInputCode,
};
