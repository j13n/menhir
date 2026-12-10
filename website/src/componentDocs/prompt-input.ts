import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

export const promptInputDoc: ComponentDoc = {
  slug: "prompt-input",
  name: "Prompt Input",
  category: "Forms",
  description:
    "A chat prompt input for an AI assistant: a text field that sends on Enter, stops a reply and recalls prompts. It is multi-line: Shift+Enter is a new line, and Enter sends nothing while an input method composes or the field is empty. The field grows with its text up to the max-height you set. While your app writes a reply, the send button is a stop button that keeps focus, and the field stays editable for the next message. Up and Down bring back earlier prompts, and a toggle button turns on your app's speech recognition.",
  anatomy: tsx`<PromptInput.Root>
  <PromptInput.Textarea />
  <PromptInput.Speech />
  <PromptInput.Submit />
</PromptInput.Root>`,
  api: [
    {
      part: "Root",
      description:
        "A <form> that holds the text, sends it and holds where the history is. Enter calls its requestSubmit(), so the browser validates the form's other controls, such as a model picker, first; it cancels the native submission once hydrated. It is a form landmark once you give it aria-label. Every part has data-ready, data-streaming or data-stopping, by the status.",
      props: [
        {
          name: "onSubmit",
          type: "(message: { text: string }) => void | Promise<unknown>",
          description:
            "Called with the text as written, not trimmed, when a prompt is sent; never with text that is empty or only whitespace. The field is emptied. If it throws, or the Promise you return rejects, the text comes back, unless the field has text again by then; report the error in onSubmit itself.",
        },
        {
          name: "status",
          type: '"ready" | "streaming" | "stopping"',
          default: '"ready"',
          description:
            "Your app's state of a reply. While it is not ready, Enter sends nothing and Submit is a stop button. Set it to streaming in onSubmit, and back to ready when the reply ends.",
        },
        {
          name: "onStop",
          type: "() => void",
          description:
            "Called when Submit is pressed while streaming. Stop the reply, and set the status to stopping until it has ended.",
        },
        {
          name: "history",
          type: "string[]",
          description:
            "Your earlier prompts, newest last, which Up and Down bring back into the field.",
        },
        {
          name: "value",
          type: "string",
          description:
            "The text, when controlled, as Input's: an edit you decline is undone. Dictation writes into the field through it.",
        },
        {
          name: "defaultValue",
          type: "string",
          default: '""',
          description:
            "The text to start with, when uncontrolled, and the text a form reset puts back.",
        },
        {
          name: "onValueChange",
          type: '(value: string, details: { reason: "input-change" | "reset" | "submit" | "submit-error" | "arrow-key"; event: Event }) => void',
          description:
            "Called with the new text on each edit, when sending empties the field (submit), when a failed submit brings it back (submit-error), when Up or Down recalls a prompt (arrow-key), and on a form reset.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the form as another component, which must render a <form>. Read once.",
        },
      ],
    },
    {
      part: "Textarea",
      description:
        'The text field: Input\'s Root as a <textarea rows="1">, which takes every attribute of one, such as name, placeholder or required. Name it with aria-label or a <label>. It sets field-sizing: content in its style, so it grows with its text: give it a max-height and overflow-y: auto, and it scrolls inside that once full. Where a browser lacks field-sizing, it sets its height from its text instead, which needs box-sizing: border-box.',
      props: [
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the field with your own component, which must render a <textarea>. Read once.",
        },
      ],
    },
    {
      part: "Submit",
      description:
        'One <button> that sends the prompt while ready, type="submit", and stops the reply while streaming, type="button". It is never disabled, so focus stays on it as the status changes: it has aria-disabled="true" and data-disabled, and a press does nothing, while the field is empty or only whitespace and while stopping. Menhir writes no text: name it by the status, such as aria-label={status() === "ready" ? "Send" : "Stop"}, and show its icon by [data-ready] and [data-streaming].',
      props: [
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the button with your own component, which must render a <button>. Read once.",
        },
      ],
    },
    {
      part: "Speech",
      description:
        'A toggle button, <button type="button" aria-pressed>, for speech your app recognises: dictation into the field, or a spoken turn. It has data-pressed or data-unpressed, and while a reply is in progress aria-disabled="true" and data-disabled, so it keeps focus and a press does nothing. Name it with aria-label, which stays the same whether it is pressed or not.',
      props: [
        {
          name: "active",
          type: "boolean",
          default: "false",
          description:
            "Whether your speech is on. Set it false when recognition ends by itself.",
        },
        {
          name: "onActiveChange",
          type: "(active: boolean) => void",
          description:
            "Called with the opposite of active when the button is pressed: start or stop recognition there.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Disables the button natively, such as where the browser has no speech recognition.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the button with your own component, which must render a <button>. Read once.",
        },
      ],
    },
  ],
  keyboard: [
    {
      keys: "Enter",
      action:
        "In the field, sends the prompt, also with Ctrl or Meta, and inserts no new line. Nothing while the field is empty or only whitespace, while a reply is in progress, or while an input method composes. On Submit or Speech, presses it.",
    },
    { keys: "Shift + Enter", action: "Inserts a new line." },
    {
      keys: "ArrowUp",
      action:
        "Brings back the prompt before, when the field is empty or the caret is at the very start of a prompt brought back and not yet edited. Elsewhere it moves the caret, so in several lines it reaches the start first.",
    },
    {
      keys: "ArrowDown",
      action:
        "Brings back the prompt after, when the caret is at the very end of a prompt brought back and not yet edited; past the newest, empties the field.",
    },
    { keys: "Space", action: "On Submit or Speech, presses it." },
  ],
  sections: [
    {
      id: "model-picker",
      title: "Model picker",
      text: "A model or effort picker is a Select inside the Root, beside the buttons: its hidden input is part of the form, so read its value in onSubmit, or make it required and the form's validation keeps a prompt from being sent without one. A Menu works the same way for a choice that is not a form value.",
    },
    {
      id: "dictation",
      title: "Dictation",
      text: "Speech is the button; recognition is yours. Here it is the browser's SpeechRecognition (webkitSpeechRecognition in Chrome, Edge and Safari), which writes what it hears into the field through the controlled value. Firefox has none, so the button is disabled there. A spoken turn sent as a message of its own works the same way: call your own onSubmit when recognition ends.",
    },
  ],
};
