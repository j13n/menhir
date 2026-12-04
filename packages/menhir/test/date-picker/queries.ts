// Queries for a TestDatePicker.
import { screen } from "@solidjs/testing-library";

export const input = () =>
  screen.getByRole<HTMLInputElement>("combobox", { name: "Due date" });
export const trigger = () =>
  screen.getByRole("button", { name: /^(Choose|Change) date/ });
export const popup = () => screen.getByTestId("popup");
export const hidden = () =>
  document.querySelector<HTMLInputElement>('input[type="date"]')!;
/** Whether the Popup is shown: `:popover-open`, stubbed in jsdom. */
export const shown = () => popup().matches(":popover-open");
