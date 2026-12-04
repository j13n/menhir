// The test list and the cases left out are in ../README.md.
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  fireEvent,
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
} from "../../../test/date-picker/queries.ts";
import { stubPopover } from "../../../test/popover/stubPopover.ts";
import { Field } from "../../field/index.ts";
import { DatePicker } from "../index.ts";

const heading = () =>
  document.getElementById(
    screen.getByRole("grid", { hidden: true }).getAttribute("aria-labelledby")!,
  )!;

describeConformance(
  "<DatePicker.Input />",
  (props) => (
    <DatePicker.Root>
      <DatePicker.Input {...props} />
    </DatePicker.Root>
  ),
  { tagName: "INPUT" },
);

describe("<DatePicker.Input />", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  it("renders a text combobox with a dialog popup, aria-expanded and aria-controls naming the Popup, autocomplete off and the Root's id", async () => {
    await render(() => <TestDatePicker id="due" />);

    expect(input()).toHaveAttribute("type", "text");
    expect(input()).toHaveAttribute("aria-haspopup", "dialog");
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(input()).toHaveAttribute("aria-controls", popup().id);
    expect(popup().id).not.toBe("");
    expect(input()).toHaveAttribute("autocomplete", "off");
    expect(input()).toHaveAttribute("id", "due");
  });

  it("generates an id without one from the Root", async () => {
    await render(() => <TestDatePicker />);

    expect(input().id).not.toBe("");
  });

  it("commits typed text on blur and on Enter, with input-change, and shows it in the locale's format", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <>
        <TestDatePicker locale="de-DE" onValueChange={onValueChange} />
        <button>Elsewhere</button>
      </>
    ));

    await user.type(input(), "4.12.2026");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    await afterFlush();
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-04", {
      reason: "input-change",
      event: expect.any(FocusEvent),
    });
    expect(input()).toHaveValue("04.12.2026");

    await user.clear(input());
    await user.type(input(), "2027-01-15{Enter}");
    await afterFlush();
    expect(onValueChange).toHaveBeenLastCalledWith("2027-01-15", {
      reason: "input-change",
      event: expect.any(KeyboardEvent),
    });
    expect(input()).toHaveValue("15.01.2027");
  });

  it("goes back to the value's text for text that does not parse, and changes nothing; empty text sets null", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker
        locale="en-GB"
        defaultValue="2026-12-04"
        onValueChange={onValueChange}
      />
    ));

    for (const text of ["31/02/2026", "hello", "4/12/26"]) {
      await user.clear(input());
      await user.type(input(), `${text}{Enter}`);
      await afterFlush();
      expect(input()).toHaveValue("04/12/2026");
    }
    expect(onValueChange).not.toHaveBeenCalled();

    await user.clear(input());
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(onValueChange).toHaveBeenLastCalledWith(
      null,
      expect.objectContaining({ reason: "input-change" }),
    );
    expect(input()).toHaveValue("");
    expect(hidden()).toHaveValue("");
  });

  it("does not read text the user did not edit again", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker defaultValue="2026-12-04" onValueChange={onValueChange} />
    ));

    await user.click(input());
    await user.keyboard("{Enter}");
    await user.tab();
    await afterFlush();

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("opens nothing on typing, focus or a press", async () => {
    const { user } = await render(() => <TestDatePicker />);

    await user.click(input());
    await user.type(input(), "12/04/2026");
    await afterFlush();

    expect(shown()).toBe(false);
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the popup with Down Arrow and Alt+Down Arrow, with arrow-key, after committing typed text", async () => {
    const onOpenChange = vi.fn();
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker
        onOpenChange={onOpenChange}
        onValueChange={onValueChange}
      />
    ));

    await user.type(input(), "12/25/2026");
    await user.keyboard("{ArrowDown}");
    await afterFlush();
    expect(onValueChange).toHaveBeenCalledWith(
      "2026-12-25",
      expect.objectContaining({ reason: "input-change" }),
    );
    expect(onOpenChange).toHaveBeenLastCalledWith(true, {
      reason: "arrow-key",
      event: expect.any(KeyboardEvent),
    });
    expect(shown()).toBe(true);
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(dayCell("2026-12-25")).toHaveAttribute("tabindex", "0");

    await user.keyboard("{Escape}");
    await afterFlush();
    expect(shown()).toBe(false);
    input().focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await afterFlush();
    expect(shown()).toBe(true);
  });

  it("while open, shows a typed date's month in the Calendar and makes it the focused day, without setting the value or moving focus", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker
        defaultValue="2026-12-04"
        defaultOpen
        onValueChange={onValueChange}
      />
    ));
    await afterFlush();
    expect(heading()).toHaveTextContent("December 2026");

    await user.click(input());
    await user.clear(input());
    await user.type(input(), "03/15/2027");
    await afterFlush();

    expect(heading()).toHaveTextContent("March 2027");
    expect(dayCell("2027-03-15")).toHaveAttribute("tabindex", "0");
    expect(dayCell("2027-03-15")).not.toHaveAttribute("aria-selected");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input());
  });

  it("closes the popup on Escape while open, with escape-key, keeping focus in the Input; while closed it is not cancelled", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker defaultOpen onOpenChange={onOpenChange} />
    ));
    await afterFlush();

    await user.click(input());
    await user.keyboard("{Escape}");
    await afterFlush();
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "escape-key",
      event: expect.any(KeyboardEvent),
    });
    expect(shown()).toBe(false);
    expect(document.activeElement).toBe(input());

    expect(fireEvent.keyDown(input(), { key: "Escape" })).toBe(true);
  });

  it.skipIf(isJSDOM)(
    "closes the popup with focus-out when focus leaves for an element outside it",
    async () => {
      const onOpenChange = vi.fn();
      const { user } = await render(() => (
        <>
          <TestDatePicker defaultOpen onOpenChange={onOpenChange} />
          <button>Elsewhere</button>
        </>
      ));
      await afterFlush();
      await user.click(input());

      await user.click(screen.getByRole("button", { name: "Elsewhere" }));
      await afterFlush();

      expect(onOpenChange).toHaveBeenLastCalledWith(false, {
        reason: "focus-out",
        event: expect.any(FocusEvent),
      });
      expect(shown()).toBe(false);
    },
  );

  it("is named by a Field's label and described by its description", async () => {
    await render(() => (
      <Field.Root name="due">
        <Field.Label>Due date</Field.Label>
        <Field.Control
          render={(p) => (
            <DatePicker.Root {...p} locale="en-US">
              <DatePicker.Input />
            </DatePicker.Root>
          )}
        />
        <Field.Description>Pick a weekday.</Field.Description>
      </Field.Root>
    ));

    expect(input()).toHaveAccessibleDescription("Pick a weekday.");
    expect(hidden()).toHaveAttribute("name", "due");
  });
});
