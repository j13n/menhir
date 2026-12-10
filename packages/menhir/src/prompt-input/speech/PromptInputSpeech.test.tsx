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

const speech = () => screen.getByRole("button", { name: "Dictate" });

describeConformance(
  "<PromptInput.Speech />",
  (props) => (
    <PromptInput.Root>
      <PromptInput.Speech {...props} />
    </PromptInput.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<PromptInput.Speech />", () => {
  const { render } = createRenderer();

  function renderSpeech(options: { disabled?: boolean } = {}) {
    const [status, setStatus] = createSignal<PromptInputStatus>("ready");
    const [active, setActive] = createSignal(false);
    const onActiveChange = vi.fn();
    const result = render(() => (
      <PromptInput.Root status={status()}>
        <PromptInput.Speech
          aria-label="Dictate"
          active={active()}
          onActiveChange={onActiveChange}
          disabled={options.disabled}
        />
      </PromptInput.Root>
    ));
    return { result, setStatus, setActive, onActiveChange };
  }

  it("renders a toggle button: type=button, aria-pressed and data-unpressed; active gives aria-pressed=true and data-pressed (A)", async () => {
    const { result, setActive } = renderSpeech();
    await result;

    expect(speech()).toHaveAttribute("type", "button");
    expect(speech()).toHaveAttribute("aria-pressed", "false");
    expect(speech()).toHaveAttribute("data-unpressed", "");
    expect(speech()).toHaveAttribute("data-ready", "");

    setActive(true);
    flush();

    expect(speech()).toHaveAttribute("aria-pressed", "true");
    expect(speech()).toHaveAttribute("data-pressed", "");
    expect(speech()).not.toHaveAttribute("data-unpressed");
  });

  it("calls onActiveChange with the opposite of active on a press, Enter and Space (A)", async () => {
    const { result, setActive, onActiveChange } = renderSpeech();
    const { user } = await result;

    await user.click(speech());
    expect(onActiveChange).toHaveBeenLastCalledWith(true);

    setActive(true);
    flush();
    speech().focus();
    await user.keyboard("{Enter}");
    expect(onActiveChange).toHaveBeenLastCalledWith(false);

    await user.keyboard(" ");
    expect(onActiveChange).toHaveBeenCalledTimes(3);
  });

  it("stays as active says until the app changes it", async () => {
    const { result } = renderSpeech();
    const { user } = await result;

    await user.click(speech());
    await afterFlush();

    expect(speech()).toHaveAttribute("aria-pressed", "false");
  });

  it("is aria-disabled with data-disabled while a reply is in progress, and a press calls nothing", async () => {
    const { result, setStatus, onActiveChange } = renderSpeech();
    const { user } = await result;

    for (const status of ["streaming", "stopping"] as const) {
      setStatus(status);
      flush();
      expect(speech()).toHaveAttribute("aria-disabled", "true");
      expect(speech()).toHaveAttribute("data-disabled", "");
      expect(speech()).not.toHaveAttribute("disabled");
      await user.click(speech());
    }

    expect(onActiveChange).not.toHaveBeenCalled();
  });

  it("is disabled natively, with data-disabled, by the consumer's disabled", async () => {
    const { result } = renderSpeech({ disabled: true });
    await result;

    expect(speech()).toBeDisabled();
    expect(speech()).toHaveAttribute("data-disabled", "");
  });

  it.skipIf(isJSDOM)("keeps focus as a reply starts and ends", async () => {
    const { result, setStatus } = renderSpeech();
    const { user } = await result;
    await user.click(speech());

    for (const status of ["streaming", "ready"] as const) {
      setStatus(status);
      await afterFlush();
      expect(speech()).toHaveFocus();
    }
  });
});
