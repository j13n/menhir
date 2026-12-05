import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import DatePickerInAField from "./DatePickerInAField";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe("the Date Picker page's In a Field recipe", () => {
  test("is labelled and described by the Field with the locale's format, reads a typed date, and its error shows once touched", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, container, unmount } = render(() => (
          <form>
            <DatePickerInAField />
          </form>
        ));
        const input = getByRole<HTMLInputElement>("combobox", {
          name: "Start date",
        });
        expect(input).toHaveAccessibleDescription("dd.mm.yyyy");

        // Required and empty: leaving it touches the field.
        fireEvent.focusOut(input);
        await settled();
        expect(input).toHaveAttribute("aria-invalid", "true");

        // Typed in German, read back on blur.
        fireEvent.input(input, { target: { value: "4.12.2026" } });
        fireEvent.blur(input);
        fireEvent.focusOut(input);
        await settled();
        expect(input).toHaveValue("04.12.2026");
        expect(input).not.toHaveAttribute("aria-invalid");
        expect(
          new FormData(container.querySelector("form")!).get("start"),
        ).toBe("2026-12-04");

        // Before min: set, and reported.
        fireEvent.input(input, { target: { value: "31.12.2025" } });
        fireEvent.blur(input);
        fireEvent.focusOut(input);
        await settled();
        expect(input).toHaveAttribute("aria-invalid", "true");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
