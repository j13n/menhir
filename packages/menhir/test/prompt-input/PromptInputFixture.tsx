// Rendered on the server and hydrated in the test, so both sides get the
// same tree: one Prompt Input with a default text, one without, and one
// with an image attached by default.
import { createSignal, For } from "solid-js";

import { PromptInput } from "../../src/prompt-input/index.ts";

export default function PromptInputFixture() {
  const [sent, setSent] = createSignal<string[]>([]);
  const [draft, setDraft] = createSignal("Draft text");
  return (
    <>
      <PromptInput.Root
        aria-label="Empty"
        history={sent()}
        onSubmit={({ text }) => {
          setSent((list) => [...list, text]);
        }}
      >
        <PromptInput.Textarea aria-label="Empty message" name="prompt" />
        <PromptInput.Speech aria-label="Dictate" />
        <PromptInput.Submit aria-label="Send empty" />
      </PromptInput.Root>
      <PromptInput.Root
        aria-label="Drafted"
        value={draft()}
        onValueChange={setDraft}
      >
        <PromptInput.Textarea aria-label="Drafted message" />
        <PromptInput.Submit aria-label="Send drafted" />
      </PromptInput.Root>
      <PromptInput.Root
        aria-label="Attaching"
        defaultFiles={[new File(["x"], "photo.png", { type: "image/png" })]}
      >
        <PromptInput.Attachments aria-label="Attached files">
          {(file, preview) => (
            <PromptInput.Attachment file={file}>
              {preview() && <img src={preview()} alt="" />}
              {file.name}
              <PromptInput.AttachmentRemove
                aria-label={`Remove ${file.name}`}
              />
            </PromptInput.Attachment>
          )}
        </PromptInput.Attachments>
        <PromptInput.Textarea aria-label="Attaching message" />
        <PromptInput.Attach aria-label="Attach" />
      </PromptInput.Root>
      <ul data-testid="sent">
        <For each={sent()}>{(text) => <li>{text}</li>}</For>
      </ul>
    </>
  );
}
