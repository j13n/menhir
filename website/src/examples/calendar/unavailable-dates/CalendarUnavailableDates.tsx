import { Calendar } from "menhir/calendar";

// Saturday and Sunday: getUTCDay() is 6 and 0. An ISO date is read in UTC.
const isWeekend = (date: string) => new Date(date).getUTCDay() % 6 === 0;

export default function CalendarUnavailableDates() {
  return (
    <Calendar.Root
      name="delivery"
      min="2026-12-07"
      max="2027-01-29"
      defaultMonth="2026-12"
      locale="en-US"
      isDateUnavailable={isWeekend}
    >
      <Calendar.Previous aria-label="Previous month">‹</Calendar.Previous>
      <Calendar.Heading />
      <Calendar.Next aria-label="Next month">›</Calendar.Next>
      <Calendar.Grid>
        <Calendar.GridHead>
          {(weekday) => <Calendar.HeadCell weekday={weekday} />}
        </Calendar.GridHead>
        <Calendar.GridBody>
          {(week) => (
            <Calendar.Week week={week}>
              {(date) => <Calendar.Day date={date} />}
            </Calendar.Week>
          )}
        </Calendar.GridBody>
      </Calendar.Grid>
    </Calendar.Root>
  );
}
