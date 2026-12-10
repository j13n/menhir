import { PromptInput } from "menhir/prompt-input";
import type { PromptInputStatus } from "menhir/prompt-input";
import { createSignal, For, onCleanup } from "solid-js";

// A reply written a word at a time, as an assistant's arrives.
const reply = "Here is a reply, written a word at a time, which Stop ends.";

export default function PromptInputExample() {
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  const [messages, setMessages] = createSignal<string[]>([]);
  const [prompts, setPrompts] = createSignal<string[]>([]);
  let timer: ReturnType<typeof setInterval> | undefined;
  const end = () => {
    clearInterval(timer);
    setStatus("ready");
  };
  onCleanup(() => clearInterval(timer));
  return (
    <div class="flex w-full max-w-md flex-col gap-3 text-sm">
      <ol class="flex flex-col gap-2" aria-live="polite">
        <For each={messages()}>
          {(message) => (
            <li class="whitespace-pre-wrap odd:self-end odd:rounded-xl odd:bg-stone-200 odd:px-3 odd:py-1.5 dark:odd:bg-stone-700">
              {message}
            </li>
          )}
        </For>
      </ol>
      <PromptInput.Root
        class="flex flex-col gap-1 rounded-xl border border-stone-300 p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-stone-400 dark:border-stone-600"
        aria-label="Message the assistant"
        status={status()}
        history={prompts()}
        onSubmit={({ text }) => {
          setPrompts((list) => [...list, text]);
          setMessages((list) => [...list, text, ""]);
          setStatus("streaming");
          const words = reply.split(" ");
          timer = setInterval(() => {
            const word = words.shift();
            if (word === undefined) return end();
            setMessages((list) => [
              ...list.slice(0, -1),
              `${list.at(-1)} ${word}`.trim(),
            ]);
          }, 150);
        }}
        onStop={() => {
          setStatus("stopping");
          // Your app stops the reply; here the timer, at once.
          end();
        }}
      >
        {/* field-sizing: content is the Textarea's own; max-h stops it growing. */}
        <PromptInput.Textarea
          class="box-border max-h-40 resize-none overflow-y-auto bg-transparent p-1 outline-none"
          aria-label="Message"
          placeholder="Ask anything"
        />
        <div class="flex justify-end gap-1">
          <PromptInput.Submit
            class="grid size-8 cursor-pointer place-items-center rounded-full bg-stone-800 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-disabled:cursor-default data-disabled:opacity-40 data-ready:before:content-['↑'] not-data-ready:before:size-2.5 not-data-ready:before:bg-current not-data-ready:before:content-[''] dark:bg-stone-300 dark:text-stone-900"
            aria-label={status() === "ready" ? "Send" : "Stop"}
          />
        </div>
      </PromptInput.Root>
    </div>
  );
}
