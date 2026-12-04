import { dateFormatter, isISODate } from "../core/date.ts";

/**
 * How the Input writes a date: two-digit day and month and the full year,
 * in the locale's order and digits, in the Gregorian calendar, the ISO
 * date's, so that it reads back as typed (README, "Typing").
 */
export const inputFormatter = (
  locale: Intl.LocalesArgument,
): Intl.DateTimeFormat =>
  dateFormatter(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    calendar: "gregory",
  });

/**
 * Reads a date typed in the formatter's locale back to an ISO date:
 * `undefined` when it is not one, `null` when the text is empty. Day,
 * month and year come in the order the formatter writes them; any run of
 * characters that are not digits separates them; the year needs four
 * digits, the day and month one or two. The locale's digits are read, and
 * ASCII digits too. An ISO date is always read.
 */
export function parseDate(
  formatter: Intl.DateTimeFormat,
  text: string,
): string | null | undefined {
  text = text.trim();
  if (!text) return null;
  if (isISODate(text)) return text;
  const { locale, numberingSystem } = formatter.resolvedOptions();
  const digits = new Intl.NumberFormat(locale, {
    numberingSystem,
    useGrouping: false,
  }).format(9876543210);
  // The locale's digits, such as Arabic-Indic ones, as ASCII ones.
  let plain = "";
  for (const char of text) {
    const digit = digits.indexOf(char);
    plain += digit < 0 ? char : 9 - digit;
  }
  const groups = plain.split(/\D+/).filter(Boolean);
  const order = formatter
    .formatToParts(0)
    .map((part) => part.type)
    .filter((type) => type === "day" || type === "month" || type === "year");
  if (groups.length !== 3 || order.length !== 3) return;
  const parts: Record<string, string> = {};
  order.forEach((type, index) => (parts[type] = groups[index]!));
  const { day, month, year } = parts as Record<
    "day" | "month" | "year",
    string
  >;
  if (year.length !== 4 || day.length > 2 || month.length > 2) return;
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  return isISODate(date) ? date : undefined;
}
