import { DateField } from "@kobalte/core/date-field";

export default function DateFieldDemo() {
  return (
    <DateField class="stack">
      <DateField.Label>Date of birth</DateField.Label>
      <DateField.Input class="time-input">
        {(segment) => (
          <DateField.Segment class="time-segment" segment={segment()} />
        )}
      </DateField.Input>
    </DateField>
  );
}
