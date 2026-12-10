import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { describe, expect, test } from "vitest";

import PromptInputAttachments from "./PromptInputAttachments";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

/** Picks `files` in the file input Attach clicks, as the browser's picker does. */
function pick(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}

describe("the Prompt Input page's Attachments recipe", () => {
  test("attaches a picked file, announces it, turns down one it does not accept, and sends the prompt with it", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount, container } = render(() => (
          <PromptInputAttachments />
        ));
        const input =
          container.querySelector<HTMLInputElement>('input[type="file"]')!;
        const list = getByRole("list");
        expect(list).toBeEmptyDOMElement();

        pick(input, [
          new File(["%PDF"], "paper.pdf", { type: "application/pdf" }),
          new File(["x"], "notes.txt", { type: "text/plain" }),
        ]);
        await settled();

        expect(list).toHaveTextContent("paper.pdf");
        expect(list).not.toHaveTextContent("notes.txt");
        expect(list.nextElementSibling).toHaveTextContent(
          "paper.pdf attached. notes.txt is not an image or a PDF.",
        );
        expect(
          getByRole("button", { name: "Remove paper.pdf" }),
        ).toBeInTheDocument();
        expect(container.querySelector(".prompt-error")).toHaveTextContent(
          "notes.txt is not an image or a PDF.",
        );

        fireEvent.click(getByRole("button", { name: "Send" }));
        await settled();

        expect(container.querySelector("output")).toHaveTextContent(
          "(paper.pdf)",
        );
        expect(list).toBeEmptyDOMElement();
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
