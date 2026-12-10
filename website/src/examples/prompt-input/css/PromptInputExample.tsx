import { PromptInput } from "menhir/prompt-input";
import type { PromptInputStatus } from "menhir/prompt-input";
import { createSignal, For, onCleanup } from "solid-js";

import "./prompt-input.css";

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
    <div class="chat">
      <ol class="messages" aria-live="polite">
        <For each={messages()}>{(message) => <li>{message}</li>}</For>
      </ol>
      <PromptInput.Root
        class="prompt"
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
        <PromptInput.Textarea
          class="prompt-field"
          aria-label="Message"
          placeholder="Ask anything"
        />
        <div class="prompt-actions">
          <PromptInput.Submit
            class="prompt-submit"
            aria-label={status() === "ready" ? "Send" : "Stop"}
          />
        </div>
      </PromptInput.Root>
    </div>
  );
}
