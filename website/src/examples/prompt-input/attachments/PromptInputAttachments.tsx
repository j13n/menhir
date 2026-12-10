import { PromptInput } from "menhir/prompt-input";
import type {
  PromptInputFileRejectReason,
  PromptInputFilesAnnouncement,
} from "menhir/prompt-input";
import { createSignal } from "solid-js";

import "../css/prompt-input.css";

const turnedDown: Record<PromptInputFileRejectReason, string> = {
  accept: "is not an image or a PDF",
  "max-size": "is larger than 5 MB",
  "max-files": "is one file too many",
};

// What a screen reader hears: one message for each pick, paste, drop or
// remove, however many files it holds.
function describeChange({
  added,
  removed,
  rejected,
}: PromptInputFilesAnnouncement) {
  return [
    ...added.map((file) => `${file.name} attached.`),
    ...removed.map((file) => `${file.name} removed.`),
    ...rejected.map(
      ({ file, reason }) => `${file.name} ${turnedDown[reason]}.`,
    ),
  ].join(" ");
}

export default function PromptInputAttachments() {
  // The files turned down since the last prompt was sent, said below it.
  const [errors, setErrors] = createSignal<string[]>([]);
  const [sent, setSent] = createSignal("");
  return (
    <div class="chat">
      <PromptInput.Root
        class="prompt"
        aria-label="Message the assistant"
        accept="image/*,.pdf"
        maxFiles={4}
        maxSize={5_000_000}
        onFileReject={(file, { reason }) =>
          setErrors((list) => [...list, `${file.name} ${turnedDown[reason]}.`])
        }
        onSubmit={({ text, files }) => {
          setErrors([]);
          // Your app uploads the files, such as in a multipart request to
          // its own server, which sends them on with the prompt, and
          // returns its Promise: if it rejects, the text and the files
          // come back.
          //   const body = new FormData();
          //   body.append("text", text);
          //   for (const file of files) body.append("files", file);
          //   return fetch("/api/prompts", { method: "POST", body });
          setSent(`${text} (${files.map((file) => file.name).join(", ")})`);
        }}
      >
        {/* Files dropped anywhere on the Root, or pasted, land here. */}
        <PromptInput.Attachments
          class="prompt-attachments"
          announce={describeChange}
        >
          {(file, preview) => (
            <PromptInput.Attachment file={file} class="prompt-attachment">
              {preview() && <img src={preview()} alt="" />}
              <span>{file.name}</span>
              <PromptInput.AttachmentRemove
                class="prompt-remove"
                aria-label={`Remove ${file.name}`}
              >
                ×
              </PromptInput.AttachmentRemove>
            </PromptInput.Attachment>
          )}
        </PromptInput.Attachments>
        <PromptInput.Textarea
          class="prompt-field"
          aria-label="Message"
          placeholder="Ask anything, or drop a file"
        />
        <div class="prompt-actions">
          <PromptInput.Attach class="prompt-attach" aria-label="Attach files">
            +
          </PromptInput.Attach>
          <PromptInput.Submit class="prompt-submit" aria-label="Send" />
        </div>
      </PromptInput.Root>
      <p class="prompt-error">{errors().join(" ")}</p>
      <output>{sent()}</output>
    </div>
  );
}
