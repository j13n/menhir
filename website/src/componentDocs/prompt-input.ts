import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

export const promptInputDoc: ComponentDoc = {
  slug: "prompt-input",
  name: "Prompt Input",
  category: "AI Elements",
  description:
    "A chat prompt input for an AI assistant: a text field that sends on Enter, stops a reply and recalls prompts. It is multi-line: Shift+Enter is a new line, and Enter sends nothing while an input method composes or the field is empty. The field grows with its text up to the max-height you set. While your app writes a reply, the send button is a stop button that keeps focus, and the field stays editable for the next message. Up and Down bring back earlier prompts, and a toggle button turns on your app's speech recognition. Files can be attached from the file picker, by pasting or by dropping them on the box, each shown with a preview and a remove button, and sent with the text.",
  anatomy: tsx`<PromptInput.Root>
  <PromptInput.Attachments>
    {(file, preview) => (
      <PromptInput.Attachment file={file}>
        <PromptInput.AttachmentRemove />
      </PromptInput.Attachment>
    )}
  </PromptInput.Attachments>
  <PromptInput.Textarea />
  <PromptInput.Attach />
  <PromptInput.Speech />
  <PromptInput.Submit />
</PromptInput.Root>`,
  api: [
    {
      part: "Root",
      description:
        "A <form> that holds the text, sends it and holds where the history is. Enter calls its requestSubmit(), so the browser validates the form's other controls, such as a model picker, first; it cancels the native submission once hydrated. It is a form landmark once you give it aria-label. Every part has data-ready, data-streaming or data-stopping, by the status. With an Attachments part, files dropped on it are attached, and it has data-dragging while files are dragged over it.",
      props: [
        {
          name: "onSubmit",
          type: "(message: { text: string; files: File[] }) => void | Promise<unknown>",
          description:
            "Called with the text as written, not trimmed, and the files attached ([] when there are none), when a prompt is sent; never with text that is empty or only whitespace and no files. The field and the files are emptied. If it throws, or the Promise you return rejects, the text comes back, unless the field has text again by then, and the files, unless files were attached since; report the error in onSubmit itself. Upload the files here.",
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
          name: "files",
          type: "File[]",
          description:
            "The files attached, when controlled. Each File is its own id, so two files with the same name are two attachments.",
        },
        {
          name: "defaultFiles",
          type: "File[]",
          default: "[]",
          description:
            "The files to start with, when uncontrolled, and the files a form reset puts back.",
        },
        {
          name: "onFilesChange",
          type: '(files: File[], details: { reason: "pick" | "paste" | "drop" | "remove-press" | "submit" | "submit-error" | "reset"; event: Event }) => void',
          description:
            "Called with the new files when they are picked, pasted, dropped or removed, when sending empties them (submit), when a failed submit brings them back (submit-error), and on a form reset.",
        },
        {
          name: "accept",
          type: "string",
          description:
            'The kinds of file taken, as a file input\'s accept: MIME types, "image/*" and extensions such as ".pdf", separated by commas, case ignored. Checked for files picked, pasted and dropped, since a browser\'s picker treats it as a hint.',
        },
        {
          name: "maxSize",
          type: "number",
          description: "The largest file taken, in bytes.",
        },
        {
          name: "maxFiles",
          type: "number",
          description:
            "The most files attached at once. Of a batch over it, the files that fit are attached, in order.",
        },
        {
          name: "onFileReject",
          type: '(file: File, details: { reason: "accept" | "max-size" | "max-files"; event: Event }) => void',
          description:
            "Called for each file turned down by accept, maxSize or maxFiles, checked in that order. Show the person why.",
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
    {
      part: "Attach",
      description:
        'A <button type="button"> that opens the browser\'s file picker, by clicking the hidden <input type="file" multiple> rendered after it, which takes the Root\'s accept, and is not multiple when maxFiles is 1. Name it, such as aria-label="Attach files". The file input has no name: the files reach you in onSubmit, not in the form\'s data.',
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
      part: "Attachments",
      description:
        'The attached files, a <ul>, followed by a visually hidden role="status" region that announces their changes in your words. It takes the files pasted into the Root, when the paste has no text, and those dropped on it: render it whenever files can be attached. Its child is a function that renders an Attachment for each file.',
      props: [
        {
          name: "children",
          type: "(file: File, preview: () => string | undefined) => JSX.Element",
          description:
            'Renders one file, as an Attachment given the file. preview() is an object URL for an image, for an <img alt="">, made once rendered (so not in the server HTML) and revoked when the file is removed or sent; undefined for any other file. Read once.',
        },
        {
          name: "announce",
          type: "(change: { added: File[]; removed: File[]; rejected: { file: File; reason: string }[] }) => string | undefined",
          description:
            "The words a screen reader hears, politely: one change for each pick, paste or drop, with the files attached and those turned down together, and one for each remove. Menhir writes no text; without it, nothing is announced.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the list as another component, which must render a <ul>. Read once.",
        },
      ],
    },
    {
      part: "Attachment",
      description:
        'One file, an <li>, with its name as data-name and its MIME type as data-type, such as [data-type^="image/"]. Its content is yours: the preview, the name and an AttachmentRemove.',
      props: [
        {
          name: "file",
          type: "File",
          description:
            "The file it shows: the one Attachments' function is called with.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the item as another component, which must render an <li>. Read once.",
        },
      ],
    },
    {
      part: "AttachmentRemove",
      description:
        "A <button type=\"button\"> that removes its file. Focus then goes to the next file's remove button, else the previous one's, else the field. Name it with the file's name, such as aria-label={`Remove ${file.name}`}.",
      props: [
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
        "In the field, sends the prompt, also with Ctrl or Meta, and inserts no new line. Nothing while the field is empty or only whitespace and no file is attached, while a reply is in progress, or while an input method composes. On Submit, Speech, Attach or a remove button, presses it.",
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
    {
      keys: "Space",
      action: "On Submit, Speech, Attach or a remove button, presses it.",
    },
  ],
  sections: [
    {
      id: "attachments",
      title: "Attachments",
      text: "Files come from Attach, from a paste into the field and from a drop on the box; accept, maxSize and maxFiles turn files down, and onFileReject says why. Prompt Input does not upload: onSubmit gets the File objects, which your app posts to its server, such as in a FormData, or uploads to storage first and sends the prompt with their URLs. Return the request's Promise from onSubmit, and if it rejects, the text and the files come back. Backspace in an empty field removes no file.",
    },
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
