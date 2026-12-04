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
  input,
  popup,
  shown,
  trigger,
} from "../../../test/date-picker/queries.ts";
import { stubPopover } from "../../../test/popover/stubPopover.ts";
import { DatePicker } from "../index.ts";

describeConformance(
  "<DatePicker.Popup />",
  (props) => (
    <DatePicker.Root>
      <DatePicker.Popup {...props} />
    </DatePicker.Root>
  ),
  { tagName: "DIV" },
);

describe("<DatePicker.Popup />", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  it("renders a manual popover, a non-modal dialog that takes focus from a press, with the Root's id, shown while open", async () => {
    const { user } = await render(() => <TestDatePicker />);

    expect(popup()).toHaveAttribute("popover", "manual");
    expect(popup()).toHaveAttribute("role", "dialog");
    expect(popup()).toHaveAttribute("aria-modal", "false");
    expect(popup()).toHaveAttribute("tabindex", "-1");
    expect(input()).toHaveAttribute("aria-controls", popup().id);
    expect(shown()).toBe(false);
    expect(popup()).toHaveAttribute("data-closed", "");

    await user.click(trigger());
    await afterFlush();
    expect(shown()).toBe(true);
    expect(popup()).toHaveAttribute("data-open", "");
    expect(popup()).toHaveAccessibleName("Calendar");
  });

  it("keeps the Root's id over a consumer's", async () => {
    await render(() => (
      <DatePicker.Root>
        <DatePicker.Input aria-label="Due date" />
        {/* @ts-expect-error: the Popup takes no id */}
        <DatePicker.Popup id="mine" data-testid="popup" />
      </DatePicker.Root>
    ));

    expect(popup().id).not.toBe("mine");
    expect(input()).toHaveAttribute("aria-controls", popup().id);
  });

  it.skipIf(isJSDOM)("is placed below the Input, at its start", async () => {
    // Away from the viewport's edges, which `shift` keeps it from.
    const { user } = await render(() => (
      <div style={{ padding: "40px" }}>
        <TestDatePicker />
      </div>
    ));
    await user.click(trigger());
    await afterFlush();
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const below = input().getBoundingClientRect();
    const box = popup().getBoundingClientRect();
    expect(Math.round(box.top)).toBe(Math.round(below.bottom));
    expect(Math.round(box.left)).toBe(Math.round(below.left));
  });

  it.skipIf(isJSDOM)("is placed against anchor", async () => {
    let anchor!: HTMLDivElement;
    const { user } = await render(() => (
      <DatePicker.Root>
        <DatePicker.Input aria-label="Due date" />
        <DatePicker.Trigger aria-label="Choose date" />
        <DatePicker.Popup data-testid="popup" anchor={() => anchor}>
          Calendar
        </DatePicker.Popup>
        <div
          ref={anchor}
          style={{
            position: "fixed",
            top: "300px",
            left: "200px",
            width: "10px",
            height: "10px",
          }}
        />
      </DatePicker.Root>
    ));
    await user.click(screen.getByRole("button", { name: "Choose date" }));
    await afterFlush();
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const box = popup().getBoundingClientRect();
    expect(Math.round(box.top)).toBe(310);
    expect(Math.round(box.left)).toBe(200);
  });

  it("closes on Escape with escape-key, cancels it, and returns focus to the Input when a key opened it", async () => {
    const onOpenChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker today="2026-12-04" onOpenChange={onOpenChange} />
    ));
    input().focus();
    await user.keyboard("{ArrowDown}");
    await afterFlush();
    expect(document.activeElement).toBe(dayCell("2026-12-04"));

    expect(fireEvent.keyDown(dayCell("2026-12-04"), { key: "Escape" })).toBe(
      false,
    );
    await afterFlush();

    expect(onOpenChange).toHaveBeenLastCalledWith(false, {
      reason: "escape-key",
      event: expect.any(KeyboardEvent),
    });
    expect(shown()).toBe(false);
    expect(document.activeElement).toBe(input());
  });

  it("returns focus to the Trigger on Escape when the Trigger opened it, and changes nothing", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <TestDatePicker
        today="2026-12-04"
        defaultValue="2026-12-10"
        onValueChange={onValueChange}
      />
    ));
    await user.click(trigger());
    await afterFlush();
    expect(document.activeElement).toBe(dayCell("2026-12-10"));
    await user.keyboard("{ArrowRight}");
    await afterFlush();

    await user.keyboard("{Escape}");
    await afterFlush();

    expect(shown()).toBe(false);
    expect(document.activeElement).toBe(trigger());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input()).toHaveValue("12/10/2026");
  });

  it.skipIf(isJSDOM)(
    "closes with focus-out when focus leaves for an element outside the Date Picker, and not for the Input",
    async () => {
      const onOpenChange = vi.fn();
      const { user } = await render(() => (
        <>
          <TestDatePicker today="2026-12-04" onOpenChange={onOpenChange} />
          <button>Elsewhere</button>
        </>
      ));
      await user.click(trigger());
      await afterFlush();

      await user.click(input());
      await afterFlush();
      expect(shown()).toBe(true);

      // Down Arrow in the open Date Picker's Input moves focus back in.
      await user.keyboard("{ArrowDown}");
      await afterFlush();
      expect(document.activeElement).toBe(dayCell("2026-12-04"));
      await user.click(screen.getByRole("button", { name: "Elsewhere" }));
      await afterFlush();
      expect(onOpenChange).toHaveBeenLastCalledWith(false, {
        reason: "focus-out",
        event: expect.any(FocusEvent),
      });
      expect(shown()).toBe(false);
    },
  );

  it.skipIf(isJSDOM)(
    "stays open on a press on its text, which focuses the popup",
    async () => {
      const { user } = await render(() => <TestDatePicker />);
      await user.click(trigger());
      await afterFlush();

      const heading = document.getElementById(
        screen.getByRole("grid").getAttribute("aria-labelledby")!,
      )!;
      await user.click(heading);
      await afterFlush();

      expect(shown()).toBe(true);
      expect(document.activeElement).toBe(popup());
    },
  );
});
