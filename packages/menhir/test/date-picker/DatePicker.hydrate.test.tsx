import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  renderOnServer,
  screen,
} from "#test-utils";

import { stubPopover } from "../popover/stubPopover.ts";
import { dayCell } from "../calendar/TestCalendar.tsx";
import DatePickerFixture from "./DatePickerFixture.tsx";

const fixture = "/test/date-picker/DatePickerFixture.tsx";
const input = (name: string) =>
  screen.getByRole<HTMLInputElement>("combobox", { name });
const hidden = (name: string) =>
  document.querySelector<HTMLInputElement>(
    `input[type="date"][name="${name}"]`,
  )!;
const popup = (name: string) => screen.getByTestId(`${name}-popup`);
const formData = () =>
  Object.fromEntries(new FormData(document.querySelector("form")!));

describe("<DatePicker.Root /> hydration", () => {
  const { render } = createRenderer();
  stubPopover();
  afterEach(() => vi.restoreAllMocks());

  // The server render runs the modules: one that read `document` or
  // `window` there would fail it.
  it("renders closed with no value: the Input and hidden input empty, the Popup hidden, ids linked", async () => {
    const container = await renderOnServer(fixture);

    expect(input("due date")).toHaveAttribute("value", "");
    expect(input("due date")).toHaveAttribute("aria-expanded", "false");
    expect(hidden("due")).toHaveAttribute("value", "");
    expect(popup("due")).toHaveAttribute("popover", "manual");
    expect(popup("due").matches(":popover-open")).toBe(false);
    expect(popup("due").id).not.toBe("");
    expect(input("due date")).toHaveAttribute("aria-controls", popup("due").id);
    expect(
      screen.getByRole("button", { name: "Choose due date" }),
    ).toHaveAttribute("aria-controls", popup("due").id);
    // The Calendar inside renders no hidden input of its own.
    expect(container.querySelectorAll('input[type="date"]')).toHaveLength(2);
    container.remove();
  });

  it("renders closed with a value: the Input's text, the hidden input's value and the Trigger's name", async () => {
    const container = await renderOnServer(fixture);

    expect(input("start date")).toHaveAttribute("value", "12/10/2026");
    expect(hidden("start")).toHaveAttribute("value", "2026-12-10");
    expect(
      screen.getByRole("button", {
        name: "Change start date, Thursday, December 10, 2026",
      }),
    ).toBeInTheDocument();
    container.remove();
  });

  it("adopts the server's elements without warnings; opening, picking and typing work afterwards", async () => {
    const container = await renderOnServer(fixture);
    const serverInput = input("due date");

    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    const { user } = await render(() => <DatePickerFixture />, {
      hydrate: container,
    });
    await afterFlush();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(input("due date")).toBe(serverInput);

    await user.click(screen.getByRole("button", { name: "Choose due date" }));
    await afterFlush();
    expect(popup("due").matches(":popover-open")).toBe(true);
    expect(document.activeElement).toBe(dayCell("2026-12-04"));

    await user.click(dayCell("2026-12-18"));
    await afterFlush();
    expect(input("due date")).toHaveValue("12/18/2026");
    expect(document.activeElement).toBe(input("due date"));

    await user.clear(input("start date"));
    await user.type(input("start date"), "01/05/2027{Enter}");
    await afterFlush();
    expect(formData()).toEqual({ due: "2026-12-18", start: "2027-01-05" });
  });
});
