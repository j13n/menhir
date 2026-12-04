import { Errored } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { TestCalendar, dayCell } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";

const previous = () => screen.getByRole("button", { name: "Previous month" });
const heading = () => screen.getByRole("grid").getAttribute("aria-labelledby");

describe("<Calendar.Previous />", () => {
  const { render } = createRenderer();
  const shown = () => document.getElementById(heading()!)!.textContent;

  it("is a <button type=button> with the consumer's name", async () => {
    await render(() => <TestCalendar />);

    expect(previous().tagName).toBe("BUTTON");
    expect(previous()).toHaveAttribute("type", "button");
  });

  it("shows the month before with previous-press, and moves the focused day by a month", async () => {
    const onMonthChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        defaultValue="2027-03-31"
        locale="en-US"
        onMonthChange={onMonthChange}
      />
    ));

    await user.click(previous());
    await afterFlush();

    expect(shown()).toBe("February 2027");
    expect(onMonthChange).toHaveBeenCalledWith("2027-02", {
      reason: "previous-press",
      event: expect.any(MouseEvent),
    });
    expect(dayCell("2027-02-28")).toHaveAttribute("tabindex", "0");
    expect(previous()).toHaveFocus();

    await user.click(previous());
    await afterFlush();
    expect(shown()).toBe("January 2027");
    expect(dayCell("2027-01-28")).toHaveAttribute("tabindex", "0");
  });

  it("is aria-disabled when the month before is wholly before min, does nothing, and keeps focus", async () => {
    const onMonthChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        defaultMonth="2027-01"
        min="2026-12-31"
        locale="en-US"
        onMonthChange={onMonthChange}
      />
    ));
    expect(previous()).not.toHaveAttribute("aria-disabled");

    await user.click(previous());
    await afterFlush();
    expect(shown()).toBe("December 2026");
    expect(previous()).toHaveAttribute("aria-disabled", "true");
    expect(previous()).toHaveAttribute("data-disabled", "");
    expect(previous()).not.toBeDisabled();
    expect(previous()).toHaveFocus();
    expect(dayCell("2026-12-31")).toHaveAttribute("tabindex", "0");

    await user.click(previous());
    await afterFlush();
    expect(shown()).toBe("December 2026");
    expect(onMonthChange).toHaveBeenCalledTimes(1);
  });

  it("is natively disabled while the Calendar is disabled", async () => {
    await render(() => <TestCalendar disabled />);

    expect(previous()).toBeDisabled();
    expect(previous()).not.toHaveAttribute("aria-disabled");
  });

  it("warns in development when render does not render a <button>", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <Calendar.Root>
        <Calendar.Previous render={(p) => <span {...p} />} />
      </Calendar.Root>
    ));

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toContain("Calendar.Previous");
    warn.mockRestore();
  });

  it("throws a descriptive error outside <Calendar.Root>", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <Calendar.Previous />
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
  "<Calendar.Previous />",
  (props) => (
    <Calendar.Root>
      <Calendar.Previous {...props} />
    </Calendar.Root>
  ),
  { tagName: "BUTTON" },
);
