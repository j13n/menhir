// A Calendar inside a Date Picker's Popup. The test list and the cases left
// out are in README.md.
import { afterEach, describe, expect, it, vi } from "vitest";

import { afterFlush, createRenderer, isJSDOM, screen } from "#test-utils";

import { dayCell } from "../../test/calendar/TestCalendar.tsx";
import { TestDatePicker } from "../../test/date-picker/TestDatePicker.tsx";
import {
  input,
  popup,
  shown,
  trigger,
} from "../../test/date-picker/queries.ts";
import { stubPopover } from "../../test/popover/stubPopover.ts";
import { systemToday } from "../core/date.ts";

const heading = () =>
  document.getElementById(
    screen.getByRole("grid", { hidden: true }).getAttribute("aria-labelledby")!,
  )!;
/** The Day of an ISO date, by its full date in German. */
const tag = (date: string) =>
  document.querySelector(
    `td[aria-label="${new Intl.DateTimeFormat("de-DE", { dateStyle: "full", timeZone: "UTC" }).format(new Date(date))}"]`,
  )!;
const weekdays = () =>
  screen
    .getAllByRole("columnheader", { hidden: true })
    .map((cell) => cell.textContent);

/** Opens the popup with Down Arrow in the Input. */
async function openByKey(
  user: Awaited<
    ReturnType<ReturnType<typeof createRenderer>["render"]>
  >["user"],
) {
  input().focus();
  await user.keyboard("{ArrowDown}");
  await afterFlush();
}

describe("a Calendar inside <DatePicker.Popup />", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  describe("opening", () => {
    it("focuses the chosen day, in its month", async () => {
      const { user } = await render(() => (
        <TestDatePicker defaultValue="2027-03-15" today="2026-12-04" />
      ));

      await openByKey(user);

      expect(heading()).toHaveTextContent("March 2027");
      expect(document.activeElement).toBe(dayCell("2027-03-15"));
    });

    it("focuses today with no chosen day", async () => {
      const { user } = await render(() => (
        <TestDatePicker today="2026-12-04" />
      ));

      await user.click(trigger());
      await afterFlush();

      expect(heading()).toHaveTextContent("December 2026");
      expect(document.activeElement).toBe(dayCell("2026-12-04"));
    });

    it("focuses the system's today without a today prop", async () => {
      const { user } = await render(() => <TestDatePicker />);

      await user.click(trigger());
      await afterFlush();

      expect(document.activeElement).toBe(dayCell(systemToday()));
    });

    it("focuses the nearest available day when today is unavailable, inside min and max", async () => {
      // Saturday 5 December 2026: Friday the 4th is nearer than Monday.
      const weekend = (date: string) =>
        [0, 6].includes(new Date(date).getUTCDay());
      const { user } = await render(() => (
        <>
          <TestDatePicker today="2026-12-05" isDateUnavailable={weekend} />
        </>
      ));
      await user.click(trigger());
      await afterFlush();
      expect(document.activeElement).toBe(dayCell("2026-12-04"));
    });

    it("focuses min when today is before it", async () => {
      const { user } = await render(() => (
        <TestDatePicker today="2026-12-04" min="2027-02-10" />
      ));

      await user.click(trigger());
      await afterFlush();

      expect(heading()).toHaveTextContent("February 2027");
      expect(document.activeElement).toBe(dayCell("2027-02-10"));
    });
  });

  describe("picking", () => {
    it("sets the value with item-press, closes with item-press, and focuses the Input after the Trigger opened it", async () => {
      const onValueChange = vi.fn();
      const onOpenChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker
          today="2026-12-04"
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
        />
      ));
      await user.click(trigger());
      await afterFlush();

      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-10", {
        reason: "item-press",
        event: expect.any(MouseEvent),
      });
      expect(onOpenChange).toHaveBeenLastCalledWith(false, {
        reason: "item-press",
        event: expect.any(MouseEvent),
      });
      expect(shown()).toBe(false);
      expect(document.activeElement).toBe(input());
      expect(input()).toHaveValue("12/10/2026");
    });

    it("picks with Enter and with Space, closing each time, after a key opened it", async () => {
      const { user } = await render(() => (
        <TestDatePicker today="2026-12-04" />
      ));

      await openByKey(user);
      await user.keyboard("{ArrowRight}{Enter}");
      await afterFlush();
      expect(input()).toHaveValue("12/05/2026");
      expect(shown()).toBe(false);
      expect(document.activeElement).toBe(input());

      await openByKey(user);
      expect(document.activeElement).toBe(dayCell("2026-12-05"));
      await user.keyboard("{ArrowDown} ");
      await afterFlush();
      expect(input()).toHaveValue("12/12/2026");
      expect(shown()).toBe(false);
      expect(document.activeElement).toBe(input());
    });

    it("does not pick an unavailable day", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker
          today="2026-12-04"
          max="2026-12-20"
          onValueChange={onValueChange}
        />
      ));
      await user.click(trigger());
      await afterFlush();

      await user.click(dayCell("2026-12-21"));
      await afterFlush();

      expect(onValueChange).not.toHaveBeenCalled();
      expect(shown()).toBe(true);
    });
  });

  it("shows the Root's value as chosen, and takes min, max, isDateUnavailable, today, locale and firstDayOfWeek from the Root", async () => {
    await render(() => (
      <TestDatePicker
        defaultValue="2026-12-04"
        today="2026-12-10"
        min="2026-12-02"
        max="2026-12-28"
        isDateUnavailable={(date) => date === "2026-12-15"}
        locale="de-DE"
        firstDayOfWeek={7}
      />
    ));

    expect(tag("2026-12-04")).toHaveAttribute("aria-selected", "true");
    expect(tag("2026-12-10")).toHaveAttribute("aria-current", "date");
    for (const date of ["2026-12-01", "2026-12-15", "2026-12-29"])
      expect(tag(date)).toHaveAttribute("aria-disabled", "true");
    expect(tag("2026-12-02")).not.toHaveAttribute("aria-disabled");
    expect(heading()).toHaveTextContent("Dezember 2026");
    expect(weekdays()[0]).toBe("So");
  });

  it("gives way to the Root over the Calendar's own props, with a warning in development", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <TestDatePicker
        defaultValue="2026-12-04"
        calendar={{
          defaultValue: "2026-12-20",
          locale: "de-DE",
          min: "2026-12-10",
        }}
      />
    ));

    expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
    expect(dayCell("2026-12-05")).not.toHaveAttribute("aria-disabled");
    expect(heading()).toHaveTextContent("December 2026");
    expect(warn).toHaveBeenCalledWith(
      "[menhir] Calendar ignored defaultValue, min, locale inside a DatePicker. Set them on <DatePicker.Root>.",
    );
  });

  it("takes disabled and readOnly from the Root, as data-disabled and data-readonly on its parts", async () => {
    const calendar = () => screen.getByTestId("calendar");
    const { unmount } = await render(() => (
      <TestDatePicker disabled calendar={{ "data-testid": "calendar" }} />
    ));

    expect(calendar()).toHaveAttribute("data-disabled", "");
    expect(heading()).toHaveAttribute("data-disabled", "");
    expect(calendar()).not.toHaveAttribute("data-readonly");
    unmount();

    await render(() => (
      <TestDatePicker readOnly calendar={{ "data-testid": "calendar" }} />
    ));

    expect(calendar()).toHaveAttribute("data-readonly", "");
    expect(heading()).toHaveAttribute("data-readonly", "");
    expect(calendar()).not.toHaveAttribute("data-disabled");
  });

  it("has no data-required on its parts, its own required ignored, the Popup's showing the Root's", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <TestDatePicker
        required
        calendar={{ "data-testid": "calendar", required: true }}
      />
    ));

    expect(screen.getByTestId("calendar")).not.toHaveAttribute("data-required");
    expect(heading()).not.toHaveAttribute("data-required");
    expect(popup()).toHaveAttribute("data-required", "");
  });

  it("renders no hidden input of the Calendar's, so the form gets the date once", async () => {
    await render(() => (
      <form data-testid="form">
        <TestDatePicker name="due" defaultValue="2026-12-04" />
      </form>
    ));

    expect(document.querySelectorAll('input[type="date"]')).toHaveLength(1);
    expect([
      ...new FormData(screen.getByTestId<HTMLFormElement>("form")),
    ]).toEqual([["due", "2026-12-04"]]);
  });

  it.skipIf(isJSDOM)(
    "moves through the grid and across months with the keys without closing",
    async () => {
      const { user } = await render(() => (
        <TestDatePicker today="2026-12-28" />
      ));
      await user.click(trigger());
      await afterFlush();

      await user.keyboard("{ArrowDown}");
      await afterFlush();
      expect(heading()).toHaveTextContent("January 2027");
      expect(document.activeElement).toBe(dayCell("2027-01-04"));
      await user.keyboard("{PageDown}");
      await afterFlush();
      expect(document.activeElement).toBe(dayCell("2027-02-04"));
      await user.click(screen.getByRole("button", { name: "Previous month" }));
      await afterFlush();

      expect(heading()).toHaveTextContent("January 2027");
      expect(shown()).toBe(true);
      expect(popup()).toContainElement(document.activeElement as HTMLElement);
    },
  );
});
