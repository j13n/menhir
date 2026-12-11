import { PromptInput } from "menhir/prompt-input";
import type { PromptInputStatus } from "menhir/prompt-input";
import { createSignal, For, onCleanup } from "solid-js";

// A pretend reply, written a word at a time, as an assistant's arrives.
const reply =
  "Every prompt gets this same reply here, written a word at a time as a model streams its answer. While it writes, the send button is a stop button: press it to cut the reply short.";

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
    <div class="flex w-md max-w-full flex-col gap-4 text-sm">
      <ol class="flex flex-col gap-3" aria-live="polite">
        <For each={messages()}>
          {(message) => (
            <li class="whitespace-pre-wrap odd:max-w-[80%] odd:self-end odd:rounded-2xl odd:bg-stone-200 odd:px-3 odd:py-1.5 even:leading-relaxed dark:odd:bg-stone-800">
              {message}
            </li>
          )}
        </For>
      </ol>
      <PromptInput.Root
        class="flex flex-col gap-2 rounded-2xl border border-stone-300 bg-white p-2 shadow-xs focus-within:border-stone-500 focus-within:outline-1 focus-within:outline-stone-500 dark:border-stone-700 dark:bg-stone-900 dark:focus-within:border-stone-400 dark:focus-within:outline-stone-400"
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
          }, 100);
        }}
        onStop={() => {
          setStatus("stopping");
          // Your app stops the reply; here the timer, at once.
          end();
        }}
      >
        {/* field-sizing: content is the Textarea's own; max-h stops it growing. */}
        <PromptInput.Textarea
          class="box-border max-h-40 min-h-12 resize-none overflow-y-auto bg-transparent px-2 pt-1.5 outline-none placeholder:text-stone-500 dark:placeholder:text-stone-400"
          aria-label="Message"
          placeholder="Ask anything"
        />
        <div class="flex justify-end gap-1">
          <PromptInput.Submit
            class="group grid size-8 cursor-pointer place-items-center rounded-full bg-stone-900 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 data-disabled:cursor-default data-disabled:opacity-30 dark:bg-stone-100 dark:text-stone-900"
            aria-label={status() === "ready" ? "Send" : "Stop"}
          >
            {/* An arrow while ready, a square while a reply is written. */}
            <svg
              class="size-4 group-not-data-ready:hidden"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
            </svg>
            <svg
              class="size-3 group-data-ready:hidden"
              viewBox="0 0 12 12"
              aria-hidden="true"
            >
              <rect width="12" height="12" rx="2" fill="currentColor" />
            </svg>
          </PromptInput.Submit>
        </div>
      </PromptInput.Root>
    </div>
  );
}
