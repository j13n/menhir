import { Calendar } from "menhir/calendar";
import { DatePicker } from "menhir/date-picker";
import { Field } from "menhir/field";

const locale = "de-DE";

/** The locale's numeric order as a hint, such as "dd.mm.yyyy". */
const formatHint = (locale: string) =>
  new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .formatToParts(0)
    .map(({ type, value }) =>
      type === "day"
        ? "dd"
        : type === "month"
          ? "mm"
          : type === "year"
            ? "yyyy"
            : value,
    )
    .join("");

export default function DatePickerInAField() {
  return (
    <Field.Root name="start">
      <Field.Label>Start date</Field.Label>
      <Field.Control
        required
        render={(p) => (
          <DatePicker.Root {...p} locale={locale} min="2026-01-01">
            <DatePicker.Input />
            <DatePicker.Trigger
              label={(date) =>
                date ? `Datum ändern, ${date}` : "Datum wählen"
              }
            >
              📅
            </DatePicker.Trigger>
            <DatePicker.Popup aria-label="Datum wählen">
              <Calendar.Root>
                <Calendar.Previous aria-label="Vorheriger Monat">
                  ‹
                </Calendar.Previous>
                <Calendar.Heading />
                <Calendar.Next aria-label="Nächster Monat">›</Calendar.Next>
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
            </DatePicker.Popup>
          </DatePicker.Root>
        )}
      />
      <Field.Description>{formatHint(locale)}</Field.Description>
      <Field.Error />
    </Field.Root>
  );
}
