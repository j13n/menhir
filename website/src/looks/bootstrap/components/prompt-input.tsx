import type { JSX } from "@solidjs/web";
import { PromptInput as PromptInputPrimitive } from "menhir/prompt-input";
import { type ComponentProps, omit, Show } from "solid-js";

import { badgeClass } from "./badge";
import { Button } from "./button";
import styles from "./prompt-input.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/prompt-input
//
// Menhir's Prompt Input, styled as a Bootstrap input group, with its
// attachments. Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/prompt-input
//
// <PromptInput.Root
//   aria-label="Message the assistant"
//   status={status()}
//   onSubmit={({ text, files }) => send(text, files)}
//   onStop={stop}
// >
//   <PromptInput.Attachments announce={describe}>
//     {(file, preview) => (
//       <PromptInput.Attachment file={file}>
//         <PromptInput.AttachmentPreview preview={preview()} />
//         <PromptInput.AttachmentName>{file.name}</PromptInput.AttachmentName>
//         <PromptInput.AttachmentRemove aria-label={`Remove ${file.name}`} />
//       </PromptInput.Attachment>
//     )}
//   </PromptInput.Attachments>
//   <PromptInput.Group>
//     <PromptInput.Attach aria-label="Attach files" />
//     <PromptInput.Textarea aria-label="Message" placeholder="Ask anything" />
//     <PromptInput.Speech aria-label="Dictate" active={on()} onActiveChange={dictate} />
//     <PromptInput.Submit aria-label={status() === "ready" ? "Send" : "Stop"} />
//   </PromptInput.Group>
// </PromptInput.Root>
//
// - Group is Bootstrap's .input-group: the Textarea, a .form-control, joined
//   to the buttons before and after it, which take its height. The Textarea
//   grows with its text up to 12rem, then scrolls. Submit comes last.
// - Submit, Stop, Attach and Speech render through the look's Button:
//   Submit "primary", with an arrow up while ready and a square, Stop, while
//   a reply is written; Attach, with a paperclip, and Speech, with a
//   microphone, styled as .input-group-text, with the Textarea's border.
//   Children given to one replace its icon. Each is named by the app, with
//   `aria-label`.
// - Attachments, above the Group, holds a badge for each file, the look's
//   "secondary" Badge: AttachmentPreview shows the image's preview, or a
//   file icon, AttachmentName the name, cut short with an ellipsis, and
//   AttachmentRemove is the close icon. The Textarea's border is dashed
//   while files are dragged over the Root.
//
// A class passed to a part is added to its own. The Root's width, the
// Textarea's maximum height and an Attachment's maximum width are set in
// `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof PromptInputPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Root
      data-slot="prompt-input"
      {...rest}
      class={[styles.root, props.class]}
    />
  );
}

function Group(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="prompt-input-group"
      {...rest}
      class={[styles.group, props.class]}
    />
  );
}

function Textarea(props: ComponentProps<typeof PromptInputPrimitive.Textarea>) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Textarea
      data-slot="prompt-input-textarea"
      {...rest}
      class={[styles.textarea, props.class]}
    />
  );
}

/** The look's icons, 16 by 16, drawn in the text's colour. */
function Icon(props: { slot?: string; class?: string; children: JSX.Element }) {
  return (
    <svg
      data-slot={props.slot}
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={[styles.icon, props.class]}
    >
      {props.children}
    </svg>
  );
}

function Submit(props: ComponentProps<typeof PromptInputPrimitive.Submit>) {
  const rest = omit(props, "children");
  return (
    <PromptInputPrimitive.Submit
      data-slot="prompt-input-submit"
      render={(p) => (
        <Button
          {...p}
          variant="primary"
          class={[styles.button, styles.submit, p.class]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <>
          <Icon slot="prompt-input-send-icon" class={styles.sendIcon}>
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
          </Icon>
          <Icon slot="prompt-input-stop-icon" class={styles.stopIcon}>
            <rect
              x="3.5"
              y="3.5"
              width="9"
              height="9"
              rx="1"
              fill="currentColor"
            />
          </Icon>
        </>
      )}
    </PromptInputPrimitive.Submit>
  );
}

function Speech(props: ComponentProps<typeof PromptInputPrimitive.Speech>) {
  const rest = omit(props, "children");
  return (
    <PromptInputPrimitive.Speech
      data-slot="prompt-input-speech"
      render={(p) => (
        <Button
          {...p}
          variant="outline"
          class={[styles.button, styles.addon, p.class]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon>
          <rect x="5.5" y="1.5" width="5" height="8" rx="2.5" />
          <path d="M3 7.5a5 5 0 0 0 10 0M8 12.5v2" />
        </Icon>
      )}
    </PromptInputPrimitive.Speech>
  );
}

function Attach(props: ComponentProps<typeof PromptInputPrimitive.Attach>) {
  const rest = omit(props, "children");
  return (
    <PromptInputPrimitive.Attach
      data-slot="prompt-input-attach"
      render={(p) => (
        <Button
          {...p}
          variant="outline"
          class={[styles.button, styles.addon, p.class]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon>
          <path d="M13.5 7.5 8.2 12.8a3.5 3.5 0 0 1-5-5l5.6-5.6a2.3 2.3 0 0 1 3.3 3.3l-5.6 5.6a1.2 1.2 0 0 1-1.6-1.6L10 4.4" />
        </Icon>
      )}
    </PromptInputPrimitive.Attach>
  );
}

function Attachments(
  props: ComponentProps<typeof PromptInputPrimitive.Attachments>,
) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Attachments
      data-slot="prompt-input-attachments"
      {...rest}
      class={[styles.attachments, props.class]}
    />
  );
}

function Attachment(
  props: ComponentProps<typeof PromptInputPrimitive.Attachment>,
) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Attachment
      data-slot="prompt-input-attachment"
      {...rest}
      class={[
        badgeClass({ variant: "secondary" }),
        styles.attachment,
        props.class,
      ]}
    />
  );
}

function AttachmentPreview(
  props: JSX.HTMLAttributes<HTMLSpanElement> & {
    /** The image's preview, the second argument of Attachments' function; a file icon without one. */
    preview?: string;
  },
) {
  const rest = omit(props, "class", "preview");
  return (
    <span
      data-slot="prompt-input-attachment-preview"
      {...rest}
      class={[styles.preview, props.class]}
    >
      <Show
        when={props.preview}
        fallback={
          <Icon>
            <path d="M9.5 1.5h-5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-9z" />
            <path d="M9.5 1.5v3h3" />
          </Icon>
        }
      >
        {(src) => <img src={src()} alt="" />}
      </Show>
    </span>
  );
}

function AttachmentName(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span
      data-slot="prompt-input-attachment-name"
      {...rest}
      class={[styles.name, props.class]}
    />
  );
}

function AttachmentRemove(
  props: ComponentProps<typeof PromptInputPrimitive.AttachmentRemove>,
) {
  const rest = omit(props, "class", "children");
  return (
    <PromptInputPrimitive.AttachmentRemove
      data-slot="prompt-input-attachment-remove"
      {...rest}
      class={[styles.remove, props.class]}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon>
          <path d="M4 4l8 8M12 4l-8 8" />
        </Icon>
      )}
    </PromptInputPrimitive.AttachmentRemove>
  );
}

export const PromptInput = {
  Root,
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentName,
  AttachmentRemove,
  Group,
  Textarea,
  Submit,
  Speech,
  Attach,
};
