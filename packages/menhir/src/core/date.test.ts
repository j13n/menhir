import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fromUTC,
  isDateAvailable,
  isISODate,
  readISODate,
  systemToday,
  toUTC,
} from "./date.ts";

describe("ISO dates", () => {
  it("reads an ISO date as midnight UTC and writes back the same", () => {
    expect(toUTC("2026-12-04").getTime()).toBe(Date.UTC(2026, 11, 4));
    for (const date of [
      "2026-12-04",
      "2026-01-31",
      "2028-02-29",
      "1999-12-31",
      "2000-01-01",
    ]) {
      expect(fromUTC(toUTC(date))).toBe(date);
    }
  });
});

describe("isISODate", () => {
  it("takes a valid YYYY-MM-DD date, leap days included", () => {
    for (const date of ["2026-12-04", "2028-02-29", "2000-02-29", "0001-01-01"])
      expect(isISODate(date), date).toBe(true);
  });

  it("refuses a day the month has not, a month past 12, another format and anything else", () => {
    for (const text of [
      "2026-02-30",
      "2027-02-29",
      "1900-02-29",
      "2026-13-01",
      "2026-00-10",
      "2026-12-00",
      "2026-2-3",
      "26-12-04",
      "+002026-12-04",
      "2026-12-04T00:00",
      "2026-12-04 ",
      "2026/12/04",
      "04.12.2026",
      "",
      "hello",
    ])
      expect(isISODate(text), text).toBe(false);
  });
});

describe("readISODate", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns an ISO date, an ISO month with month, or an absent value, as it is, without a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(readISODate("Calendar", "min", "2026-12-04")).toBe("2026-12-04");
    expect(readISODate("Calendar", "month", "2026-12", true)).toBe("2026-12");
    expect(readISODate("Calendar", "value", null)).toBe(null);
    expect(readISODate("Calendar", "value", undefined)).toBe(undefined);
    expect(warn).not.toHaveBeenCalled();
  });

  it("reads anything else as null, with a warning naming the component and the prop", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(readISODate("DatePicker", "max", "2026-02-30")).toBe(null);
    expect(warn).toHaveBeenCalledWith(
      '[menhir] DatePicker ignored max="2026-02-30", which is not an ISO date, such as "2026-12-04".',
    );
    expect(readISODate("Calendar", "month", "2026-13", true)).toBe(null);
    expect(warn).toHaveBeenLastCalledWith(
      '[menhir] Calendar ignored month="2026-13", which is not an ISO month, such as "2026-12".',
    );
  });
});

describe("systemToday", () => {
  afterEach(() => vi.useRealTimers());

  it("is the local date, not the UTC one", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // Late in the evening, local time: a time zone west of UTC is already on
    // the next day in UTC, and one east of it is not.
    vi.setSystemTime(new Date(2026, 11, 4, 23, 30));
    expect(systemToday()).toBe("2026-12-04");
    vi.setSystemTime(new Date(2026, 11, 4, 0, 30));
    expect(systemToday()).toBe("2026-12-04");
  });
});

describe("isDateAvailable", () => {
  it("is inside min and max, inclusive", () => {
    expect(isDateAvailable("2026-12-04", "2026-12-04", "2026-12-04")).toBe(
      true,
    );
    expect(isDateAvailable("2026-12-03", "2026-12-04")).toBe(false);
    expect(isDateAvailable("2026-12-05", undefined, "2026-12-04")).toBe(false);
    expect(isDateAvailable("2027-01-01", "2026-12-04", "2027-01-01")).toBe(
      true,
    );
    expect(isDateAvailable("2026-12-04")).toBe(true);
  });

  it("is ruled out by isDateUnavailable", () => {
    const weekend = (date: string) => toUTC(date).getUTCDay() % 6 === 0;
    expect(isDateAvailable("2026-12-05", undefined, undefined, weekend)).toBe(
      false,
    );
    expect(isDateAvailable("2026-12-04", undefined, undefined, weekend)).toBe(
      true,
    );
  });
});
