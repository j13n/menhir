// Prompt Input as a form. The test list and the cases left out are in
// ./README.md.
import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  afterReset,
  createRenderer,
  isJSDOM,
  screen,
} from "#test-utils";

import { PromptInput } from "./index.ts";
import type { PromptInputRootProps } from "./root/PromptInputRoot.tsx";

const textbox = () =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
const form = () => screen.getByRole<HTMLFormElement>("form");
const button = (name: string) => screen.getByRole("button", { name });

describe("PromptInput in a form", () => {
  const { render } = createRenderer();

  const renderPrompt = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root aria-label="Prompt" {...props}>
        <PromptInput.Textarea aria-label="Message" name="prompt" />
        <PromptInput.Submit aria-label="Send" />
        <button type="reset">Reset</button>
      </PromptInput.Root>
    ));

  it("has the text in the form's data under the Textarea's name", async () => {
    const { user } = await renderPrompt();

    await user.type(textbox(), "Hello");

    expect(Object.fromEntries(new FormData(form()))).toEqual({
      prompt: "Hello",
    });
  });

  it("runs the form's validation before sending: an invalid control blocks onSubmit, is focused, and the text is kept", async () => {
    const onSubmit = vi.fn();
    const { user } = await render(() => (
      <PromptInput.Root aria-label="Prompt" onSubmit={onSubmit}>
        <PromptInput.Textarea aria-label="Message" />
        <select aria-label="Model" required>
          <option value="">Pick a model</option>
          <option value="fast">Fast</option>
        </select>
      </PromptInput.Root>
    ));
    const model = screen.getByRole("combobox", { name: "Model" });

    await user.type(textbox(), "Hello{Enter}");
    await afterFlush();

    expect(onSubmit).not.toHaveBeenCalled();
    expect(textbox()).toHaveValue("Hello");
    if (!isJSDOM) expect(model).toHaveFocus();

    await user.selectOptions(model, "fast");
    textbox().focus();
    await user.keyboard("{Enter}");

    expect(onSubmit).toHaveBeenCalledWith({ text: "Hello", files: [] });
  });

  it("never reaches validation for an empty required Textarea: Submit and Enter do nothing", async () => {
    const onInvalid = vi.fn();
    const { user } = await render(() => (
      <PromptInput.Root aria-label="Prompt">
        <PromptInput.Textarea
          aria-label="Message"
          required
          onInvalid={onInvalid}
        />
        <PromptInput.Submit aria-label="Send" />
      </PromptInput.Root>
    ));

    await user.click(button("Send"));
    await user.type(textbox(), "{Enter}");

    expect(onInvalid).not.toHaveBeenCalled();
  });

  it("puts the text back to defaultValue on a reset, with reset, and leaves a recalled prompt", async () => {
    const onValueChange = vi.fn();
    const { user } = await renderPrompt({
      defaultValue: "Hi",
      history: ["older"],
      onValueChange,
    });
    await user.clear(textbox());
    await user.keyboard("{ArrowUp}");
    await afterFlush();
    expect(textbox()).toHaveValue("older");

    await user.click(button("Reset"));
    await afterReset();

    expect(textbox()).toHaveValue("Hi");
    expect(onValueChange.mock.lastCall![1].reason).toBe("reset");

    // Hi is a draft with text: Up recalls nothing.
    textbox().setSelectionRange(0, 0);
    await user.keyboard("{ArrowUp}");
    await afterFlush();
    expect(textbox()).toHaveValue("Hi");
  });

  it("asks a controlled Root's onValueChange on a reset; declined, the field keeps value", async () => {
    const onValueChange = vi.fn();
    const { user } = await renderPrompt({ value: "Hello", onValueChange });

    await user.click(button("Reset"));
    await afterReset();

    expect(onValueChange).toHaveBeenCalledWith(
      "",
      expect.objectContaining({ reason: "reset" }),
    );
    expect(textbox()).toHaveValue("Hello");
  });

  it("cancels the native submission", async () => {
    const onFormSubmit = vi.fn((event: Event) => event.defaultPrevented);
    const { user } = await renderPrompt();
    document.addEventListener("submit", onFormSubmit);

    await user.type(textbox(), "Hello{Enter}");
    document.removeEventListener("submit", onFormSubmit);

    expect(onFormSubmit).toHaveReturnedWith(true);
  });
});
