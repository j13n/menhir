import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  fireEvent,
  isJSDOM,
  screen,
} from "#test-utils";

import { TestCalendar, dayCell } from "../../test/calendar/TestCalendar.tsx";

// Focuses the Day of `date` by Tab, from a button before the Calendar.
async function tabTo(
  user: Awaited<
    ReturnType<ReturnType<typeof createRenderer>["render"]>
  >["user"],
) {
  await user.click(screen.getByRole("button", { name: "Before" }));
  await user.tab();
  // Past Previous and Next to the grid.
  await user.tab();
  await user.tab();
}

describe("Calendar keys", () => {
  const { render } = createRenderer();

  const renderAt = (
    date: string,
    props: Parameters<typeof TestCalendar>[0] = {},
  ) =>
    render(() => (
      <>
        <button type="button">Before</button>
        <TestCalendar defaultValue={date} locale="en-US" {...props} />
        <button type="button">After</button>
      </>
    ));

  it("moves by a day with Right and Left, and by a week with Down and Up", async () => {
    const { user } = await renderAt("2026-12-16");
    await tabTo(user);
    expect(dayCell("2026-12-16")).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    await afterFlush();
    expect(dayCell("2026-12-17")).toHaveFocus();
    expect(dayCell("2026-12-17")).toHaveAttribute("tabindex", "0");
    expect(dayCell("2026-12-16")).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    await afterFlush();
    expect(dayCell("2026-12-15")).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    await afterFlush();
    expect(dayCell("2026-12-22")).toHaveFocus();

    await user.keyboard("{ArrowUp}{ArrowUp}");
    await afterFlush();
    expect(dayCell("2026-12-08")).toHaveFocus();
    // Moving picks nothing.
    expect(dayCell("2026-12-16")).toHaveAttribute("aria-selected", "true");
  });

  it.skipIf(isJSDOM)("mirrors Left and Right right to left", async () => {
    const { user } = await render(() => (
      <div dir="rtl">
        <button type="button">Before</button>
        <TestCalendar defaultValue="2026-12-16" locale="en-US" />
      </div>
    ));
    await tabTo(user);

    await user.keyboard("{ArrowLeft}");
    await afterFlush();
    expect(dayCell("2026-12-17")).toHaveFocus();

    await user.keyboard("{ArrowRight}{ArrowRight}");
    await afterFlush();
    expect(dayCell("2026-12-15")).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    await afterFlush();
    expect(dayCell("2026-12-22")).toHaveFocus();
  });

  it("moves to the week's first and last day with Home and End, from Monday by default", async () => {
    // Wednesday 16 December 2026.
    const { user } = await renderAt("2026-12-16");
    await tabTo(user);

    await user.keyboard("{Home}");
    await afterFlush();
    expect(dayCell("2026-12-14")).toHaveFocus();

    await user.keyboard("{End}");
    await afterFlush();
    expect(dayCell("2026-12-20")).toHaveFocus();
  });

  it("moves to the week's first and last day with Home and End, from Sunday", async () => {
    const { user } = await renderAt("2026-12-16", { firstDayOfWeek: 7 });
    await tabTo(user);

    await user.keyboard("{Home}");
    await afterFlush();
    expect(dayCell("2026-12-13")).toHaveFocus();

    await user.keyboard("{End}");
    await afterFlush();
    expect(dayCell("2026-12-19")).toHaveFocus();
  });

  it("moves by a month with Page Down and Page Up, the day clamped to the month's last", async () => {
    const onMonthChange = vi.fn();
    const { user } = await renderAt("2027-01-31", { onMonthChange });
    await tabTo(user);

    await user.keyboard("{PageDown}");
    await afterFlush();
    expect(dayCell("2027-02-28")).toHaveFocus();
    expect(screen.getByRole("grid", { name: "February 2027" })).toBeVisible();
    expect(onMonthChange).toHaveBeenLastCalledWith("2027-02", {
      reason: "arrow-key",
      event: expect.any(KeyboardEvent),
    });

    await user.keyboard("{PageUp}{PageUp}");
    await afterFlush();
    expect(dayCell("2026-12-28")).toHaveFocus();
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeVisible();
  });

  it("moves by a year with Shift and Page Down or Page Up, the day clamped", async () => {
    const { user } = await renderAt("2028-02-29");
    await tabTo(user);

    await user.keyboard("{Shift>}{PageDown}{/Shift}");
    await afterFlush();
    expect(dayCell("2029-02-28")).toHaveFocus();

    await user.keyboard("{Shift>}{PageUp}{/Shift}");
    await afterFlush();
    expect(dayCell("2028-02-28")).toHaveFocus();
  });

  it("shows the next month when a key crosses the month's edge, and focuses the day", async () => {
    const onMonthChange = vi.fn();
    const { user } = await renderAt("2026-12-31", { onMonthChange });
    await tabTo(user);

    await user.keyboard("{ArrowRight}");
    await afterFlush();

    expect(screen.getByRole("grid", { name: "January 2027" })).toBeVisible();
    expect(dayCell("2027-01-01")).toHaveFocus();
    expect(dayCell("2027-01-01")).not.toHaveAttribute("data-outside-month");
    expect(onMonthChange).toHaveBeenCalledWith("2027-01", {
      reason: "arrow-key",
      event: expect.any(KeyboardEvent),
    });

    await user.keyboard("{ArrowUp}");
    await afterFlush();
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeVisible();
    expect(dayCell("2026-12-25")).toHaveFocus();
  });

  it("picks the focused day with Enter and with Space", async () => {
    const onValueChange = vi.fn();
    const { user } = await renderAt("2026-12-16", { onValueChange });
    await tabTo(user);

    await user.keyboard("{ArrowRight}{Enter}");
    await afterFlush();
    expect(dayCell("2026-12-17")).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-17", {
      reason: "item-press",
      event: expect.any(KeyboardEvent),
    });

    await user.keyboard("{ArrowRight} ");
    await afterFlush();
    expect(dayCell("2026-12-18")).toHaveAttribute("aria-selected", "true");
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("stops at min and max, also across a month", async () => {
    const onMonthChange = vi.fn();
    const { user } = await renderAt("2026-12-03", {
      min: "2026-12-02",
      max: "2027-01-05",
      onMonthChange,
    });
    await tabTo(user);

    await user.keyboard("{ArrowUp}");
    await afterFlush();
    expect(dayCell("2026-12-02")).toHaveFocus();

    await user.keyboard("{ArrowLeft}{PageUp}");
    await afterFlush();
    expect(dayCell("2026-12-02")).toHaveFocus();
    expect(onMonthChange).not.toHaveBeenCalled();

    await user.keyboard("{PageDown}{PageDown}");
    await afterFlush();
    expect(dayCell("2027-01-05")).toHaveFocus();
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeVisible();
  });

  it("leaves a key with Alt, Control or Meta, and Shift with an arrow, to the browser", async () => {
    const { user } = await renderAt("2026-12-16");
    await tabTo(user);
    const day = dayCell("2026-12-16");

    for (const init of [
      { key: "ArrowRight", altKey: true },
      { key: "ArrowRight", ctrlKey: true },
      { key: "PageDown", metaKey: true },
      { key: "ArrowRight", shiftKey: true },
      { key: "Enter", ctrlKey: true },
    ]) {
      expect(fireEvent.keyDown(day, init)).toBe(true);
    }
    await afterFlush();
    expect(day).toHaveFocus();
    expect(day).toHaveAttribute("aria-selected", "true");
  });

  it("is one tab stop, on the focused day", async () => {
    const { user } = await renderAt("2026-12-16");
    await tabTo(user);
    await user.keyboard("{ArrowRight}");
    await afterFlush();

    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(dayCell("2026-12-17")).toHaveFocus();
  });
});
