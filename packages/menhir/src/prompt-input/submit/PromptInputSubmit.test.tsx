// The test list and the cases left out are in ../README.md.
import { describe, expect, it, vi } from "vitest";

import { createSignal, flush } from "solid-js";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputStatus } from "../root/PromptInputRootContext.ts";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const button = () => screen.getByRole("button", { name: "Send" });

describeConformance(
  "<PromptInput.Submit />",
  (props) => (
    <PromptInput.Root defaultValue="Hello">
      <PromptInput.Submit {...props} />
    </PromptInput.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<PromptInput.Submit />", () => {
  const { render } = createRenderer();

  function renderPrompt(options: { defaultValue?: string } = {}) {
    const [status, setStatus] = createSignal<PromptInputStatus>("ready");
    const onSubmit = vi.fn();
    const onStop = vi.fn();
    const result = render(() => (
      <PromptInput.Root
        defaultValue={options.defaultValue}
        status={status()}
        onSubmit={onSubmit}
        onStop={onStop}
      >
        <PromptInput.Textarea aria-label="Message" />
        <PromptInput.Submit aria-label="Send" />
      </PromptInput.Root>
    ));
    return { result, setStatus, onSubmit, onStop };
  }

  it("renders a submit button while ready", async () => {
    await renderPrompt({ defaultValue: "Hello" });

    expect(button().tagName).toBe("BUTTON");
    expect(button()).toHaveAttribute("type", "submit");
    expect(button()).not.toHaveAttribute("aria-disabled");
    expect(button()).toHaveAttribute("data-ready", "");
  });

  it("sends the prompt when pressed, and empties the field", async () => {
    const { result, onSubmit } = renderPrompt();
    const { user } = await result;

    await user.type(textbox(), "Hello");
    await user.click(button());
    await afterFlush();

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: "Hello",
      files: [],
    });
    expect(textbox()).toHaveValue("");
  });

  it("is aria-disabled while the field is empty or only whitespace, and a press sends nothing", async () => {
    const { result, onSubmit } = renderPrompt();
    const { user } = await result;
    expect(button()).toHaveAttribute("aria-disabled", "true");
    expect(button()).toHaveAttribute("data-disabled", "");

    await user.click(button());
    await user.type(textbox(), "  ");
    await afterFlush();
    expect(button()).toHaveAttribute("aria-disabled", "true");
    await user.click(button());

    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(textbox(), "a");
    await afterFlush();
    expect(button()).not.toHaveAttribute("aria-disabled");
    expect(button()).not.toHaveAttribute("data-disabled");
  });

  it("is a Stop button while streaming: type=button, not disabled; a press calls onStop and does not submit", async () => {
    const { result, setStatus, onSubmit, onStop } = renderPrompt();
    const { user, container } = await result;
    const onFormSubmit = vi.fn();
    container.querySelector("form")!.addEventListener("submit", onFormSubmit);

    setStatus("streaming");
    flush();

    expect(button()).toHaveAttribute("type", "button");
    expect(button()).not.toHaveAttribute("aria-disabled");
    expect(button()).toHaveAttribute("data-streaming", "");

    await user.click(button());

    expect(onStop).toHaveBeenCalledOnce();
    expect(onFormSubmit).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends nothing on Enter while streaming, inserts no new line, and the field stays editable", async () => {
    const { result, setStatus, onSubmit } = renderPrompt();
    const { user } = await result;
    setStatus("streaming");
    flush();

    await user.type(textbox(), "Next{Enter}");

    expect(textbox()).toHaveValue("Next");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("is aria-disabled while stopping, and a press calls nothing", async () => {
    const { result, setStatus, onStop } = renderPrompt();
    const { user } = await result;
    setStatus("stopping");
    flush();

    expect(button()).toHaveAttribute("aria-disabled", "true");
    expect(button()).toHaveAttribute("data-stopping", "");
    await user.click(button());

    expect(onStop).not.toHaveBeenCalled();
  });

  it("never has the disabled attribute", async () => {
    const { result, setStatus } = renderPrompt();
    await result;
    for (const status of ["ready", "streaming", "stopping"] as const) {
      setStatus(status);
      flush();
      expect(button()).not.toHaveAttribute("disabled");
    }
  });

  it("sends nothing on the form's submit from another submitter while a reply is in progress or the field is empty", async () => {
    const [status, setStatus] = createSignal<PromptInputStatus>("ready");
    const onSubmit = vi.fn();
    const { user } = await render(() => (
      <PromptInput.Root status={status()} onSubmit={onSubmit}>
        <PromptInput.Textarea aria-label="Message" />
        <button type="submit">Other</button>
      </PromptInput.Root>
    ));
    const other = screen.getByRole("button", { name: "Other" });

    await user.click(other);
    await user.type(textbox(), "Hello");
    setStatus("streaming");
    flush();
    await user.click(other);

    expect(onSubmit).not.toHaveBeenCalled();
    expect(textbox()).toHaveValue("Hello");
  });

  it.skipIf(isJSDOM)(
    "keeps focus through each status change: ready, streaming, stopping, ready with an empty field",
    async () => {
      const { result, setStatus } = renderPrompt();
      const { user } = await result;
      await user.type(textbox(), "Hello");
      await user.click(button());
      expect(button()).toHaveFocus();

      for (const status of ["streaming", "stopping", "ready"] as const) {
        setStatus(status);
        await afterFlush();
        expect(button()).toHaveFocus();
      }
    },
  );
});
