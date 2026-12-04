import type { ComponentExampleProps } from "../../components/ComponentExample";

import CssExample from "./css/DatePickerExample";
import cssExampleCode from "./css/DatePickerExample.tsx?highlight";
import cssCode from "./css/date-picker.css?highlight";
import inAFieldCode from "./in-a-field/DatePickerInAField.tsx?highlight";
import nativeDateInputCode from "./native-date-input/NativeDateInput.tsx?highlight";
import TailwindExample from "./tailwind/DatePickerExample";
import tailwindExampleCode from "./tailwind/DatePickerExample.tsx?highlight";
import todayCode from "./today/DatePickerToday.tsx?highlight";

/** The Date Picker page's example, with plain CSS and with Tailwind CSS. */
export const datePickerExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "DatePickerExample.tsx", code: cssExampleCode },
      { name: "date-picker.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "DatePickerExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the Date Picker page's further sections, by their id. */
export const datePickerSectionCode = {
  "in-a-field": inAFieldCode,
  today: todayCode,
  "native-date-input": nativeDateInputCode,
};
