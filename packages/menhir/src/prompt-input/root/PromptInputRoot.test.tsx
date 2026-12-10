// The test list and the cases left out are in ../README.md.
import { describe, expect, it, vi } from "vitest";

import { createSignal, Errored, flush } from "solid-js";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputRootProps } from "./PromptInputRoot.tsx";
import type { PromptInputStatus } from "./PromptInputRootContext.ts";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");

describeConformance(
  "<PromptInput.Root />",
  // The suite's props type `onSubmit` as the DOM's handler; it passes none.
  (props) => <PromptInput.Root {...(props as PromptInputRootProps)} />,
  { tagName: "FORM" },
);

describe("<PromptInput.Root />", () => {
  const { render } = createRenderer();

  it("renders a form with no role or name of its own, and data-ready", async () => {
    const { container } = await render(() => <PromptInput.Root />);
    const form = container.querySelector("form")!;

    expect(form).not.toBeNull();
    expect(form.getAttributeNames().sort()).toEqual(["data-ready"]);
    expect(screen.queryByRole("form")).toBeNull();
  });

  it("is a form landmark once named with aria-label", async () => {
    await render(() => <PromptInput.Root aria-label="Message the assistant" />);

    expect(
      screen.getByRole("form", { name: "Message the assistant" }),
    ).toBeInTheDocument();
  });

  it("sets exactly one of data-ready, data-streaming and data-stopping on every part, by the status", async () => {
    const [status, setStatus] = createSignal<PromptInputStatus>("ready");
    const { container } = await render(() => (
      <PromptInput.Root status={status()}>
        <PromptInput.Textarea aria-label="Message" />
        <PromptInput.Speech aria-label="Dictate" />
        <PromptInput.Submit aria-label="Send" />
      </PromptInput.Root>
    ));
    const parts = [
      container.querySelector("form")!,
      textbox(),
      ...screen.getAllByRole("button"),
    ];

    for (const value of ["ready", "streaming", "stopping"] as const) {
      setStatus(value);
      flush();
      for (const part of parts) {
        expect(
          ["ready", "streaming", "stopping"].filter((name) =>
            part.hasAttribute(`data-${name}`),
          ),
        ).toEqual([value]);
      }
    }
  });

  it("uncontrolled: shows defaultValue; an edit calls onValueChange with the text, input-change and the input event", async () => {
    const onValueChange = vi.fn();
    const { user } = await render(() => (
      <PromptInput.Root defaultValue="Hel" onValueChange={onValueChange}>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));
    expect(textbox()).toHaveValue("Hel");

    await user.type(textbox(), "lo");

    expect(textbox()).toHaveValue("Hello");
    const [value, details] = onValueChange.mock.lastCall!;
    expect(value).toBe("Hello");
    expect(details.reason).toBe("input-change");
    expect(details.event.type).toBe("input");
  });

  it("controlled: shows value and follows the app's changes; a declined edit is undone", async () => {
    const [text, setText] = createSignal("Hello");
    const { user } = await render(() => (
      <PromptInput.Root
        value={text()}
        onValueChange={(value) => {
          if (value.length <= 6) setText(value);
        }}
      >
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));
    expect(textbox()).toHaveValue("Hello");

    setText("Hi");
    flush();
    expect(textbox()).toHaveValue("Hi");

    await user.type(textbox(), "there");
    await afterFlush();

    expect(text()).toBe("Hither");
    expect(textbox()).toHaveValue("Hither");
  });

  it("throws a descriptive error for a part outside the Root", async () => {
    await render(() => (
      <Errored fallback={(error) => <p>{String(error())}</p>}>
        <PromptInput.Submit />
      </Errored>
    ));

    expect(
      screen.getByText(
        "Error: [menhir] PromptInput parts must be placed within <PromptInput.Root>.",
      ),
    ).toBeInTheDocument();
  });
});
