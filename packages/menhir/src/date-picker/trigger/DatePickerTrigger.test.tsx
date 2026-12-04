// The test list and the cases left out are in ../README.md.
import { createSignal, Errored } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { centerOf, press } from "../../../test/floating/input.ts";
import { TestDatePicker } from "../../../test/date-picker/TestDatePicker.tsx";
import {
  input,
  popup,
  shown,
  trigger,
} from "../../../test/date-picker/queries.ts";
import { stubPopover } from "../../../test/popover/stubPopover.ts";
import { DatePicker } from "../index.ts";

describeConformance(
  "<DatePicker.Trigger />",
  (props) => (
    <DatePicker.Root>
      <DatePicker.Trigger {...props} />
    </DatePicker.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<DatePicker.Trigger />", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  it("renders a button of type button out of the tab order, with a dialog popup, aria-expanded and aria-controls naming the Popup", async () => {
    const { user } = await render(() => <TestDatePicker />);

    expect(trigger()).toHaveAttribute("type", "button");
    expect(trigger()).toHaveAttribute("tabindex", "-1");
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-controls", popup().id);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger());
    await afterFlush();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("data-open", "");
  });

  it("is named by label with the chosen date in full, or null for none, and follows the value", async () => {
    const [value, setValue] = createSignal<string | null>(null);
    await render(() => <TestDatePicker value={value()} />);
    expect(trigger()).toHaveAccessibleName("Choose date");

    setValue("2026-12-04");
    await afterFlush();
    expect(trigger()).toHaveAccessibleName(
      "Change date, Friday, December 4, 2026",
    );
  });

  it("takes an aria-label without label", async () => {
    await render(() => (
      <DatePicker.Root>
        <DatePicker.Trigger aria-label="Calendar" />
      </DatePicker.Root>
    ));

    expect(screen.getByRole("button")).toHaveAccessibleName("Calendar");
  });

  it("opens the popup with trigger-press; a second press closes it", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker onOpenChange={onOpenChange} />
    ));

    await user.click(trigger());
    await afterFlush();
    expect(onOpenChange).toHaveBeenLastCalledWith(true, {
      reason: "trigger-press",
      event: expect.any(MouseEvent),
    });
    expect(shown()).toBe(true);

    await user.click(trigger());
    await afterFlush();
    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "trigger-press",
      event: expect.any(MouseEvent),
    });
    expect(shown()).toBe(false);
  });

  it.skipIf(isJSDOM)("keeps focus where it is on a press", async () => {
    const { user } = await render(() => <TestDatePicker />);
    await user.click(input());

    await press(centerOf(trigger()));
    await afterFlush();
    // Opening moved focus to the Calendar's day, not the Trigger.
    expect(popup()).toContainElement(document.activeElement as HTMLElement);

    await press(centerOf(trigger()));
    await afterFlush();
    expect(shown()).toBe(false);
  });

  it("is disabled when the Root is", async () => {
    await render(() => <TestDatePicker disabled />);

    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveAttribute("data-disabled", "");
  });

  it("warns in development when render does not render a button", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await render(() => (
      <DatePicker.Root>
        <DatePicker.Trigger render={(props) => <span {...props} />} />
      </DatePicker.Root>
    ));

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "DatePicker.Trigger's render function rendered a <span>",
      ),
    );
  });

  it("throws a descriptive error outside DatePicker.Root", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <DatePicker.Trigger />
      </Errored>
    ));

    expect(
      screen.getByText(
        "Error: [menhir] DatePicker parts must be placed within <DatePicker.Root>.",
      ),
    ).toBeInTheDocument();
  });
});
