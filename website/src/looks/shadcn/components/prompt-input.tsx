import type { JSX } from "@solidjs/web";
import { PromptInput as PromptInputPrimitive } from "menhir/prompt-input";
import { type ComponentProps, omit, Show } from "solid-js";

import { Button } from "./button";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/prompt-input
//
// Menhir's Prompt Input, styled, with its attachments. Its parts, props and
// keyboard behaviour: https://menhir-ui.com/docs/components/prompt-input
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
//   <PromptInput.Textarea aria-label="Message" placeholder="Ask anything" />
//   <PromptInput.Footer>
//     <PromptInput.Attach aria-label="Attach files" />
//     <PromptInput.Speech aria-label="Dictate" active={on()} onActiveChange={dictate} />
//     <PromptInput.Submit aria-label={status() === "ready" ? "Send" : "Stop"} />
//   </PromptInput.Footer>
// </PromptInput.Root>
//
// - The Root is the box, and shows focus while the Textarea has it; its
//   border is dashed while files are dragged over it.
// - The Textarea grows with its text up to `max-h-48`, then scrolls.
// - Footer is the row of buttons below the Textarea. Submit ends it, by its
//   `ms-auto`; the buttons before it line up at its start.
// - Submit, Stop, Attach and Speech render through the look's Button, round
//   icon buttons: Submit shows an arrow up while ready and a square, Stop,
//   while a reply is written. Attach shows a plus, Speech a microphone, and
//   AttachmentRemove a cross. Children given to one replace its icon. Each is
//   named by the app, with `aria-label`.
// - Attachment is a chip: AttachmentPreview shows the image's preview, or a
//   file icon, and AttachmentName the name, cut short with an ellipsis.
//
// A class passed to a part is added to its own. The Root's width, the
// Textarea's height and padding, the Footer's and the Attachments' padding,
// the chip's maximum width and padding, and Submit's margin, are set in
// `[:where(&)]`, which a passed class such as `max-h-72` overrides, as are
// the buttons' sizes, the Button's "icon-sm" and, for AttachmentRemove,
// "icon-xs", and AttachmentPreview's width.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

/** The Root's focus ring, while the Textarea has focus. */
const focusWithField =
  "has-[[data-slot=prompt-input-textarea]:focus-visible]:border-ring has-[[data-slot=prompt-input-textarea]:focus-visible]:ring-[3px] has-[[data-slot=prompt-input-textarea]:focus-visible]:ring-ring/50";

function Root(props: ComponentProps<typeof PromptInputPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Root
      data-slot="prompt-input"
      {...rest}
      class={[
        "flex min-w-0 flex-col rounded-md border border-input shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30 motion-reduce:transition-none [:where(&)]:w-full",
        focusWithField,
        "data-dragging:border-dashed data-dragging:border-ring",
        props.class,
      ]}
    />
  );
}

function Textarea(props: ComponentProps<typeof PromptInputPrimitive.Textarea>) {
  const rest = omit(props, "class");
  return (
    <PromptInputPrimitive.Textarea
      data-slot="prompt-input-textarea"
      {...rest}
      class={[
        // box-border is what the height fallback, for a browser without
        // field-sizing, measures.
        "box-border block w-full min-w-0 resize-none overflow-y-auto rounded-none border-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm [:where(&)]:max-h-48 [:where(&)]:min-h-16 [:where(&)]:p-3",
        props.class,
      ]}
    />
  );
}

function Footer(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="prompt-input-footer"
      {...rest}
      class={[
        "flex w-full items-center gap-2 [:where(&)]:px-3 [:where(&)]:pb-3",
        props.class,
      ]}
    />
  );
}

/** The look's icons, 24 by 24, drawn in the text's colour. */
function Icon(props: { slot?: string; class?: string; children: JSX.Element }) {
  return (
    <svg
      data-slot={props.slot}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class}
    >
      {props.children}
    </svg>
  );
}

/** A round icon button of the look, as the Footer holds them. */
const iconButton =
  "rounded-full data-disabled:pointer-events-none data-disabled:opacity-50";

function Submit(props: ComponentProps<typeof PromptInputPrimitive.Submit>) {
  const rest = omit(props, "children");
  return (
    <PromptInputPrimitive.Submit
      data-slot="prompt-input-submit"
      render={(p) => (
        <Button
          {...p}
          variant="primary"
          size="icon-sm"
          class={["group", iconButton, "[:where(&)]:ms-auto", p.class]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <>
          <Icon
            slot="prompt-input-send-icon"
            class="group-data-stopping:hidden group-data-streaming:hidden"
          >
            <path d="m5 12 7-7 7 7M12 19V5" />
          </Icon>
          <Icon slot="prompt-input-stop-icon" class="group-data-ready:hidden">
            <rect
              x="6"
              y="6"
              width="12"
              height="12"
              rx="2"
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
          size="icon-sm"
          class={[
            iconButton,
            "data-pressed:bg-accent data-pressed:text-accent-foreground",
            p.class,
          ]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon>
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4" />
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
          size="icon-sm"
          class={[iconButton, p.class]}
        />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon>
          <path d="M5 12h14M12 5v14" />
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
      class={[
        "flex w-full flex-wrap gap-2 empty:hidden [:where(&)]:px-3 [:where(&)]:pt-3",
        props.class,
      ]}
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
        "relative flex w-fit min-w-0 shrink-0 items-center gap-2.5 rounded-xl border bg-card text-xs text-card-foreground [:where(&)]:max-w-60 [:where(&)]:p-1.5",
        props.class,
      ]}
    />
  );
}

function AttachmentPreview(
  props: JSX.HTMLAttributes<HTMLDivElement> & {
    /** The image's preview, the second argument of Attachments' function; a file icon without one. */
    preview?: string;
  },
) {
  const rest = omit(props, "class", "preview");
  return (
    <div
      data-slot="prompt-input-attachment-preview"
      {...rest}
      class={[
        "flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-foreground [:where(&)]:w-8",
        props.class,
      ]}
    >
      <Show
        when={props.preview}
        fallback={
          <Icon class="size-4">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
          </Icon>
        }
      >
        {(src) => (
          <img src={src()} alt="" class="aspect-square w-full object-cover" />
        )}
      </Show>
    </div>
  );
}

function AttachmentName(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span
      data-slot="prompt-input-attachment-name"
      {...rest}
      class={[
        "block min-w-0 flex-1 truncate leading-tight font-medium",
        props.class,
      ]}
    />
  );
}

function AttachmentRemove(
  props: ComponentProps<typeof PromptInputPrimitive.AttachmentRemove>,
) {
  const rest = omit(props, "children");
  return (
    <PromptInputPrimitive.AttachmentRemove
      data-slot="prompt-input-attachment-remove"
      render={(p) => (
        <Button {...p} variant="ghost" size="icon-xs" class={p.class} />
      )}
      {...rest}
    >
      {"children" in props ? (
        props.children
      ) : (
        <Icon class="size-3">
          <path d="M18 6 6 18M6 6l12 12" />
        </Icon>
      )}
    </PromptInputPrimitive.AttachmentRemove>
  );
}

export const PromptInput = {
  Root,
  Textarea,
  Footer,
  Submit,
  Speech,
  Attach,
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentName,
  AttachmentRemove,
};
