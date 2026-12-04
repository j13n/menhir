// The test list and the cases left out are in README.md.
import { describe, expect, it } from "vitest";

import { inputFormatter, parseDate } from "./parse.ts";

const parse = (locale: string, text: string) =>
  parseDate(inputFormatter(locale), text);

describe("parseDate", () => {
  it("reads day, month and year in the locale's order", () => {
    expect(parse("en-US", "12/04/2026")).toBe("2026-12-04");
    expect(parse("de-DE", "04.12.2026")).toBe("2026-12-04");
    expect(parse("en-GB", "04/12/2026")).toBe("2026-12-04");
    expect(parse("ja-JP", "2026/12/04")).toBe("2026-12-04");
  });

  it("takes any run of non-digits as a separator, and one-digit days and months", () => {
    expect(parse("de-DE", "4.12.2026")).toBe("2026-12-04");
    expect(parse("de-DE", "04 / 12 / 2026")).toBe("2026-12-04");
    expect(parse("de-DE", "4-12-2026")).toBe("2026-12-04");
    expect(parse("en-US", " 2/3/2026 ")).toBe("2026-02-03");
  });

  it("always reads an ISO date", () => {
    expect(parse("en-US", "2026-12-04")).toBe("2026-12-04");
    expect(parse("de-DE", "2026-12-04")).toBe("2026-12-04");
    expect(parse("ar-EG", "2026-12-04")).toBe("2026-12-04");
  });

  it("reads the locale's digits, and ASCII digits too", () => {
    // ar-EG writes day/month/year in Arabic-Indic digits.
    expect(parse("ar-EG", "٠٤/١٢/٢٠٢٦")).toBe("2026-12-04");
    expect(parse("ar-EG", "04/12/2026")).toBe("2026-12-04");
  });

  it("refuses a day its month has not, a two-digit year, the wrong number of groups and text with no digits; empty text is null", () => {
    expect(parse("en-GB", "31/02/2026")).toBeUndefined();
    expect(parse("en-US", "13/01/2026")).toBeUndefined();
    expect(parse("en-US", "12/4/26")).toBeUndefined();
    expect(parse("en-US", "12/2026")).toBeUndefined();
    expect(parse("en-US", "12/04/2026/1")).toBeUndefined();
    expect(parse("en-US", "123/04/2026")).toBeUndefined();
    expect(parse("en-US", "hello")).toBeUndefined();
    expect(parse("en-US", "")).toBeNull();
    expect(parse("en-US", "   ")).toBeNull();
  });

  it("reads the Input's format back as the same date in every locale tried", () => {
    for (const locale of [
      "en-US",
      "en-GB",
      "de-DE",
      "fr-FR",
      "ja-JP",
      "ko-KR",
      "ar-EG",
      "fa-IR",
      "th-TH",
      "hi-IN",
    ]) {
      const formatter = inputFormatter(locale);
      for (const date of ["2026-12-04", "2028-02-29", "1999-01-31"]) {
        expect([
          locale,
          parseDate(formatter, formatter.format(new Date(date))),
        ]).toEqual([locale, date]);
      }
    }
  });
});
