import { fireEvent, render } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { onFlush } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import PromptInputDictation from "./PromptInputDictation";
import { untimedAttribution } from "../../../untimedAttribution";

const settled = () => new Promise<void>((resolve) => onFlush(resolve));

/** A speech recognition that hears what the test says. */
class FakeRecognition extends EventTarget {
  static last: FakeRecognition | undefined;
  continuous = false;
  interimResults = false;
  lang = "";
  start = vi.fn(() => {
    FakeRecognition.last = this;
  });
  // As a browser does, stop() delivers what was heard so far, then ends;
  // abort() only ends.
  stop = vi.fn(() => {
    this.hear(...this.heard);
    this.dispatchEvent(new Event("end"));
  });
  abort = vi.fn(() => this.dispatchEvent(new Event("end")));
  heard: string[] = [];
  hear(...transcripts: string[]) {
    this.heard = transcripts;
    const event = new Event("result") as Event & { results: unknown };
    event.results = transcripts.map((transcript) => [{ transcript }]);
    this.dispatchEvent(event);
  }
}

describe("the Prompt Input page's Dictation recipe", () => {
  afterEach(() => vi.unstubAllGlobals());

  test("writes what it hears after the typed text, and turns off when recognition ends", async () => {
    vi.stubGlobal("webkitSpeechRecognition", FakeRecognition);
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = render(() => <PromptInputDictation />);
        const field = getByRole<HTMLTextAreaElement>("textbox", {
          name: "Message",
        });
        const speech = getByRole("button", { name: "Dictate" });
        field.value = "Note:";
        fireEvent.input(field);
        await settled();

        fireEvent.click(speech);
        await settled();
        expect(speech).toHaveAttribute("aria-pressed", "true");

        FakeRecognition.last!.hear("buy", " milk");
        await settled();
        expect(field).toHaveValue("Note: buy milk");

        fireEvent.click(speech);
        await settled();
        expect(FakeRecognition.last!.stop).toHaveBeenCalled();
        expect(speech).toHaveAttribute("aria-pressed", "false");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });

  test("disables the button where the browser has no speech recognition", async () => {
    const { getByRole, unmount } = render(() => <PromptInputDictation />);

    expect(getByRole("button", { name: "Dictate" })).toBeDisabled();
    unmount();
  });

  test("leaves the field empty once a dictated prompt is sent", async () => {
    vi.stubGlobal("webkitSpeechRecognition", FakeRecognition);
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = render(() => <PromptInputDictation />);
        const field = getByRole<HTMLTextAreaElement>("textbox", {
          name: "Message",
        });
        fireEvent.click(getByRole("button", { name: "Dictate" }));
        await settled();
        FakeRecognition.last!.hear("hello");
        await settled();

        fireEvent.keyDown(field, { key: "Enter" });
        await settled();
        await settled();

        expect(field).toHaveValue("");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
