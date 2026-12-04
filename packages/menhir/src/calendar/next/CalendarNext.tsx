import { renderMonthButton } from "../monthButton.tsx";
import type { MonthButtonProps } from "../monthButton.tsx";

export type CalendarNextProps = MonthButtonProps;

/**
 * Shows the month after: a `<button type="button">`. It has no text of its
 * own: name it, such as "Next month".
 */
export function CalendarNext(props: CalendarNextProps) {
  return renderMonthButton(props, 1, "Calendar.Next");
}
