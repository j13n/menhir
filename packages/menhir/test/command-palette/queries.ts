// Queries the Command Palette tests share. A closed palette's dialog is
// hidden, so each looks at hidden elements too.
import { screen } from "@solidjs/testing-library";

export const dialog = () =>
  screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
export const input = () =>
  screen.getByRole("combobox", { hidden: true }) as HTMLInputElement;
export const list = () => screen.getByRole("listbox", { hidden: true });
export const item = (name: string) =>
  screen.getByRole("option", { name, hidden: true });
export const button = (name: string) =>
  screen.getByRole("button", { name, hidden: true });
/** The names of the items in the list, in order. */
export const items = () =>
  screen
    .queryAllByRole("option", { hidden: true })
    .map((option) => option.textContent);
/** The text of the item the Input names in `aria-activedescendant`. */
export const active = () => {
  const id = input().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : undefined;
};
