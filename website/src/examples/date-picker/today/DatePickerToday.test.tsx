import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import DatePickerToday from "./DatePickerToday";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe("the Date Picker page's Today recipe", () => {
  test("sets today's date when Today is pressed", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, container, unmount } = render(() => (
          <form>
            <DatePickerToday />
          </form>
        ));
        const now = new Date();
        const expected = new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }).format(now);

        fireEvent.click(getByRole("button", { name: "Today" }));
        await settled();

        expect(getByRole("combobox", { name: "Delivery" })).toHaveValue(
          expected,
        );
        expect(
          new FormData(container.querySelector("form")!).get("delivery"),
        ).toMatch(/^\d{4}-\d\d-\d\d$/);
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
