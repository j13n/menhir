import { afterEach, describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  renderOnServer,
  screen,
} from "#test-utils";

import PromptInputFixture from "./PromptInputFixture.tsx";

const fixture = "/test/prompt-input/PromptInputFixture.tsx";
const textbox = (name: string) =>
  screen.getByRole<HTMLTextAreaElement>("textbox", { name });
const button = (name: string) => screen.getByRole("button", { name });

describe("<PromptInput.Root /> hydration", () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());

  it("has the text, Submit's state and the status in the server HTML, with a controlled text and with none", async () => {
    const container = await renderOnServer(fixture);

    expect(textbox("Empty message")).toHaveValue("");
    expect(textbox("Drafted message")).toHaveValue("Draft text");
    expect(textbox("Empty message")).toHaveAttribute("rows", "1");
    expect(button("Send empty")).toHaveAttribute("aria-disabled", "true");
    expect(button("Send empty")).toHaveAttribute("type", "submit");
    expect(button("Send drafted")).not.toHaveAttribute("aria-disabled");
    expect(button("Dictate")).toHaveAttribute("aria-pressed", "false");
    for (const part of [
      screen.getByRole("form", { name: "Empty" }),
      textbox("Empty message"),
      button("Dictate"),
      button("Send empty"),
    ]) {
      expect(part).toHaveAttribute("data-ready", "");
    }
    // Nothing hydrates it, so cleanup would not remove it.
    container.remove();
  });

  it("adopts the server's elements; then typing, sending by Enter and recalling by Up work", async () => {
    const container = await renderOnServer(fixture);
    const serverTextarea = container.querySelector("textarea");

    // A hydration mismatch is reported on the console, not thrown.
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    const { user } = await render(() => <PromptInputFixture />, {
      hydrate: container,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(textbox("Empty message")).toBe(serverTextarea);
    expect(textbox("Drafted message")).toHaveValue("Draft text");

    await user.type(textbox("Empty message"), "Hello");
    await afterFlush();
    expect(button("Send empty")).not.toHaveAttribute("aria-disabled");

    await user.keyboard("{Enter}");
    await afterFlush();
    expect(textbox("Empty message")).toHaveValue("");
    expect(screen.getByTestId("sent")).toHaveTextContent("Hello");

    await user.keyboard("{ArrowUp}");
    await afterFlush();
    expect(textbox("Empty message")).toHaveValue("Hello");
  });
});
