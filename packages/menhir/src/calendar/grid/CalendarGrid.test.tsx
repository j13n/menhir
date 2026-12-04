import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { createRenderer, describeConformance, screen } from "#test-utils";

import { TestCalendar } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";

const rowTexts = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => [...row.children].map((cell) => cell.textContent));

describe("<Calendar.Grid />", () => {
  const { render } = createRenderer();

  it("is a <table role=grid> labelled by the Heading", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" locale="en-US" />);

    const grid = screen.getByRole("grid", { name: "December 2026" });
    expect(grid.tagName).toBe("TABLE");
  });

  it("GridHead calls its child with each weekday from Monday by default; HeadCell is a <th scope=col> with the short and long names", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" locale="en-US" />);

    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((header) => header.textContent)).toEqual([
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ]);
    expect(headers[0]).toHaveAttribute("aria-label", "Monday");
    expect(headers[0]).toHaveAttribute("scope", "col");
    expect(headers[0]!.tagName).toBe("TH");
    expect(headers[0]!.parentElement!.parentElement!.tagName).toBe("THEAD");
  });

  it("starts the week on firstDayOfWeek, and names the weekdays in locale", async () => {
    await render(() => (
      <TestCalendar defaultMonth="2026-12" locale="de-DE" firstDayOfWeek={7} />
    ));

    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((header) => header.textContent)).toEqual([
      "So",
      "Mo",
      "Di",
      "Mi",
      "Do",
      "Fr",
      "Sa",
    ]);
    expect(headers[0]).toHaveAttribute("aria-label", "Sonntag");
  });

  it("GridBody calls its child with six weeks of seven ISO dates; Week calls its child with each date", async () => {
    const weeks: string[][] = [];
    await render(() => (
      <Calendar.Root defaultMonth="2026-12">
        <Calendar.Grid>
          <Calendar.GridBody>
            {(week) => {
              weeks.push(week);
              return (
                <Calendar.Week week={week}>
                  {(date) => <Calendar.Day date={date} />}
                </Calendar.Week>
              );
            }}
          </Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Root>
    ));

    expect(weeks.map((week) => week[0])).toEqual([
      "2026-11-30",
      "2026-12-07",
      "2026-12-14",
      "2026-12-21",
      "2026-12-28",
      "2027-01-04",
    ]);
    expect(weeks[0]).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(screen.getAllByRole("row")[0]!.textContent).toBe("30123456");
    expect(screen.getAllByRole("gridcell")).toHaveLength(42);
    expect(document.querySelector("tbody")!.children).toHaveLength(6);
  });

  it("shows six weeks for a month that starts on the week's first day, and for February of a leap year", async () => {
    // February 2027 starts on a Monday and fills four weeks exactly.
    const [month, setMonth] = createSignal("2027-02");
    await render(() => <TestCalendar month={month()} />);

    expect(rowTexts()).toHaveLength(6);
    expect(rowTexts()[0]![0]).toBe("1");
    expect(rowTexts()[5]![6]).toBe("14");

    setMonth("2028-02");
    await vi.waitFor(() => expect(rowTexts()[0]![1]).toBe("1"));
    expect(rowTexts()).toHaveLength(6);
    expect(rowTexts()[4]).toEqual(["28", "29", "1", "2", "3", "4", "5"]);
  });

  it("keeps the elements of a week shown in both months when the month changes", async () => {
    const [month, setMonth] = createSignal("2026-12");
    await render(() => <TestCalendar month={month()} />);
    const lastWeek = screen.getAllByRole("row")[5]!;
    expect(lastWeek.textContent).toBe("28293031123");

    setMonth("2027-01");
    await vi.waitFor(() =>
      expect(screen.getAllByRole("row")[1]).toBe(lastWeek),
    );
  });
});

describeConformance(
  "<Calendar.Grid />",
  (props) => (
    <Calendar.Root>
      <Calendar.Grid {...props} />
    </Calendar.Root>
  ),
  { tagName: "TABLE" },
);

describeConformance(
  "<Calendar.GridHead />",
  (props) => (
    <Calendar.Root>
      <table>
        <Calendar.GridHead {...props}>{() => null}</Calendar.GridHead>
      </table>
    </Calendar.Root>
  ),
  { tagName: "THEAD" },
);

describeConformance(
  "<Calendar.HeadCell />",
  (props) => (
    <Calendar.Root>
      <table>
        <thead>
          <tr>
            <Calendar.HeadCell weekday={1} {...props} />
          </tr>
        </thead>
      </table>
    </Calendar.Root>
  ),
  { tagName: "TH" },
);

describeConformance(
  "<Calendar.GridBody />",
  (props) => (
    <Calendar.Root>
      <table>
        <Calendar.GridBody {...props}>{() => null}</Calendar.GridBody>
      </table>
    </Calendar.Root>
  ),
  { tagName: "TBODY" },
);

describeConformance(
  "<Calendar.Week />",
  (props) => (
    <Calendar.Root>
      <table>
        <tbody>
          <Calendar.Week week={[]} {...props}>
            {() => null}
          </Calendar.Week>
        </tbody>
      </table>
    </Calendar.Root>
  ),
  { tagName: "TR" },
);
