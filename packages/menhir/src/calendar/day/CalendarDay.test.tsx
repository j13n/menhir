import { Errored } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { TestCalendar, dayCell } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";

describe("<Calendar.Day />", () => {
  const { render } = createRenderer();
  afterEach(() => vi.useRealTimers());

  it("is a <td> gridcell with the day of the month as text and the full date as its name", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" locale="en-US" />);

    const day = screen.getByRole("gridcell", {
      name: "Friday, December 4, 2026",
    });
    expect(day.tagName).toBe("TD");
    expect(day).toHaveTextContent(/^4$/);
  });

  it("writes the day and its name in locale, with the locale's digits", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" locale="ar-EG" />);

    const day = screen.getByRole("gridcell", {
      name: "الجمعة، ٤ ديسمبر ٢٠٢٦",
    });
    expect(day).toHaveTextContent(/^٤$/);
  });

  it("marks the chosen day with aria-selected and data-selected", async () => {
    await render(() => <TestCalendar defaultValue="2026-12-04" />);

    expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2026-12-04")).toHaveAttribute("data-selected", "");
    expect(dayCell("2026-12-05")).not.toHaveAttribute("aria-selected");
    expect(dayCell("2026-12-05")).not.toHaveAttribute("data-selected");
  });

  it("marks today with aria-current=date and data-today", async () => {
    await render(() => <TestCalendar today="2026-12-04" />);

    expect(dayCell("2026-12-04")).toHaveAttribute("aria-current", "date");
    expect(dayCell("2026-12-04")).toHaveAttribute("data-today", "");
    expect(dayCell("2026-12-05")).not.toHaveAttribute("aria-current");
    expect(dayCell("2026-12-05")).not.toHaveAttribute("data-today");
  });

  it("marks the days of the months before and after with data-outside-month", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" />);

    expect(dayCell("2026-11-30")).toHaveAttribute("data-outside-month", "");
    expect(dayCell("2027-01-03")).toHaveAttribute("data-outside-month", "");
    expect(dayCell("2026-12-01")).not.toHaveAttribute("data-outside-month");
    expect(dayCell("2026-12-31")).not.toHaveAttribute("data-outside-month");
  });

  describe("the tab stop", () => {
    const tabStops = () =>
      screen
        .getAllByRole("gridcell")
        .filter((cell) => cell.getAttribute("tabindex") === "0");

    it("is on the value's day, with -1 on the rest", async () => {
      await render(() => (
        <TestCalendar defaultValue="2026-12-04" today="2026-12-10" />
      ));

      expect(tabStops()).toEqual([dayCell("2026-12-04")]);
      expect(dayCell("2026-12-05")).toHaveAttribute("tabindex", "-1");
    });

    it("is on today without a value", async () => {
      await render(() => <TestCalendar today="2026-12-10" />);

      expect(tabStops()).toEqual([dayCell("2026-12-10")]);
    });

    it("is on today's day from the system's date once mounted", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 10, 12));
      await render(() => <TestCalendar />);

      expect(tabStops()).toEqual([dayCell("2026-12-10")]);
      expect(dayCell("2026-12-10")).toHaveAttribute("data-today", "");
    });

    it("is on the first available day of the month without a value or today in it", async () => {
      await render(() => (
        <TestCalendar
          defaultMonth="2026-12"
          today="2026-11-10"
          min="2026-12-03"
        />
      ));

      expect(tabStops()).toEqual([dayCell("2026-12-03")]);
    });
  });

  it("picks the day on a press, with item-press", async () => {
    const onValueChange = vi.fn();
    const onMonthChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        defaultMonth="2026-12"
        onValueChange={onValueChange}
        onMonthChange={onMonthChange}
      />
    ));

    await user.click(dayCell("2026-12-04"));
    await afterFlush();

    expect(onValueChange).toHaveBeenCalledWith("2026-12-04", {
      reason: "item-press",
      event: expect.any(MouseEvent),
    });
    expect(onMonthChange).not.toHaveBeenCalled();
    expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2026-12-04")).toHaveAttribute("tabindex", "0");
  });

  it("picks a day of another month on a press and shows its month, with item-press", async () => {
    const onMonthChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        defaultMonth="2026-12"
        locale="en-US"
        onMonthChange={onMonthChange}
      />
    ));

    await user.click(dayCell("2027-01-02"));
    await afterFlush();

    expect(onMonthChange).toHaveBeenCalledWith("2027-01", {
      reason: "item-press",
      event: expect.any(MouseEvent),
    });
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeVisible();
    expect(dayCell("2027-01-02")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2027-01-02")).not.toHaveAttribute("data-outside-month");
  });

  it("shows the month of a day of another month that cannot be picked on a press, readOnly or unavailable, and picks nothing", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <>
        <TestCalendar
          defaultValue="2026-12-04"
          readOnly
          locale="en-US"
          onValueChange={onValueChange}
        />
        <TestCalendar
          defaultValue="2026-12-04"
          isDateUnavailable={(date) => date === "2027-01-09"}
          locale="de-DE"
          onValueChange={onValueChange}
        />
      </>
    ));
    const [readOnly, unavailable] = screen.getAllByRole("grid");
    const day = (grid: HTMLElement, date: string) =>
      grid.querySelector<HTMLElement>(
        `td[aria-label="${new Intl.DateTimeFormat(grid === readOnly ? "en-US" : "de-DE", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date))}"]`,
      )!;

    for (const [grid, date, month] of [
      [readOnly, "2027-01-02", "January 2027"],
      [unavailable, "2027-01-09", "Januar 2027"],
    ] as const) {
      await user.click(day(grid, date));
      await afterFlush();
      expect(grid).toHaveAccessibleName(month);
      expect(day(grid, date)).toHaveFocus();
      expect(day(grid, date)).toHaveAttribute("tabindex", "0");
      expect(day(grid, date)).not.toHaveAttribute("aria-selected");
    }
    expect(onValueChange).not.toHaveBeenCalled();
  });

  describe("unavailable days", () => {
    it("by min, max and isDateUnavailable have aria-disabled and data-disabled", async () => {
      await render(() => (
        <TestCalendar
          defaultMonth="2026-12"
          min="2026-12-02"
          max="2026-12-30"
          isDateUnavailable={(date) => date === "2026-12-24"}
        />
      ));

      for (const date of ["2026-12-01", "2026-12-24", "2026-12-31"]) {
        expect(dayCell(date)).toHaveAttribute("aria-disabled", "true");
        expect(dayCell(date)).toHaveAttribute("data-disabled", "");
      }
      for (const date of ["2026-12-02", "2026-12-23", "2026-12-30"]) {
        expect(dayCell(date)).not.toHaveAttribute("aria-disabled");
        expect(dayCell(date)).not.toHaveAttribute("data-disabled");
      }
    });

    it("stay focusable, and a press, Enter or Space picks nothing", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestCalendar
          defaultValue="2026-12-23"
          isDateUnavailable={(date) => date === "2026-12-24"}
          onValueChange={onValueChange}
        />
      ));

      await user.click(dayCell("2026-12-24"));
      expect(dayCell("2026-12-24")).toHaveFocus();
      await user.keyboard("{Enter}");
      await user.keyboard(" ");
      await afterFlush();

      expect(onValueChange).not.toHaveBeenCalled();
      expect(dayCell("2026-12-23")).toHaveAttribute("aria-selected", "true");
    });

    it("show an app's value that is unavailable as chosen", async () => {
      await render(() => <TestCalendar value="2026-12-01" min="2026-12-02" />);

      expect(dayCell("2026-12-01")).toHaveAttribute("aria-selected", "true");
      expect(dayCell("2026-12-01")).toHaveAttribute("aria-disabled", "true");
    });
  });

  it("lets the consumer's children replace the day's number, and runs its onClick and onKeyDown", async () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const { user } = await render(() => (
      <Calendar.Root defaultMonth="2026-12">
        <Calendar.Grid>
          <Calendar.GridBody>
            {(week) => (
              <Calendar.Week week={week}>
                {(date) => (
                  <Calendar.Day
                    date={date}
                    onClick={onClick}
                    onKeyDown={onKeyDown}
                  >
                    <span>{Number(date.slice(8))}.</span>
                  </Calendar.Day>
                )}
              </Calendar.Week>
            )}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Root>
    ));

    expect(dayCell("2026-12-04")).toHaveTextContent(/^4\.$/);
    await user.click(dayCell("2026-12-04"));
    await user.keyboard("{ArrowRight}");

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(dayCell("2026-12-05")).toHaveFocus();
  });

  it("throws a descriptive error outside <Calendar.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <Calendar.Day date="2026-12-04" />
      </Errored>
    ));

    expect(
      screen.getByText(
        "Error: [menhir] Calendar parts must be placed within <Calendar.Root>.",
      ),
    ).toBeInTheDocument();
  });
});

describeConformance(
  "<Calendar.Day />",
  (props) => (
    <Calendar.Root>
      <table>
        <tbody>
          <tr>
            <Calendar.Day date="2026-12-04" {...props} />
          </tr>
        </tbody>
      </table>
    </Calendar.Root>
  ),
  { tagName: "TD" },
);
