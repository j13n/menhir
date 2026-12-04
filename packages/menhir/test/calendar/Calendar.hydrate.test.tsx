import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  renderOnServer,
  screen,
} from "#test-utils";

import { systemToday } from "../../src/core/date.ts";
import CalendarFixture from "./CalendarFixture.tsx";
import CalendarValueFixture from "./CalendarValueFixture.tsx";
import { dayCell } from "./TestCalendar.tsx";

const grid = () => screen.getByRole("grid");
const shown = () =>
  document.getElementById(grid().getAttribute("aria-labelledby")!)!;
const hidden = () =>
  document.querySelector<HTMLInputElement>('input[type="date"]')!;
const tabStops = () =>
  screen
    .getAllByRole("gridcell")
    .filter((cell) => cell.getAttribute("tabindex") === "0");
// The month's name as the fixtures write it, from its ISO month.
const monthName = (month: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01"));

describe("<Calendar.Root /> hydration", () => {
  const { render } = createRenderer();
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("has the heading, the grid and its days in the server HTML with no value, the first day as the tab stop and no day as today", async () => {
    const container = await renderOnServer(
      "/test/calendar/CalendarFixture.tsx",
    );
    const month = systemToday().slice(0, 7);

    expect(shown()).toHaveTextContent(monthName(month));
    expect(shown()).toHaveAttribute("aria-live", "polite");
    expect(shown()).toHaveAttribute("data-month", month);
    expect(grid()).toHaveAccessibleName(monthName(month));
    expect(screen.getAllByRole("gridcell")).toHaveLength(42);
    expect(tabStops()).toEqual([dayCell(month + "-01")]);
    expect(container.querySelector("[data-today]")).toBeNull();
    expect(container.querySelector("[aria-current]")).toBeNull();
    expect(hidden()).toHaveAttribute("name", "date");
    expect(hidden()).toHaveAttribute("value", "");
    // Nothing hydrates it, so cleanup would not remove it.
    container.remove();
  });

  it("has the chosen day, the tab stop and the hidden input's value in the server HTML with a value", async () => {
    const container = await renderOnServer(
      "/test/calendar/CalendarValueFixture.tsx",
    );

    expect(shown()).toHaveTextContent("December 2026");
    expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
    expect(tabStops()).toEqual([dayCell("2026-12-04")]);
    // `today` is given, so the server marks it.
    expect(dayCell("2026-12-10")).toHaveAttribute("aria-current", "date");
    expect(hidden()).toHaveAttribute("value", "2026-12-04");
    container.remove();
  });

  it("adopts the server's elements without warnings, then marks today; a change of month and a pick change the grid and the form's data afterwards", async () => {
    const container = await renderOnServer(
      "/test/calendar/CalendarFixture.tsx",
    );
    const serverGrid = container.querySelector('[role="grid"]');
    const today = systemToday();

    // A hydration mismatch is reported on the console, not thrown.
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    const { user } = await render(() => <CalendarFixture />, {
      hydrate: container,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(grid()).toBe(serverGrid);
    await afterFlush();
    expect(dayCell(today)).toHaveAttribute("data-today", "");
    expect(dayCell(today)).toHaveAttribute("aria-current", "date");
    expect(tabStops()).toEqual([dayCell(today)]);

    await user.click(screen.getByRole("button", { name: "Next month" }));
    await afterFlush();
    const next = new Date(today);
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const nextMonth = next.toISOString().slice(0, 7);
    expect(shown()).toHaveTextContent(monthName(nextMonth));

    await user.click(dayCell(nextMonth + "-15"));
    await afterFlush();
    expect(dayCell(nextMonth + "-15")).toHaveAttribute("aria-selected", "true");
    expect(new FormData(container.querySelector("form")!).get("date")).toBe(
      nextMonth + "-15",
    );
  });

  it("picks after hydration with a controlled value", async () => {
    const container = await renderOnServer(
      "/test/calendar/CalendarValueFixture.tsx",
    );
    const { user } = await render(() => <CalendarValueFixture />, {
      hydrate: container,
    });

    await user.click(dayCell("2026-12-20"));
    await afterFlush();

    expect(screen.getByTestId("date")).toHaveTextContent("2026-12-20");
    expect(dayCell("2026-12-20")).toHaveAttribute("aria-selected", "true");
    expect(new FormData(container.querySelector("form")!).get("date")).toBe(
      "2026-12-20",
    );
  });

  it("keeps the month the server rendered when the browser's date is in another month", async () => {
    const container = await renderOnServer(
      "/test/calendar/CalendarFixture.tsx",
    );
    const serverMonth = systemToday().slice(0, 7);
    // The browser's clock, two months on from the server's.
    const later = new Date();
    later.setDate(1);
    later.setMonth(later.getMonth() + 2);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(later);

    const { user } = await render(() => <CalendarFixture />, {
      hydrate: container,
    });
    await afterFlush();

    expect(shown()).toHaveTextContent(monthName(serverMonth));
    expect(shown()).toHaveAttribute("data-month", serverMonth);
    expect(container.querySelector("[data-today]")).toBeNull();

    await user.click(dayCell(serverMonth + "-10"));
    await afterFlush();
    expect(dayCell(serverMonth + "-10")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(shown()).toHaveTextContent(monthName(serverMonth));
  });
});
