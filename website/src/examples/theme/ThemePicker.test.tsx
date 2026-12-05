import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import { themeExample } from "./index";
import { untimedAttribution } from "../../untimedAttribution";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe.each([
  { name: "css", example: themeExample.css },
  { name: "tailwind", example: themeExample.tailwind },
])("the Theme example in $name", ({ example }) => {
  test("offers the themes in a Select and applies and saves the one chosen", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = render(() => example.render());
        flush();

        const trigger = getByRole("combobox", { name: "Theme" });
        expect(trigger.textContent).toBe("paper");

        fireEvent.click(getByRole("option", { name: "forest", hidden: true }));
        // The Select changes once the click has gone through its hidden input.
        await Promise.resolve();
        flush();

        expect(trigger.textContent).toBe("forest");
        expect(document.documentElement).toHaveAttribute(
          "data-theme",
          "forest",
        );
        expect(localStorage.getItem("theme")).toBe("forest");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
