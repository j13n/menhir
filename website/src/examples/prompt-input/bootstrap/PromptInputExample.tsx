import type {
  PromptInputFilesAnnouncement,
  PromptInputStatus,
} from "menhir/prompt-input";
import { createSignal, For, onCleanup, onSettled } from "solid-js";

import { PromptInput } from "../../../looks/bootstrap/components/prompt-input";
import styles from "./chat.module.css";

// A pretend reply, written a word at a time, as an assistant's arrives.
const reply =
  "Every prompt gets this same reply here, written a word at a time as a model streams its answer. While it writes, the send button is a stop button: press it to cut the reply short.";

// The browser's speech recognition, where it has one: Chrome, Edge and
// Safari name it webkitSpeechRecognition, and Firefox has none.
type Recognition = EventTarget & {
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
};
const speech = globalThis as unknown as {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

// What a screen reader hears for each pick, paste, drop or remove.
const describeChange = ({ added, removed }: PromptInputFilesAnnouncement) =>
  [
    ...added.map((file) => `${file.name} attached.`),
    ...removed.map((file) => `${file.name} removed.`),
  ].join(" ");

export default function PromptInputExample() {
  const [text, setText] = createSignal("");
  const [status, setStatus] = createSignal<PromptInputStatus>("ready");
  const [messages, setMessages] = createSignal<string[]>([]);
  const [listening, setListening] = createSignal(false);
  // Read once mounted: the server, which renders the page first, has none.
  const [canDictate, setCanDictate] = createSignal(false);
  onSettled(() => {
    setCanDictate(
      Boolean(speech.SpeechRecognition ?? speech.webkitSpeechRecognition),
    );
  });
  let timer: ReturnType<typeof setInterval> | undefined;
  let recognition: Recognition | undefined;
  const end = () => {
    clearInterval(timer);
    setStatus("ready");
  };
  onCleanup(() => {
    clearInterval(timer);
    recognition?.abort();
  });

  // Dictation writes into the field, after what was typed.
  const listen = () => {
    const before = text() && `${text().trimEnd()} `;
    const Recognizer =
      speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    recognition = new Recognizer!();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.addEventListener("result", (event) => {
      const { results } = event as Event & {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      };
      setText(before + Array.from(results, (r) => r[0]!.transcript).join(""));
    });
    recognition.addEventListener("end", () => setListening(false));
    recognition.start();
    setListening(true);
  };

  return (
    <div class={styles.chat}>
      <ol class={styles.messages} aria-live="polite">
        <For each={messages()}>{(message) => <li>{message}</li>}</For>
      </ol>
      <PromptInput.Root
        aria-label="Message the assistant"
        value={text()}
        onValueChange={setText}
        status={status()}
        onSubmit={({ text: prompt, files }) => {
          recognition?.abort();
          const names = files.map((file) => file.name).join(", ");
          const sent = names ? `${prompt} (${names})` : prompt;
          setMessages((list) => [...list, sent, ""]);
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
        <PromptInput.Attachments announce={describeChange}>
          {(file, preview) => (
            <PromptInput.Attachment file={file}>
              <PromptInput.AttachmentPreview preview={preview()} />
              <PromptInput.AttachmentName>
                {file.name}
              </PromptInput.AttachmentName>
              <PromptInput.AttachmentRemove
                aria-label={`Remove ${file.name}`}
              />
            </PromptInput.Attachment>
          )}
        </PromptInput.Attachments>
        <PromptInput.Group>
          <PromptInput.Attach aria-label="Attach files" />
          <PromptInput.Textarea
            aria-label="Message"
            placeholder="Ask anything, or drop a file"
          />
          <PromptInput.Speech
            aria-label="Dictate"
            disabled={!canDictate()}
            active={listening()}
            onActiveChange={(on) => (on ? listen() : recognition?.stop())}
          />
          <PromptInput.Submit
            aria-label={status() === "ready" ? "Send" : "Stop"}
          />
        </PromptInput.Group>
      </PromptInput.Root>
    </div>
  );
}
