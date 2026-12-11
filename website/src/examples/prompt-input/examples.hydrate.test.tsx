import { screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, test, vi } from "vitest";

import { hydrate, renderOnServer } from "../../../test/hydrate";
import BootstrapExample from "./bootstrap/PromptInputExample";
import PromptInputDictation from "./dictation/PromptInputDictation";
import ShadcnExample from "./shadcn/PromptInputExample";

const dictate = () => screen.getByRole("button", { name: "Dictate" });

// Each example reads speech recognition once mounted. The server has none,
// so it renders Dictate disabled, and hydration keeps a static attribute as
// the server wrote it (#352).
describe.each([
  {
    name: "the Dictation recipe",
    path: "/src/examples/prompt-input/dictation/PromptInputDictation.tsx",
    Example: PromptInputDictation,
  },
  {
    name: "the shadcn look's example",
    path: "/src/examples/prompt-input/shadcn/PromptInputExample.tsx",
    Example: ShadcnExample,
  },
  {
    name: "the Bootstrap look's example",
    path: "/src/examples/prompt-input/bootstrap/PromptInputExample.tsx",
    Example: BootstrapExample,
  },
])("Prompt Input: $name, hydrated", ({ path, Example }) => {
  afterEach(() => vi.unstubAllGlobals());

  test("enables the server's Dictate where the browser has speech recognition", async () => {
    const container = await renderOnServer(path);
    const serverDictate = dictate();
    expect(serverDictate).toBeDisabled();

    vi.stubGlobal("webkitSpeechRecognition", class {});
    await hydrate(() => <Example />, container);

    expect(dictate()).toBe(serverDictate);
    expect(dictate()).toBeEnabled();
  });

  test("keeps Dictate disabled where the browser has none", async () => {
    const container = await renderOnServer(path);

    await hydrate(() => <Example />, container);

    expect(dictate()).toBeDisabled();
  });
});
