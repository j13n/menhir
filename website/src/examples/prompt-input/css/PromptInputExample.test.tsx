import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import PromptInputExample from "./PromptInputExample";
import TailwindExample from "../tailwind/PromptInputExample";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

describe.each([
  ["CSS", PromptInputExample],
  ["Tailwind", TailwindExample],
])("the Prompt Input page's example with %s", (_, Example) => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("sends on Enter, writes a reply that Stop ends, and recalls the prompt on Up", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = render(() => <Example />);
        const field = getByRole<HTMLTextAreaElement>("textbox", {
          name: "Message",
        });
        expect(getByRole("button", { name: "Send" })).toHaveAttribute(
          "aria-disabled",
          "true",
        );

        field.value = "Hello";
        fireEvent.input(field);
        await settled();
        fireEvent.keyDown(field, { key: "Enter" });
        await settled();

        expect(field).toHaveValue("");
        const stop = getByRole("button", { name: "Stop" });
        expect(stop).toHaveAttribute("data-streaming", "");
        vi.advanceTimersByTime(450);
        await settled();
        expect(getByRole("list").textContent).toMatch(/Hello\s*Every prompt/);

        fireEvent.click(stop);
        await settled();
        expect(getByRole("button", { name: "Send" })).toHaveAttribute(
          "data-ready",
          "",
        );

        fireEvent.keyDown(field, { key: "ArrowUp" });
        await settled();
        expect(field).toHaveValue("Hello");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
