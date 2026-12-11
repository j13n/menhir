import { PromptInput } from "menhir/prompt-input";
import type { PromptInputStatus } from "menhir/prompt-input";
import { createSignal, onCleanup } from "solid-js";

import { ExampleCard, ExampleGroup } from "./ExampleGroup";

export default function AIExamples() {
  // The Prompt Input's reply: a pretend one, written for a second and a
  // half unless stopped; the prompts sent are its history.
  const [replyStatus, setReplyStatus] =
    createSignal<PromptInputStatus>("ready");
  const [prompts, setPrompts] = createSignal<string[]>([]);
  // A file attached to start with, so the card shows an attachment.
  const notes = new File(["Release notes"], "notes.txt", {
    type: "text/plain",
  });
  let replyTimer: ReturnType<typeof setTimeout> | undefined;
  const endReply = () => {
    clearTimeout(replyTimer);
    setReplyStatus("ready");
  };
  onCleanup(() => clearTimeout(replyTimer));
  return (
    <ExampleGroup category="AI Elements">
      <ExampleCard name="Prompt Input" href="/docs/components/prompt-input">
        <div class="flex flex-col gap-2">
          <PromptInput.Root
            aria-label="Message the assistant"
            status={replyStatus()}
            history={prompts()}
            defaultFiles={[notes]}
            onSubmit={({ text }) => {
              setPrompts((list) => [...list, text]);
              setReplyStatus("streaming");
              replyTimer = setTimeout(endReply, 1500);
            }}
            onStop={endReply}
            class="flex flex-wrap items-end gap-2 rounded-xl border border-stone-300 p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-stone-500 data-dragging:outline-dashed dark:border-stone-700"
          >
            <PromptInput.Attachments
              class="flex basis-full flex-wrap gap-1 empty:hidden"
              announce={({ added, removed }) =>
                [
                  ...added.map((file) => `${file.name} attached.`),
                  ...removed.map((file) => `${file.name} removed.`),
                ].join(" ")
              }
            >
              {(file) => (
                <PromptInput.Attachment
                  file={file}
                  class="flex items-center gap-1 rounded-md bg-stone-200 py-0.5 ps-2 pe-0.5 text-sm dark:bg-stone-700"
                >
                  {file.name}
                  <PromptInput.AttachmentRemove
                    aria-label={`Remove ${file.name}`}
                    class="grid size-5 cursor-pointer place-items-center rounded focus-visible:outline-2 focus-visible:outline-stone-500"
                  >
                    ×
                  </PromptInput.AttachmentRemove>
                </PromptInput.Attachment>
              )}
            </PromptInput.Attachments>
            <PromptInput.Attach
              aria-label="Attach files"
              class="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500"
            >
              +
            </PromptInput.Attach>
            <PromptInput.Textarea
              aria-label="Message"
              placeholder="Ask anything"
              class="box-border max-h-24 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent p-1 text-sm outline-none"
            />
            <PromptInput.Submit
              aria-label={replyStatus() === "ready" ? "Send" : "Stop"}
              class="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-stone-800 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-disabled:cursor-default data-disabled:opacity-40 data-ready:before:content-['↑'] not-data-ready:before:size-2.5 not-data-ready:before:bg-current not-data-ready:before:content-[''] dark:bg-stone-300 dark:text-stone-900"
            />
          </PromptInput.Root>
          <p class="text-sm opacity-70">
            Enter sends, Up brings a prompt back, and + attaches files.
          </p>
        </div>
      </ExampleCard>
    </ExampleGroup>
  );
}
