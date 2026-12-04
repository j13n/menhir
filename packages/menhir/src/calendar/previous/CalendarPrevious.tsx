import { renderMonthButton } from "../monthButton.tsx";
import type { MonthButtonProps } from "../monthButton.tsx";

export type CalendarPreviousProps = MonthButtonProps;

/**
 * Shows the month before: a `<button type="button">`. It has no text of its
 * own: name it, such as "Previous month".
 */
export function CalendarPrevious(props: CalendarPreviousProps) {
  return renderMonthButton(props, -1, "Calendar.Previous");
}
