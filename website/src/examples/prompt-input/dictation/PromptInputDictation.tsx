import { PromptInput } from "menhir/prompt-input";
import { createSignal, onCleanup, onSettled } from "solid-js";

import "../css/prompt-input.css";

// The browser's speech recognition, where it has one: Chrome, Edge and
// Safari name it webkitSpeechRecognition, and Firefox has none.
type Recognition = EventTarget & {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
};
type RecognitionResultEvent = Event & {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

const speech = globalThis as unknown as {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const recognizer = () =>
  speech.SpeechRecognition ?? speech.webkitSpeechRecognition;

export default function PromptInputDictation() {
  const [text, setText] = createSignal("");
  const [listening, setListening] = createSignal(false);
  // Read once mounted: the server, which renders the page first, has none,
  // and hydration keeps the button it rendered.
  const [canDictate, setCanDictate] = createSignal(false);
  onSettled(() => {
    setCanDictate(Boolean(recognizer()));
  });
  let recognition: Recognition | undefined;
  onCleanup(() => recognition?.stop());

  const listen = () => {
    // What was typed before dictation starts, which the words follow.
    const before = text() && `${text().trimEnd()} `;
    recognition = new (recognizer()!)();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = document.documentElement.lang || "en";
    recognition.addEventListener("result", (event) => {
      const { results } = event as RecognitionResultEvent;
      const heard = Array.from(results, (result) => result[0]!.transcript);
      setText(before + heard.join(""));
    });
    // Recognition ends by itself on silence or an error.
    recognition.addEventListener("end", () => setListening(false));
    recognition.start();
    setListening(true);
  };

  return (
    <div class="chat">
      <PromptInput.Root
        class="prompt"
        aria-label="Message the assistant"
        value={text()}
        onValueChange={setText}
        // abort(), not stop(): stop() delivers a last result, which would
        // write the prompt just sent back into the field.
        onSubmit={() => recognition?.abort()}
      >
        <PromptInput.Textarea
          class="prompt-field"
          aria-label="Message"
          placeholder="Type, or dictate"
        />
        <div class="prompt-actions">
          <PromptInput.Speech
            class="prompt-speech"
            aria-label="Dictate"
            disabled={!canDictate()}
            active={listening()}
            onActiveChange={(on) => (on ? listen() : recognition?.stop())}
          >
            🎤
          </PromptInput.Speech>
          <PromptInput.Submit class="prompt-submit" aria-label="Send" />
        </div>
      </PromptInput.Root>
    </div>
  );
}
