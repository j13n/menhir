// The test list and the cases left out are in ./README.md.
import { describe, expect, it, vi } from "vitest";

import { createSignal, flush } from "solid-js";

import {
  afterFlush,
  createRenderer,
  fireEvent,
  isJSDOM,
  screen,
} from "#test-utils";

import { keyboard } from "../../test/floating/input.ts";

import { PromptInput } from "./index.ts";
import type { PromptInputRootProps } from "./root/PromptInputRoot.tsx";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const history = ["first", "second", "third"];

/** Puts the caret at `offset`, `"end"` for the end of the text. */
function caretAt(offset: number | "end") {
  const at = offset === "end" ? textbox().value.length : offset;
  textbox().setSelectionRange(at, at);
}

describe("PromptInput history", () => {
  const { render } = createRenderer();

  const renderPrompt = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root history={history} {...props}>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));

  /** Presses Up or Down in the field, and lets the change land. */
  async function press(
    key: "ArrowUp" | "ArrowDown",
    init: KeyboardEventInit = {},
  ) {
    const allowed = fireEvent.keyDown(textbox(), { key, ...init });
    await afterFlush();
    return allowed;
  }

  it("recalls the newest prompt on Up in an empty field, with arrow-key and the key event, the caret at the end, and cancels the key", async () => {
    const onValueChange = vi.fn();
    await renderPrompt({ onValueChange });
    textbox().focus();

    const allowed = await press("ArrowUp");

    expect(allowed).toBe(false);
    expect(textbox()).toHaveValue("third");
    expect(textbox().selectionStart).toBe(5);
    expect(textbox().selectionEnd).toBe(5);
    const [value, details] = onValueChange.mock.lastCall!;
    expect(value).toBe("third");
    expect(details.reason).toBe("arrow-key");
    expect(details.event.type).toBe("keydown");
  });

  it("does nothing on Up with no history, or with text in a draft, and does not cancel the key", async () => {
    await render(() => (
      <PromptInput.Root>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));
    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("");
  });

  it("does nothing on Up in a draft with text, even with the caret at its start", async () => {
    await renderPrompt({ defaultValue: "draft" });
    caretAt(0);

    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("draft");
  });

  it("recalls the one before on Up with the caret at the very start of a recalled prompt; at the oldest it does nothing", async () => {
    await renderPrompt();
    await press("ArrowUp");
    caretAt(0);

    await press("ArrowUp");
    expect(textbox()).toHaveValue("second");
    caretAt(0);
    await press("ArrowUp");
    expect(textbox()).toHaveValue("first");
    caretAt(0);

    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("first");
  });

  it("does not recall on Up with the caret elsewhere in a recalled prompt, or a selection", async () => {
    await renderPrompt();
    await press("ArrowUp");

    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("third");

    textbox().setSelectionRange(0, 2);
    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("third");
  });

  it("goes forward on Down with the caret at the very end of a recalled prompt; past the newest it brings back the empty draft", async () => {
    const onValueChange = vi.fn();
    await renderPrompt({ onValueChange });
    await press("ArrowUp");
    caretAt(0);
    await press("ArrowUp");
    expect(textbox()).toHaveValue("second");

    expect(await press("ArrowDown")).toBe(false);
    expect(textbox()).toHaveValue("third");
    expect(textbox().selectionStart).toBe(5);

    await press("ArrowDown");
    expect(textbox()).toHaveValue("");
    expect(onValueChange.mock.lastCall![1].reason).toBe("arrow-key");

    // The draft is no recalled prompt: Down does nothing more.
    expect(await press("ArrowDown")).toBe(true);
  });

  it("does not go forward on Down with the caret elsewhere, or in a draft", async () => {
    await renderPrompt();
    expect(await press("ArrowDown")).toBe(true);

    await press("ArrowUp");
    caretAt(0);
    await press("ArrowUp");
    caretAt(2);

    expect(await press("ArrowDown")).toBe(true);
    expect(textbox()).toHaveValue("second");
  });

  it("recalls nothing on Up and Down with Shift, Alt, Ctrl or Meta, or while an input method composes", async () => {
    await renderPrompt();
    for (const init of [
      { shiftKey: true },
      { altKey: true },
      { ctrlKey: true },
      { metaKey: true },
      { isComposing: true },
      { keyCode: 229 },
    ]) {
      expect(await press("ArrowUp", init)).toBe(true);
      expect(textbox()).toHaveValue("");
    }
  });

  it("makes an edited recalled prompt the draft: Up at its start recalls nothing, and Enter sends the edited text", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit });
    await press("ArrowUp");

    await user.type(textbox(), "!");
    caretAt(0);

    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("third!");

    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith({ text: "third!", files: [] });
  });

  it("leaves the history when the app sets the value while a prompt is recalled", async () => {
    const [text, setText] = createSignal("");
    await renderPrompt({
      get value() {
        return text();
      },
      onValueChange: setText,
    });
    await press("ArrowUp");
    expect(textbox()).toHaveValue("third");

    setText("dictated");
    flush();
    caretAt(0);

    expect(await press("ArrowUp")).toBe(true);
    expect(textbox()).toHaveValue("dictated");
  });

  it("sends a recalled prompt and leaves the history: Up recalls the newest again", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit });
    await press("ArrowUp");
    caretAt(0);
    await press("ArrowUp");

    textbox().focus();
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(onSubmit).toHaveBeenCalledWith({ text: "second", files: [] });

    await press("ArrowUp");
    expect(textbox()).toHaveValue("third");
  });

  it("asks a controlled Root's onValueChange for a recall, and shows it only if the app takes it", async () => {
    const onValueChange = vi.fn();
    await renderPrompt({ value: "", onValueChange });

    await press("ArrowUp");

    expect(onValueChange).toHaveBeenCalledWith("third", expect.anything());
    expect(textbox()).toHaveValue("");
  });

  // Real key presses, so the browser moves the caret where the field
  // keeps the key.
  it.skipIf(isJSDOM)(
    "moves the caret on Up as the browser does on a recalled prompt, and the next Up at its start recalls",
    async () => {
      await renderPrompt();
      textbox().focus();

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("third");
      expect(textbox().selectionStart).toBe(5);

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("third");
      expect(textbox().selectionStart).toBe(0);

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("second");
    },
  );

  it.skipIf(isJSDOM)(
    "moves through the lines of a multi-line recalled prompt on Up before it recalls",
    async () => {
      await render(() => (
        <PromptInput.Root history={["older", "one\ntwo\nthree"]}>
          <PromptInput.Textarea aria-label="Message" />
        </PromptInput.Root>
      ));
      textbox().focus();

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("one\ntwo\nthree");

      // From the end of "three", up to "two" and to "one", the column kept.
      await keyboard("{ArrowUp}");
      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("one\ntwo\nthree");
      expect(textbox().selectionStart).toBe(3);

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox().selectionStart).toBe(0);
      expect(textbox()).toHaveValue("one\ntwo\nthree");

      await keyboard("{ArrowUp}");
      await afterFlush();
      expect(textbox()).toHaveValue("older");
    },
  );
});
