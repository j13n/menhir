import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { TestCalendar, dayCell } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";

const next = () => screen.getByRole("button", { name: "Next month" });

describe("<Calendar.Next />", () => {
  const { render } = createRenderer();
  const shown = () =>
    document.getElementById(
      screen.getByRole("grid").getAttribute("aria-labelledby")!,
    )!.textContent;

  it("shows the month after with next-press, and moves the focused day by a month", async () => {
    const onMonthChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        defaultValue="2027-01-31"
        locale="en-US"
        onMonthChange={onMonthChange}
      />
    ));

    await user.click(next());
    await afterFlush();

    expect(shown()).toBe("February 2027");
    expect(onMonthChange).toHaveBeenCalledWith("2027-02", {
      reason: "next-press",
      event: expect.any(MouseEvent),
    });
    expect(dayCell("2027-02-28")).toHaveAttribute("tabindex", "0");
  });

  it("is aria-disabled when the month after is wholly after max, and does nothing", async () => {
    const { user } = await render(() => (
      <TestCalendar defaultMonth="2026-12" max="2027-01-01" locale="en-US" />
    ));

    await user.click(next());
    await afterFlush();
    expect(shown()).toBe("January 2027");
    expect(next()).toHaveAttribute("aria-disabled", "true");
    expect(dayCell("2027-01-01")).toHaveAttribute("tabindex", "0");

    await user.click(next());
    await afterFlush();
    expect(shown()).toBe("January 2027");
    expect(next()).toHaveFocus();
  });

  it("warns in development when render does not render a <button>", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <Calendar.Root>
        <Calendar.Next render={(p) => <span {...p} />} />
      </Calendar.Root>
    ));

    expect(warn.mock.calls[0]![0]).toContain("Calendar.Next");
    warn.mockRestore();
  });
});

describeConformance(
  "<Calendar.Next />",
  (props) => (
    <Calendar.Root>
      <Calendar.Next {...props} />
    </Calendar.Root>
  ),
  { tagName: "BUTTON" },
);
