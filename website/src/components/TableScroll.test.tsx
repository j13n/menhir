import { render } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import TableScroll from "./TableScroll";

describe("TableScroll", () => {
  test("holds its table in a Scroll Area scroller, named, which scrolls sideways", () => {
    const { getByRole } = render(() => (
      <TableScroll label="Root props">
        <table>
          <tbody>
            <tr>
              <td>checked</td>
            </tr>
          </tbody>
        </table>
      </TableScroll>
    ));
    const scroller = getByRole("group", { name: "Root props" });
    expect(scroller).toHaveClass("overflow-x-auto");
    expect(scroller).toContainElement(getByRole("table"));
  });

  test("takes its name from an element, such as the heading that names its table", () => {
    const { getByRole } = render(() => (
      <section>
        <h2 id="inputs">Inputs</h2>
        <TableScroll labelledBy="inputs">
          <table />
        </TableScroll>
      </section>
    ));
    expect(getByRole("group", { name: "Inputs" })).toContainElement(
      getByRole("table"),
    );
  });
});
