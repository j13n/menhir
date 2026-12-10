import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import PromptInputModelPicker from "./PromptInputModelPicker";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe("the Prompt Input page's Model picker recipe", () => {
  test("sends the prompt with the model picked, whose hidden input is in the form", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = render(() => <PromptInputModelPicker />);
        const field = getByRole<HTMLTextAreaElement>("textbox", {
          name: "Message",
        });
        const form = getByRole<HTMLFormElement>("form");
        expect(getByRole("combobox", { name: "Model" })).toHaveTextContent(
          "Fast",
        );
        expect(new FormData(form).get("model")).toBe("fast");

        field.value = "Hello";
        fireEvent.input(field);
        await settled();
        fireEvent.keyDown(field, { key: "Enter" });
        await settled();

        expect(getByRole("status")).toHaveTextContent("fast: Hello");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
