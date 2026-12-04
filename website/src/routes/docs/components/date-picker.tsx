import datePickerSize from "virtual:menhir-sizes/date-picker";

import { datePickerDoc } from "../../../componentDocs/date-picker";
import ComponentPage from "../../../components/ComponentPage";
import {
  datePickerExample,
  datePickerSectionCode,
} from "../../../examples/date-picker";

export default function DatePickerPage() {
  return (
    <ComponentPage
      {...datePickerDoc}
      size={datePickerSize}
      example={datePickerExample}
      sectionCode={datePickerSectionCode}
    />
  );
}
