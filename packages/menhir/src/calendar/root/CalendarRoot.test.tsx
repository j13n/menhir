// The test list and the cases left out are in ../README.md.
import { createSignal, omit } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  afterReset,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { TestCalendar, dayCell } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";
import type { CalendarRootProps } from "./CalendarRoot.tsx";

const hidden = () =>
  document.querySelector<HTMLInputElement>('input[type="date"]')!;
const button = (name: string) => screen.getByRole("button", { name });
const grid = () => screen.getByRole("grid");
const heading = () =>
  grid().ownerDocument.getElementById(grid().getAttribute("aria-labelledby")!)!;
const form = () => screen.getByTestId<HTMLFormElement>("form");
const submitted = () => [...new FormData(form())];

describeConformance(
  "<Calendar.Root />",
  (props) => <Calendar.Root {...props} />,
  { tagName: "DIV" },
);

/** A Calendar named `date` in a form with a submit and a reset button. */
function DateForm(
  props: CalendarRootProps & { onFormReset?: (event: Event) => void },
) {
  const rootProps = omit(props, "onFormReset");
  return (
    <form
      data-testid="form"
      onSubmit={(event) => event.preventDefault()}
      onReset={(event) => props.onFormReset?.(event)}
    >
      <TestCalendar
        name="date"
        defaultMonth="2026-12"
        locale="en-US"
        {...rootProps}
      />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </form>
  );
}

describe("<Calendar.Root />", () => {
  const { render } = createRenderer();
  afterEach(() => vi.useRealTimers());

  it("renders a div around its parts, then a visually hidden date input, hidden from assistive technology and the tab order", async () => {
    await render(() => <TestCalendar data-testid="root" />);

    const root = screen.getByTestId("root");
    expect(root.tagName).toBe("DIV");
    expect(root).toContainElement(grid());
    expect(root.nextElementSibling).toBe(hidden());
    expect(hidden()).toHaveAttribute("aria-hidden", "true");
    expect(hidden()).toHaveAttribute("tabindex", "-1");
    expect(hidden().style.position).toBe("absolute");
  });

  describe("uncontrolled", () => {
    it("starts at defaultValue, none without one, and calls onValueChange with each pick", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestCalendar defaultValue="2026-12-04" onValueChange={onValueChange} />
      ));
      expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");

      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(dayCell("2026-12-10")).toHaveAttribute("aria-selected", "true");
      expect(dayCell("2026-12-04")).not.toHaveAttribute("aria-selected");
      expect(onValueChange.mock.calls).toEqual([
        ["2026-12-10", { reason: "item-press", event: expect.any(Event) }],
      ]);
    });

    it("chooses no day without defaultValue", async () => {
      await render(() => <TestCalendar defaultMonth="2026-12" />);

      expect(
        screen
          .getAllByRole("gridcell")
          .filter((cell) => cell.hasAttribute("aria-selected")),
      ).toEqual([]);
      expect(hidden().value).toBe("");
    });
  });

  describe("controlled", () => {
    it("shows value, follows the app's changes, and shows null as none", async () => {
      const [value, setValue] = createSignal<string | null>("2026-12-04");
      await render(() => <TestCalendar value={value()} />);
      expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");

      setValue("2026-12-05");
      await vi.waitFor(() =>
        expect(dayCell("2026-12-05")).toHaveAttribute("aria-selected", "true"),
      );
      setValue(null);
      await vi.waitFor(() =>
        expect(dayCell("2026-12-05")).not.toHaveAttribute("aria-selected"),
      );
    });

    it("asks with the picked date, and stays put when declined", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestCalendar value="2026-12-04" onValueChange={onValueChange} />
      ));

      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(onValueChange).toHaveBeenCalledWith("2026-12-10", {
        reason: "item-press",
        event: expect.any(Event),
      });
      expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
      expect(dayCell("2026-12-10")).not.toHaveAttribute("aria-selected");
    });
  });

  it("changes before async work that onValueChange starts settles", async () => {
    const { user } = await render(() => (
      <TestCalendar
        defaultMonth="2026-12"
        onValueChange={() => {
          void new Promise(() => {});
        }}
      />
    ));

    await user.click(dayCell("2026-12-10"));
    await afterFlush();

    expect(dayCell("2026-12-10")).toHaveAttribute("aria-selected", "true");
  });

  describe("the month shown first", () => {
    it("is defaultMonth", async () => {
      await render(() => (
        <TestCalendar
          defaultMonth="2027-03"
          defaultValue="2026-12-04"
          locale="en-US"
        />
      ));

      expect(heading()).toHaveTextContent("March 2027");
    });

    it("is the value's month without defaultMonth", async () => {
      await render(() => (
        <TestCalendar value="2027-05-04" today="2026-12-04" locale="en-US" />
      ));

      expect(heading()).toHaveTextContent("May 2027");
    });

    it("is today's month without a value, from today", async () => {
      await render(() => <TestCalendar today="2027-02-10" locale="en-US" />);

      expect(heading()).toHaveTextContent("February 2027");
    });

    it("is the system's month without today", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2027, 6, 10, 12));
      await render(() => <TestCalendar locale="en-US" />);

      expect(heading()).toHaveTextContent("July 2027");
    });
  });

  describe("controlled month", () => {
    it("shows month and follows the app's changes", async () => {
      const [month, setMonth] = createSignal("2026-12");
      await render(() => <TestCalendar month={month()} locale="en-US" />);
      expect(heading()).toHaveTextContent("December 2026");

      setMonth("2027-04");
      await vi.waitFor(() => expect(heading()).toHaveTextContent("April 2027"));
    });

    it("asks with onMonthChange, and stays put when declined", async () => {
      const onMonthChange = vi.fn();
      const { user } = await render(() => (
        <TestCalendar
          month="2026-12"
          locale="en-US"
          onMonthChange={onMonthChange}
        />
      ));

      await user.click(button("Next month"));
      await afterFlush();

      expect(onMonthChange).toHaveBeenCalledWith("2027-01", {
        reason: "next-press",
        event: expect.any(MouseEvent),
      });
      expect(heading()).toHaveTextContent("December 2026");
    });

    it("keeps the focused day as the tab stop when a key's month or Next is declined", async () => {
      const { user } = await render(() => (
        <TestCalendar
          month="2026-12"
          value="2026-12-04"
          locale="en-US"
          onMonthChange={() => {}}
        />
      ));
      await user.click(dayCell("2026-12-25"));
      // The press picked nothing, as value is controlled; it focused the day.
      await afterFlush();

      // A week on from Friday 25 December is in January, which is declined.
      await user.keyboard("{ArrowDown}");
      await afterFlush();
      expect(heading()).toHaveTextContent("December 2026");
      expect(dayCell("2026-12-25")).toHaveFocus();
      expect(dayCell("2026-12-25")).toHaveAttribute("tabindex", "0");

      await user.click(button("Next month"));
      await afterFlush();
      expect(heading()).toHaveTextContent("December 2026");
      expect(dayCell("2026-12-25")).toHaveAttribute("tabindex", "0");
    });
  });

  describe("today", () => {
    it("marks the today prop's day", async () => {
      await render(() => <TestCalendar today="2026-12-04" />);

      expect(dayCell("2026-12-04")).toHaveAttribute("aria-current", "date");
    });

    it("marks the system's date once mounted, without today", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 4, 23, 30));
      await render(() => <TestCalendar />);

      expect(dayCell("2026-12-04")).toHaveAttribute("aria-current", "date");
      expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(
        1,
      );
    });
  });

  it("disabled: Previous and Next disabled, no tab stop, presses and keys do nothing, data-disabled on every part", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        data-testid="root"
        defaultValue="2026-12-04"
        disabled
        onValueChange={onValueChange}
      />
    ));

    expect(button("Previous month")).toBeDisabled();
    expect(button("Next month")).toBeDisabled();
    expect(grid()).toHaveAttribute("aria-disabled", "true");
    expect(
      screen
        .getAllByRole("gridcell")
        .filter((cell) => cell.getAttribute("tabindex") === "0"),
    ).toEqual([]);
    expect(hidden()).toBeDisabled();
    for (const part of [
      screen.getByTestId("root"),
      heading(),
      grid(),
      screen.getAllByRole("columnheader")[0]!,
      dayCell("2026-12-10"),
      button("Next month"),
    ]) {
      expect(part).toHaveAttribute("data-disabled", "");
    }

    await user.click(dayCell("2026-12-10"));
    await user.keyboard("{ArrowRight}{Enter}");
    await afterFlush();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(dayCell("2026-12-10")).toHaveFocus();
  });

  it("readOnly: the keys move and the month changes, picks do nothing, data-readonly on every part", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestCalendar
        data-testid="root"
        defaultValue="2026-12-31"
        readOnly
        locale="en-US"
        onValueChange={onValueChange}
      />
    ));
    expect(grid()).toHaveAttribute("aria-readonly", "true");
    for (const part of [screen.getByTestId("root"), heading(), grid()]) {
      expect(part).toHaveAttribute("data-readonly", "");
    }

    await user.click(dayCell("2026-12-30"));
    await user.keyboard("{ArrowRight}{ArrowRight}{Enter} ");
    await afterFlush();

    expect(heading()).toHaveTextContent("January 2027");
    expect(dayCell("2027-01-01")).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
    expect(hidden().value).toBe("2026-12-31");
  });

  it("required: the hidden input required, data-required on every part, and no aria-required on the Grid, which ARIA does not allow there", async () => {
    await render(() => <TestCalendar data-testid="root" required />);

    expect(grid()).not.toHaveAttribute("aria-required");
    expect(hidden()).toBeRequired();
    for (const part of [screen.getByTestId("root"), heading(), grid()]) {
      expect(part).toHaveAttribute("data-required", "");
    }
  });

  describe("a date prop that is not an ISO date", () => {
    const warned = (warn: { mock: { calls: unknown[][] } }, text: string) =>
      warn.mock.calls.some(
        ([message]) =>
          String(message).startsWith("[menhir] Calendar") &&
          String(message).includes(`"${text}"`),
      );

    it("ignores value and defaultValue, choosing none, and warns in development", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      await render(() => (
        <>
          <TestCalendar value="2026-13-01" defaultMonth="2026-12" />
          <TestCalendar defaultValue="2026-02-30" defaultMonth="2026-12" />
        </>
      ));

      expect(document.querySelectorAll("[aria-selected]")).toHaveLength(0);
      for (const input of document.querySelectorAll<HTMLInputElement>(
        'input[type="date"]',
      ))
        expect(input.value).toBe("");
      expect(warned(warn, "2026-13-01")).toBe(true);
      expect(warned(warn, "2026-02-30")).toBe(true);
      warn.mockRestore();
    });

    it("ignores today, min and max: today is the system's date", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 10, 12));
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      await render(() => (
        <TestCalendar
          defaultMonth="2026-12"
          today="2026-12-4"
          min="2026-12-10T00:00"
          max="31.12.2026"
        />
      ));

      expect(document.querySelectorAll("[data-today]")).toHaveLength(1);
      expect(dayCell("2026-12-10")).toHaveAttribute("data-today", "");
      expect(document.querySelector('[aria-disabled="true"]')).toBeNull();
      expect(hidden()).not.toHaveAttribute("min");
      expect(hidden()).not.toHaveAttribute("max");
      expect(warned(warn, "2026-12-4")).toBe(true);
      expect(warned(warn, "2026-12-10T00:00")).toBe(true);
      expect(warned(warn, "31.12.2026")).toBe(true);
      warn.mockRestore();
    });

    it("shows the value's month in place of a month or defaultMonth that is not an ISO month", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      await render(() => (
        <>
          <TestCalendar month="2026-13" value="2026-12-04" locale="en-US" />
          <TestCalendar
            defaultMonth="12/2026"
            defaultValue="2027-02-04"
            locale="en-US"
          />
        </>
      ));

      const headings = document.querySelectorAll("[data-month]");
      expect(headings[0]).toHaveTextContent("December 2026");
      expect(headings[1]).toHaveTextContent("February 2027");
      expect(warned(warn, "2026-13")).toBe(true);
      expect(warned(warn, "12/2026")).toBe(true);
      warn.mockRestore();
    });
  });

  describe("form", () => {
    it("submits the ISO date under name, and an empty string while none is chosen", async () => {
      const { user } = await render(() => <DateForm />);
      expect(submitted()).toEqual([["date", ""]]);

      await user.click(dayCell("2026-12-04"));
      await afterFlush();

      expect(submitted()).toEqual([["date", "2026-12-04"]]);
    });

    it("submits to the form named by form", async () => {
      await render(() => (
        <>
          <form id="elsewhere" data-testid="form" />
          <TestCalendar name="date" form="elsewhere" value="2026-12-04" />
        </>
      ));

      expect(submitted()).toEqual([["date", "2026-12-04"]]);
    });

    it("fires native input and change events on the hidden input for a pick, which the form sees with the new date", async () => {
      const seen: string[] = [];
      const { user } = await render(() => (
        <form
          onInput={(event) =>
            seen.push(`input ${(event.target as HTMLInputElement).value}`)
          }
          onChange={(event) =>
            seen.push(`change ${(event.target as HTMLInputElement).value}`)
          }
        >
          <TestCalendar name="date" defaultMonth="2026-12" />
        </form>
      ));

      await user.click(dayCell("2026-12-04"));
      // The same day again changes nothing.
      await user.click(dayCell("2026-12-04"));

      expect(seen).toEqual(["input 2026-12-04", "change 2026-12-04"]);
    });

    it("puts the hidden input back when a controlled Calendar declines a pick", async () => {
      const { user } = await render(() => <DateForm value="2026-12-04" />);

      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(hidden().value).toBe("2026-12-04");
    });

    it("required blocks a submission while none is chosen, and not once a day is picked", async () => {
      const { user } = await render(() => <DateForm required />);
      expect(form().checkValidity()).toBe(false);
      expect(hidden().validity.valueMissing).toBe(true);

      await user.click(dayCell("2026-12-04"));
      await afterFlush();

      expect(form().checkValidity()).toBe(true);
    });

    it("gives the hidden input min and max, so the browser reports an app's value out of range", async () => {
      const [value, setValue] = createSignal("2026-12-01");
      await render(() => (
        <DateForm value={value()} min="2026-12-02" max="2026-12-30" />
      ));
      expect(hidden()).toHaveAttribute("min", "2026-12-02");
      expect(hidden()).toHaveAttribute("max", "2026-12-30");
      expect(hidden().validity.rangeUnderflow).toBe(true);

      setValue("2026-12-31");
      await vi.waitFor(() =>
        expect(hidden().validity.rangeOverflow).toBe(true),
      );
    });

    it.skipIf(isJSDOM)(
      "moves focus to the grid's tab stop when the browser blocks the submission",
      async () => {
        const { user } = await render(() => (
          <DateForm required today="2026-12-04" />
        ));

        await user.click(button("Send"));

        expect(dayCell("2026-12-04")).toHaveFocus();
      },
    );

    describe("reset", () => {
      it("goes back to defaultValue, with reset", async () => {
        const onValueChange = vi.fn();
        const { user } = await render(() => (
          <DateForm defaultValue="2026-12-04" onValueChange={onValueChange} />
        ));
        await user.click(dayCell("2026-12-10"));
        await afterFlush();
        onValueChange.mockClear();

        await user.click(button("Reset"));
        await afterReset();

        expect(onValueChange.mock.calls).toEqual([
          ["2026-12-04", { reason: "reset", event: expect.any(Event) }],
        ]);
        expect(onValueChange.mock.calls[0]![1].event.type).toBe("reset");
        expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
        expect(submitted()).toEqual([["date", "2026-12-04"]]);
      });

      it("calls nothing at its default already", async () => {
        const onValueChange = vi.fn();
        const { user } = await render(() => (
          <DateForm defaultValue="2026-12-04" onValueChange={onValueChange} />
        ));

        await user.click(button("Reset"));
        await afterReset();

        expect(onValueChange).not.toHaveBeenCalled();
        expect(submitted()).toEqual([["date", "2026-12-04"]]);
      });

      it("asks a controlled Calendar for null without defaultValue; declined, it keeps the value", async () => {
        const onValueChange = vi.fn();
        const { user } = await render(() => (
          <DateForm value="2026-12-04" onValueChange={onValueChange} />
        ));

        await user.click(button("Reset"));
        await afterReset();

        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null, {
          reason: "reset",
          event: expect.any(Event),
        });
        expect(submitted()).toEqual([["date", "2026-12-04"]]);
      });

      it("calls nothing for a reset the app cancels", async () => {
        const onValueChange = vi.fn();
        const { user } = await render(() => (
          <DateForm
            defaultValue="2026-12-04"
            onValueChange={onValueChange}
            onFormReset={(event) => event.preventDefault()}
          />
        ));
        await user.click(dayCell("2026-12-10"));
        await afterFlush();
        onValueChange.mockClear();

        await user.click(button("Reset"));
        await afterReset();

        expect(onValueChange).not.toHaveBeenCalled();
        expect(submitted()).toEqual([["date", "2026-12-10"]]);
      });
    });
  });
});
