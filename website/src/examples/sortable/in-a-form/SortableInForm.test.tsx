import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import SortableInForm from "./SortableInForm";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe("the Sortable page's In a form recipe", () => {
  test("submits the columns in the order the user puts them in", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, getByText, unmount } = render(() => (
          <SortableInForm />
        ));

        fireEvent.click(getByRole("button", { name: "name" }));
        fireEvent.click(getByRole("button", { name: "date" }));
        await settled();
        fireEvent.click(getByRole("button", { name: "Save" }));
        await settled();

        expect(getByText("size, date, name")).toBeInTheDocument();
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
