import { PromptInput } from "menhir/prompt-input";
import { Select } from "menhir/select";
import { createSignal, For } from "solid-js";

import "../css/prompt-input.css";
import "../../select/css/select.css";

const models = [
  { value: "fast", label: "Fast" },
  { value: "thorough", label: "Thorough" },
];

export default function PromptInputModelPicker() {
  const [model, setModel] = createSignal<string | null>("fast");
  const [sent, setSent] = createSignal("");
  return (
    <div class="chat">
      <PromptInput.Root
        class="prompt"
        aria-label="Message the assistant"
        onSubmit={({ text }) => setSent(`${model()}: ${text}`)}
      >
        <PromptInput.Textarea
          class="prompt-field"
          aria-label="Message"
          placeholder="Ask anything"
        />
        <div class="prompt-actions">
          {/* Its hidden input is part of the form, under its name. */}
          <Select.Root name="model" value={model()} onValueChange={setModel}>
            <Select.Trigger
              class="select-trigger prompt-picker"
              aria-label="Model"
            >
              <Select.Value>
                {(value) =>
                  models.find((option) => option.value === value)?.label
                }
              </Select.Value>
            </Select.Trigger>
            <Select.Popup class="select-popup" side="top" sideOffset={4}>
              <For each={models}>
                {(option) => (
                  <Select.Item class="select-item" value={option.value}>
                    <Select.ItemIndicator class="select-indicator">
                      ✓
                    </Select.ItemIndicator>
                    {option.label}
                  </Select.Item>
                )}
              </For>
            </Select.Popup>
          </Select.Root>
          <PromptInput.Submit class="prompt-submit" aria-label="Send" />
        </div>
      </PromptInput.Root>
      <output>{sent()}</output>
    </div>
  );
}
