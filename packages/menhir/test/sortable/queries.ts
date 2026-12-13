import { screen } from "#test-utils";

/** The button that moves the item. */
export const handle = (value: string) =>
  screen.getByRole("button", { name: `Move ${value}` });

export const item = (value: string) => screen.getByTestId(value);

/** The items' values in the order of the document. */
export const order = () =>
  screen
    .getAllByRole("listitem")
    .map((element) => element.dataset.testid)
    .join("");

/** What the live region says. */
export const announced = () =>
  document.querySelector("[aria-live]")!.textContent;

/** How far an item is shown from its place, along a column or a row. */
export const distance = (value: string, axis: "x" | "y" = "y") =>
  item(value).style.getPropertyValue(`--sortable-${axis}`);
