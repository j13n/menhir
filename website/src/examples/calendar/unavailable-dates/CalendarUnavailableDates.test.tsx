import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import CalendarUnavailableDates from "./CalendarUnavailableDates";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe("the Calendar page's Unavailable dates recipe", () => {
  test("marks weekends and days outside min and max unavailable, and picks only the rest", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { container, unmount } = render(() => (
          <form>
            <CalendarUnavailableDates />
          </form>
        ));
        const day = (date: string) =>
          container.querySelector<HTMLElement>(
            `td[aria-label="${new Intl.DateTimeFormat("en-US", {
              dateStyle: "full",
              timeZone: "UTC",
            }).format(new Date(date))}"]`,
          )!;
        const delivery = () =>
          new FormData(container.querySelector("form")!).get("delivery");

        // Saturday 12 December, and Friday 4 December, before min.
        for (const date of ["2026-12-12", "2026-12-04"]) {
          expect(day(date)).toHaveAttribute("aria-disabled", "true");
          fireEvent.click(day(date));
        }
        await settled();
        expect(delivery()).toBe("");

        fireEvent.click(day("2026-12-11"));
        await settled();
        expect(day("2026-12-11")).toHaveAttribute("aria-selected", "true");
        expect(delivery()).toBe("2026-12-11");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
