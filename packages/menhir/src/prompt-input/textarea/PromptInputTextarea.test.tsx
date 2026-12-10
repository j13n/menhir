// The test list and the cases left out are in ../README.md.
import { describe, expect, it, vi } from "vitest";

import { createSignal } from "solid-js";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  fireEvent,
  isJSDOM,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputRootProps } from "../root/PromptInputRoot.tsx";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");

describeConformance(
  "<PromptInput.Textarea />",
  (props) => (
    <PromptInput.Root>
      <PromptInput.Textarea {...props} />
    </PromptInput.Root>
  ),
  { tagName: "TEXTAREA" },
);

describe("<PromptInput.Textarea />", () => {
  const { render } = createRenderer();

  const renderPrompt = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root {...props}>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));

  it("renders a textarea with rows=1 and field-sizing: content; the consumer's rows and style win", async () => {
    await render(() => (
      <PromptInput.Root>
        <PromptInput.Textarea aria-label="Message" />
        <PromptInput.Textarea
          aria-label="Long"
          rows={3}
          style={{ "field-sizing": "fixed" }}
        />
      </PromptInput.Root>
    ));
    const message = screen.getByRole("textbox", { name: "Message" });
    const long = screen.getByRole("textbox", { name: "Long" });

    expect(message.tagName).toBe("TEXTAREA");
    expect(message).toHaveAttribute("rows", "1");
    expect(message.getAttribute("style")).toContain("field-sizing: content");
    expect(message).toHaveAttribute("data-ready", "");
    expect(long).toHaveAttribute("rows", "3");
    expect(long.getAttribute("style")).toContain("field-sizing: fixed");
  });

  it("sends on Enter: onSubmit gets the text as written, not trimmed", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit });

    await user.type(textbox(), "  Hello ");
    await user.keyboard("{Enter}");

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: "  Hello ",
      files: [],
    });
  });

  it("sends through requestSubmit, so the form's submit event fires", async () => {
    const onFormSubmit = vi.fn();
    const { user, container } = await renderPrompt();
    container.querySelector("form")!.addEventListener("submit", onFormSubmit);
    const requestSubmit = vi.spyOn(HTMLFormElement.prototype, "requestSubmit");

    await user.type(textbox(), "Hello{Enter}");

    expect(requestSubmit).toHaveBeenCalledOnce();
    expect(onFormSubmit).toHaveBeenCalledOnce();
    requestSubmit.mockRestore();
  });

  it("inserts no new line on Enter; Shift+Enter inserts one and sends nothing", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit, defaultValue: "" });

    await user.type(textbox(), "One{Shift>}{Enter}{/Shift}Two");

    expect(textbox()).toHaveValue("One\nTwo");
    expect(onSubmit).not.toHaveBeenCalled();

    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledWith({ text: "One\nTwo", files: [] });
  });

  it("sends on Ctrl+Enter and Meta+Enter", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit });

    await user.type(textbox(), "One{Control>}{Enter}{/Control}");
    await afterFlush();
    await user.type(textbox(), "Two{Meta>}{Enter}{/Meta}");

    expect(onSubmit.mock.calls).toEqual([
      [{ text: "One", files: [] }],
      [{ text: "Two", files: [] }],
    ]);
  });

  it("sends nothing on Enter in an empty field, or one of only spaces and new lines", async () => {
    const onSubmit = vi.fn();
    const { user } = await renderPrompt({ onSubmit });

    await user.type(textbox(), "{Enter}");
    expect(textbox()).toHaveValue("");

    await user.type(textbox(), "  {Shift>}{Enter}{/Shift} {Enter}");

    expect(textbox()).toHaveValue("  \n ");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends nothing on Enter while an input method composes, and does not cancel it", async () => {
    const onSubmit = vi.fn();
    await renderPrompt({ onSubmit, defaultValue: "日本" });

    fireEvent.compositionStart(textbox());
    const allowed = fireEvent.keyDown(textbox(), {
      key: "Enter",
      isComposing: true,
    });

    expect(allowed).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends nothing on the Enter that ends a composition after compositionend (keyCode 229)", async () => {
    const onSubmit = vi.fn();
    await renderPrompt({ onSubmit, defaultValue: "日本" });

    fireEvent.compositionStart(textbox());
    fireEvent.compositionEnd(textbox());
    const allowed = fireEvent.keyDown(textbox(), {
      key: "Enter",
      keyCode: 229,
    });

    expect(allowed).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("empties the field once sent, with submit and the submit event", async () => {
    const onValueChange = vi.fn();
    const { user } = await renderPrompt({ onValueChange });

    await user.type(textbox(), "Hello{Enter}");
    await afterFlush();

    expect(textbox()).toHaveValue("");
    const [value, details] = onValueChange.mock.lastCall!;
    expect(value).toBe("");
    expect(details.reason).toBe("submit");
    expect(details.event.type).toBe("submit");
  });

  it("asks a controlled Root to empty the field", async () => {
    const [text, setText] = createSignal("Hello");
    const onValueChange = vi.fn(setText);
    const { user } = await renderPrompt({
      get value() {
        return text();
      },
      onValueChange,
    });

    await user.type(textbox(), "{Enter}");
    await afterFlush();

    expect(onValueChange).toHaveBeenCalledWith("", expect.anything());
    expect(textbox()).toHaveValue("");
  });

  it("brings the text back after a rejected submit, with submit-error; text written since is kept", async () => {
    const onValueChange = vi.fn();
    let reject!: () => void;
    const { user } = await renderPrompt({
      onValueChange,
      onSubmit: () =>
        new Promise((_, rejectSubmit) => {
          reject = () => rejectSubmit(new Error("offline"));
        }),
    });

    await user.type(textbox(), "Hello{Enter}");
    await afterFlush();
    expect(textbox()).toHaveValue("");

    reject();
    await afterFlush();

    expect(textbox()).toHaveValue("Hello");
    expect(onValueChange.mock.lastCall![1].reason).toBe("submit-error");

    await user.type(textbox(), "{Enter}");
    await afterFlush();
    await user.type(textbox(), "Next");
    reject();
    await afterFlush();

    expect(textbox()).toHaveValue("Next");
  });

  it("brings the text back after a submit that throws, with submit-error", async () => {
    const onValueChange = vi.fn();
    const { user } = await renderPrompt({
      onValueChange,
      onSubmit: () => {
        throw new Error("offline");
      },
    });

    await user.type(textbox(), "Hello{Enter}");
    await afterFlush();
    await afterFlush();

    expect(textbox()).toHaveValue("Hello");
    expect(onValueChange.mock.lastCall![1].reason).toBe("submit-error");
  });

  it("keeps the field empty after a submit that resolves", async () => {
    const { user } = await renderPrompt({ onSubmit: async () => "sent" });

    await user.type(textbox(), "Hello{Enter}");
    await afterFlush();
    await afterFlush();

    expect(textbox()).toHaveValue("");
  });

  it.skipIf(isJSDOM)(
    "grows with its text up to the app's max-height, then scrolls",
    async () => {
      const { user } = await render(() => (
        <PromptInput.Root>
          <PromptInput.Textarea
            aria-label="Message"
            style={{
              "box-sizing": "border-box",
              "line-height": "20px",
              "max-height": "100px",
              "overflow-y": "auto",
              width: "200px",
            }}
          />
        </PromptInput.Root>
      ));
      const oneLine = textbox().offsetHeight;

      await user.type(textbox(), "a{Shift>}{Enter}{/Shift}b");
      expect(textbox().offsetHeight).toBeGreaterThan(oneLine);

      await user.type(
        textbox(),
        "{Shift>}{Enter}{Enter}{Enter}{Enter}{Enter}{Enter}{/Shift}c",
      );
      expect(textbox().offsetHeight).toBe(100);
      expect(textbox().scrollHeight).toBeGreaterThan(100);
    },
  );

  it.skipIf(isJSDOM)(
    "sets its height from scrollHeight where field-sizing is not supported",
    async () => {
      const supports = vi
        .spyOn(CSS, "supports")
        .mockImplementation(() => false);
      const [text, setText] = createSignal("");
      await render(() => (
        <PromptInput.Root value={text()} onValueChange={setText}>
          <PromptInput.Textarea
            aria-label="Message"
            style={{
              "field-sizing": "fixed",
              "box-sizing": "border-box",
              "line-height": "20px",
              "max-height": "100px",
              "overflow-y": "auto",
              width: "200px",
            }}
          />
        </PromptInput.Root>
      ));
      await afterFlush();
      const oneLine = textbox().offsetHeight;

      setText("a\nb\nc");
      await afterFlush();
      expect(textbox().offsetHeight).toBeGreaterThan(oneLine);
      expect(textbox().scrollHeight).toBe(textbox().clientHeight);

      setText("a");
      await afterFlush();
      expect(textbox().offsetHeight).toBe(oneLine);
      supports.mockRestore();
    },
  );
});
