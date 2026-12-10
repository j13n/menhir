import { Checkbox } from "menhir/checkbox";
import { Field } from "menhir/field";
import { Form } from "menhir/form";
import type { FormErrors } from "menhir/form";
import { PromptInput } from "menhir/prompt-input";
import type { PromptInputStatus } from "menhir/prompt-input";
import { createSignal, For, onCleanup } from "solid-js";

import { ExampleCard, ExampleGroup } from "./ExampleGroup";

export default function FormExamples() {
  // The Fieldset's topics: at least one, an error from outside.
  const [chosenTopics, setChosenTopics] = createSignal(["Releases"]);
  // The Form's errors, as a server would answer: one name is taken.
  const [joinErrors, setJoinErrors] = createSignal<FormErrors>({});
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
    <ExampleGroup category="Forms">
      <ExampleCard name="Field" href="/docs/components/field">
        <Field.Root name="email" class="flex flex-col gap-1">
          <div class="flex items-center justify-between gap-4">
            <Field.Label>Email</Field.Label>
            <Field.Control
              type="email"
              required
              class="w-36 min-w-0 rounded-md border border-stone-300 bg-transparent px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-invalid:border-red-600 dark:border-stone-700 dark:data-invalid:border-red-400"
            />
          </div>
          <Field.Description class="text-sm opacity-70">
            Leave it empty to see the error.
          </Field.Description>
          <Field.Error class="text-sm text-red-600 dark:text-red-400" />
        </Field.Root>
      </ExampleCard>
      <ExampleCard name="Fieldset" href="/docs/components/field#fieldset">
        <Field.Root
          name="topics"
          error={
            chosenTopics().length === 0 ? "Choose at least one." : undefined
          }
        >
          <Field.Control
            render={(props) => (
              <fieldset {...props} class="flex flex-col gap-2" />
            )}
          >
            <legend class="mb-1">Email me about</legend>
            <For each={["Releases", "Events"]}>
              {(topic) => (
                <label class="flex items-center justify-between gap-4">
                  {topic}
                  <Checkbox.Root
                    name="topics"
                    value={topic}
                    checked={chosenTopics().includes(topic)}
                    onCheckedChange={(on) =>
                      setChosenTopics((list) =>
                        on ? [...list, topic] : list.filter((t) => t !== topic),
                      )
                    }
                    class="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-stone-400 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-checked:border-transparent data-checked:bg-stone-800 dark:border-stone-500 dark:text-stone-900 dark:data-checked:bg-stone-300"
                  >
                    <Checkbox.Indicator class="hidden h-3 w-1.5 -translate-y-px rotate-45 border-r-2 border-b-2 border-current data-checked:block" />
                  </Checkbox.Root>
                </label>
              )}
            </For>
            <Field.Description class="text-sm opacity-70">
              Uncheck both to see the error.
            </Field.Description>
            <Field.Error class="text-sm text-red-600 dark:text-red-400" />
          </Field.Control>
        </Field.Root>
      </ExampleCard>
      <ExampleCard name="Form" href="/docs/components/form">
        <Form
          class="flex flex-col gap-2"
          errors={joinErrors()}
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setJoinErrors(
              data.get("username") === "menhir"
                ? { username: "That name is taken." }
                : {},
            );
          }}
        >
          <Field.Root name="username" class="flex flex-col gap-1">
            <div class="flex items-center justify-between gap-4">
              <Field.Label>Username</Field.Label>
              <Field.Control
                required
                class="w-36 min-w-0 rounded-md border border-stone-300 bg-transparent px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-invalid:border-red-600 dark:border-stone-700 dark:data-invalid:border-red-400"
              />
            </div>
            <Field.Description class="text-sm opacity-70">
              Try “menhir”, or leave it empty.
            </Field.Description>
            <Field.Error class="text-sm text-red-600 dark:text-red-400" />
          </Field.Root>
          <button
            type="submit"
            class="self-end rounded-md bg-stone-800 px-3 py-1 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:bg-stone-300 dark:text-stone-900"
          >
            Join
          </button>
        </Form>
      </ExampleCard>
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
