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

import { dayCell } from "../../../test/calendar/TestCalendar.tsx";
import { TestDatePicker } from "../../../test/date-picker/TestDatePicker.tsx";
import {
  hidden,
  input,
  popup,
  shown,
  trigger,
} from "../../../test/date-picker/queries.ts";
import { stubPopover } from "../../../test/popover/stubPopover.ts";
import { DatePicker } from "../index.ts";
import type { DatePickerRootProps } from "./DatePickerRoot.tsx";

const form = () => screen.getByTestId<HTMLFormElement>("form");
const submitted = () => [...new FormData(form())];

describeConformance(
  "<DatePicker.Root />",
  (props) => <DatePicker.Root {...props} />,
  { tagName: "DIV" },
);

/** A Date Picker named `due` in a form with a submit and a reset button. */
function DateForm(
  props: DatePickerRootProps & { onFormReset?: (event: Event) => void },
) {
  const rootProps = omit(props, "onFormReset");
  return (
    <form
      data-testid="form"
      onSubmit={(event) => event.preventDefault()}
      onReset={(event) => props.onFormReset?.(event)}
    >
      <TestDatePicker name="due" {...rootProps} />
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </form>
  );
}

/** Types `text` over the Input's and commits it with Enter. */
async function typeDate(
  user: Awaited<
    ReturnType<ReturnType<typeof createRenderer>["render"]>
  >["user"],
  text: string,
) {
  await user.clear(input());
  if (text) await user.type(input(), text);
  await user.keyboard("{Enter}");
  await afterFlush();
}

describe("<DatePicker.Root />", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  it("renders a div around the Input and the Trigger, then a visually hidden date input, hidden from assistive technology and the tab order", async () => {
    await render(() => <TestDatePicker data-testid="root" />);

    const root = screen.getByTestId("root");
    expect(root.tagName).toBe("DIV");
    expect(root).toContainElement(input());
    expect(root).toContainElement(trigger());
    expect(root.nextElementSibling).toBe(hidden());
    expect(hidden()).toHaveAttribute("aria-hidden", "true");
    expect(hidden()).toHaveAttribute("tabindex", "-1");
    expect(hidden().style.position).toBe("absolute");
  });

  describe("uncontrolled", () => {
    it("starts at defaultValue, the Input showing it in the locale's format; none without one", async () => {
      await render(() => (
        <>
          <TestDatePicker defaultValue="2026-12-04" />
          <TestDatePicker locale="de-DE" defaultValue="2026-12-04" />
        </>
      ));
      const [us, de] = screen.getAllByRole<HTMLInputElement>("combobox");

      expect(us).toHaveValue("12/04/2026");
      expect(de).toHaveValue("04.12.2026");
    });

    it("has an empty Input with no value", async () => {
      await render(() => <TestDatePicker />);

      expect(input()).toHaveValue("");
      expect(hidden()).toHaveValue("");
    });

    it("calls onValueChange with a typed date and input-change, and with a picked one and item-press", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker onValueChange={onValueChange} today="2026-12-04" />
      ));

      await typeDate(user, "12/25/2026");
      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-25", {
        reason: "input-change",
        event: expect.any(Event),
      });
      expect(input()).toHaveValue("12/25/2026");

      await user.click(trigger());
      await afterFlush();
      await user.click(dayCell("2026-12-10"));
      await afterFlush();
      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-10", {
        reason: "item-press",
        event: expect.any(MouseEvent),
      });
      expect(input()).toHaveValue("12/10/2026");
    });
  });

  describe("controlled", () => {
    it("shows value, follows the app's changes, and null is none", async () => {
      const [value, setValue] = createSignal<string | null>("2026-12-04");
      await render(() => <TestDatePicker value={value()} />);
      expect(input()).toHaveValue("12/04/2026");

      setValue("2027-01-15");
      await afterFlush();
      expect(input()).toHaveValue("01/15/2027");
      expect(hidden()).toHaveValue("2027-01-15");

      setValue(null);
      await afterFlush();
      expect(input()).toHaveValue("");
      expect(hidden()).toHaveValue("");
    });

    it("asks with a typed date, and puts the Input back when declined", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker value="2026-12-04" onValueChange={onValueChange} />
      ));

      await typeDate(user, "12/25/2026");

      expect(onValueChange).toHaveBeenCalledWith(
        "2026-12-25",
        expect.objectContaining({ reason: "input-change" }),
      );
      expect(input()).toHaveValue("12/04/2026");
      expect(hidden()).toHaveValue("2026-12-04");
    });

    it("asks with a picked date, and stays put when declined", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker value="2026-12-04" onValueChange={onValueChange} />
      ));

      await user.click(trigger());
      await afterFlush();
      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(onValueChange).toHaveBeenCalledWith(
        "2026-12-10",
        expect.objectContaining({ reason: "item-press" }),
      );
      expect(input()).toHaveValue("12/04/2026");
      expect(dayCell("2026-12-04")).toHaveAttribute("aria-selected", "true");
    });
  });

  it("changes before async work that onValueChange starts settles", async () => {
    const { user } = await render(() => (
      <TestDatePicker
        onValueChange={() => {
          void new Promise(() => {});
        }}
      />
    ));

    await typeDate(user, "12/25/2026");

    expect(hidden()).toHaveValue("2026-12-25");
    expect(input()).toHaveValue("12/25/2026");
  });

  describe("open", () => {
    it("follows open, asks with onOpenChange and its reason, and stays closed when declined", async () => {
      const onOpenChange = vi.fn();
      const [open, setOpen] = createSignal(false);
      const { user } = await render(() => (
        <TestDatePicker open={open()} onOpenChange={onOpenChange} />
      ));

      await user.click(trigger());
      await afterFlush();
      expect(onOpenChange).toHaveBeenCalledWith(true, {
        reason: "trigger-press",
        event: expect.any(MouseEvent),
      });
      expect(shown()).toBe(false);

      setOpen(true);
      await afterFlush();
      expect(shown()).toBe(true);
      expect(input()).toHaveAttribute("aria-expanded", "true");
    });

    it("declined, commits no typed text and moves no focus", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <TestDatePicker open={false} onValueChange={onValueChange} />
      ));

      await user.click(input());
      await user.type(input(), "12/25/2026");
      await user.keyboard("{ArrowDown}");
      await afterFlush();

      expect(onValueChange).not.toHaveBeenCalled();
      expect(input()).toHaveValue("12/25/2026");
      expect(input()).toHaveFocus();
    });

    it("opens at first with defaultOpen", async () => {
      await render(() => <TestDatePicker defaultOpen />);
      await afterFlush();

      expect(shown()).toBe(true);
      expect(popup()).toHaveAttribute("data-open", "");
    });
  });

  it("disabled: the Input, the Trigger and the hidden input disabled, data-disabled on every part, nothing opens", async () => {
    const { user } = await render(() => (
      <TestDatePicker disabled data-testid="root" />
    ));

    expect(input()).toBeDisabled();
    expect(trigger()).toBeDisabled();
    expect(hidden()).toBeDisabled();
    for (const part of [
      screen.getByTestId("root"),
      input(),
      trigger(),
      popup(),
    ])
      expect(part).toHaveAttribute("data-disabled", "");

    await user.click(trigger());
    await afterFlush();
    expect(shown()).toBe(false);
  });

  it("readOnly: the Input readonly, data-readonly on every part, nothing opens, the value still submitted", async () => {
    const { user } = await render(() => (
      <DateForm readOnly defaultValue="2026-12-04" data-testid="root" />
    ));

    expect(input()).toHaveAttribute("readonly");
    for (const part of [
      screen.getByTestId("root"),
      input(),
      trigger(),
      popup(),
    ])
      expect(part).toHaveAttribute("data-readonly", "");

    await user.click(trigger());
    await afterFlush();
    expect(shown()).toBe(false);
    input().focus();
    await user.keyboard("{ArrowDown}");
    await afterFlush();
    expect(shown()).toBe(false);
    expect(submitted()).toEqual([["due", "2026-12-04"]]);
  });

  it("ignores a date prop that is not an ISO date, with a warning in development", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <DateForm defaultValue="2026-02-30" min="2026-1-1" max="tomorrow" />
    ));

    expect(input()).toHaveValue("");
    expect(hidden()).not.toHaveAttribute("min");
    expect(hidden()).not.toHaveAttribute("max");
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('DatePicker ignored defaultValue="2026-02-30"'),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('DatePicker ignored min="2026-1-1"'),
    );
  });

  describe("form", () => {
    it("submits the ISO date under name, nothing while none is chosen", async () => {
      const { user } = await render(() => <DateForm />);
      expect(submitted()).toEqual([["due", ""]]);

      await typeDate(user, "12/25/2026");
      expect(submitted()).toEqual([["due", "2026-12-25"]]);
    });

    it("submits to the form named by form", async () => {
      await render(() => (
        <>
          <form id="other" data-testid="form" />
          <TestDatePicker name="due" form="other" defaultValue="2026-12-04" />
        </>
      ));

      expect(submitted()).toEqual([["due", "2026-12-04"]]);
    });

    it("fires native input and change events on the hidden input for a typed date and a pick", async () => {
      const seen: string[] = [];
      const { user } = await render(() => <DateForm today="2026-12-04" />);
      form().addEventListener("input", (event) => {
        if (event.target === hidden()) seen.push(`input ${hidden().value}`);
      });
      form().addEventListener("change", (event) => {
        if (event.target === hidden()) seen.push(`change ${hidden().value}`);
      });

      await typeDate(user, "12/25/2026");
      await user.click(trigger());
      await afterFlush();
      await user.click(dayCell("2026-12-10"));
      await afterFlush();

      expect(seen).toEqual([
        "input 2026-12-25",
        "change 2026-12-25",
        "input 2026-12-10",
        "change 2026-12-10",
      ]);
    });

    it("puts the hidden input back when a controlled Date Picker declines", async () => {
      const { user } = await render(() => <DateForm value="2026-12-04" />);

      await typeDate(user, "12/25/2026");

      expect(hidden()).toHaveValue("2026-12-04");
      expect(submitted()).toEqual([["due", "2026-12-04"]]);
    });

    it("required blocks a submission while none is chosen", async () => {
      const onSubmit = vi.fn((event: Event) => event.preventDefault());
      const { user } = await render(() => (
        <form onSubmit={onSubmit}>
          <TestDatePicker name="due" required />
          <button type="submit">Send</button>
        </form>
      ));

      expect(hidden()).toBeRequired();
      expect(hidden().validity.valueMissing).toBe(true);
      await user.click(screen.getByRole("button", { name: "Send" }));
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("sets a typed date outside min and max, which the hidden input reports", async () => {
      const { user } = await render(() => (
        <DateForm min="2026-12-01" max="2026-12-31" />
      ));
      expect(hidden()).toHaveAttribute("min", "2026-12-01");
      expect(hidden()).toHaveAttribute("max", "2026-12-31");

      await typeDate(user, "11/30/2026");
      expect(hidden()).toHaveValue("2026-11-30");
      expect(hidden().validity.rangeUnderflow).toBe(true);

      await typeDate(user, "01/01/2027");
      expect(hidden()).toHaveValue("2027-01-01");
      expect(hidden().validity.rangeOverflow).toBe(true);
    });

    it("sets a typed date isDateUnavailable rules out, with unavailableMessage as the custom validity, or a generic one; an available date clears it", async () => {
      const weekend = (date: string) =>
        [0, 6].includes(new Date(date).getUTCDay());
      const { user } = await render(() => (
        <>
          <DateForm isDateUnavailable={weekend} />
        </>
      ));

      // Saturday 5 December 2026.
      await typeDate(user, "12/05/2026");
      expect(hidden()).toHaveValue("2026-12-05");
      expect(hidden().validity.customError).toBe(true);
      expect(hidden().validationMessage).not.toBe("");

      await typeDate(user, "12/04/2026");
      expect(hidden().validity.customError).toBe(false);
    });

    it("uses unavailableMessage as the custom validity", async () => {
      await render(() => (
        <DateForm
          defaultValue="2026-12-05"
          isDateUnavailable={() => true}
          unavailableMessage="We are closed that day."
        />
      ));
      await afterFlush();

      expect(hidden().validationMessage).toBe("We are closed that day.");
    });

    it.skipIf(isJSDOM)(
      "moves focus to the Input when the browser blocks the submission",
      async () => {
        const { user } = await render(() => <DateForm required />);

        await user.click(screen.getByRole("button", { name: "Send" }));

        expect(document.activeElement).toBe(input());
      },
    );

    it("goes back to defaultValue on a reset, with the reason reset", async () => {
      const onValueChange = vi.fn();
      const { user } = await render(() => (
        <DateForm defaultValue="2026-12-04" onValueChange={onValueChange} />
      ));
      await typeDate(user, "12/25/2026");

      await user.click(screen.getByRole("button", { name: "Reset" }));
      await afterReset();

      expect(onValueChange).toHaveBeenLastCalledWith("2026-12-04", {
        reason: "reset",
        event: expect.any(Event),
      });
      expect(input()).toHaveValue("12/04/2026");
      expect(hidden()).toHaveValue("2026-12-04");
    });
  });
});
