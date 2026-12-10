import type { JSX } from "@solidjs/web";
import {
  createSignal,
  For,
  merge,
  omit,
  onSettled,
  Show,
  untrack,
} from "solid-js";

import { onFormReset } from "../../core/formReset.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { PromptInputAttachmentsContext } from "../attachment/PromptInputAttachmentContext.ts";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";
import type { PromptInputFilesAnnouncement } from "../root/PromptInputRootContext.ts";
import { addFiles } from "./changeFiles.ts";

export interface PromptInputAttachmentsProps extends Omit<
  JSX.HTMLAttributes<HTMLUListElement>,
  "ref" | "children"
> {
  ref?: JSX.Ref<HTMLElement>;
  /**
   * Renders one attached file, as an Attachment given the file: called
   * with the file, and its preview, an object URL once rendered when it is
   * an image, and `undefined` otherwise. Read once.
   */
  children: (file: File, preview: () => string | undefined) => JSX.Element;
  /**
   * The words a screen reader hears when a person attaches, removes or
   * turns down files: one change per pick, paste, drop or remove. Return
   * nothing to announce nothing.
   */
  announce?: (change: PromptInputFilesAnnouncement) => string | undefined;
  /** Renders the list as another component, which must render a `<ul>`. Read once. */
  render?: RenderProp;
}

/**
 * The attached files, a `<ul>` of Attachments, followed by a visually
 * hidden `role="status"` region that announces their changes. It takes the
 * files pasted into the Root and dropped on it, which has `data-dragging`
 * while files are dragged over it.
 */
export function PromptInputAttachments(props: PromptInputAttachmentsProps) {
  const context = usePromptInputRootContext();
  const renderAttachment = untrack(() => props.children);
  const removes = new Map<File, HTMLElement>();
  // A new object for each message, so that one equal to the last is a new
  // node, which a screen reader reads again.
  const [message, setMessage] = createSignal<{ text: string }>();
  const announce = (change: PromptInputFilesAnnouncement) => {
    const text = props.announce?.(change);
    if (text) setMessage({ text });
  };

  onSettled(() => {
    context.announce = announce;
    const form = context.form();
    // Drags into and out of the Root's children, counted, so that it stays
    // `data-dragging` while the drag is over any of them.
    let depth = 0;
    const setDragging = (dragging: boolean) => {
      if (!dragging) depth = 0;
      form.toggleAttribute("data-dragging", dragging);
    };
    // A drag of files: its `files` are readable on the drop only.
    const ofFiles = (event: DragEvent) =>
      !!event.dataTransfer?.types.includes("Files");
    const listeners: Record<string, (event: never) => void> = {
      paste: (event: ClipboardEvent) => {
        const data = event.clipboardData;
        // Text is pasted as text, as the browser does, even beside files:
        // an office app puts an image of the selection beside its text.
        if (!data?.files.length || data.types.includes("text/plain")) return;
        event.preventDefault();
        addFiles(context, data.files, { reason: "paste", event });
      },
      dragenter: (event: DragEvent) => {
        if (!ofFiles(event)) return;
        event.preventDefault();
        depth++;
        setDragging(true);
      },
      dragover: (event: DragEvent) => {
        if (!ofFiles(event)) return;
        // Cancelled, for the drop to be allowed.
        event.preventDefault();
        event.dataTransfer!.dropEffect = "copy";
      },
      dragleave: (event: DragEvent) => {
        if (ofFiles(event) && !--depth) setDragging(false);
      },
      drop: (event: DragEvent) => {
        if (!ofFiles(event)) return;
        event.preventDefault();
        setDragging(false);
        addFiles(context, event.dataTransfer!.files, {
          reason: "drop",
          event,
        });
      },
    };
    for (const type in listeners)
      form.addEventListener(type, listeners[type] as EventListener);
    return () => {
      if (context.announce === announce) context.announce = undefined;
      form.removeAttribute("data-dragging");
      for (const type in listeners)
        form.removeEventListener(type, listeners[type] as EventListener);
    };
  });

  // A form reset puts back the default files, as it does the text.
  onFormReset(
    () => context.form(),
    (event) => {
      const next = context.root.defaultFiles ?? [];
      const current = context.requestedFiles();
      if (
        next.length !== current.length ||
        next.some((file, i) => file !== current[i])
      )
        context.setFiles(next, { reason: "reset", event });
    },
  );

  const own = merge(statusProps(context), {
    get children() {
      return (
        <PromptInputAttachmentsContext value={removes}>
          <For each={context.files()}>
            {(file) => {
              // An image's preview, made once rendered, so neither the server
              // HTML nor hydration has one, and revoked when its attachment
              // goes: removed, sent, or the list unmounted.
              const [preview, setPreview] = createSignal<string>();
              if (file.type.startsWith("image/")) {
                onSettled(() => {
                  const url = URL.createObjectURL(file);
                  setPreview(url);
                  return () => URL.revokeObjectURL(url);
                });
              }
              return renderAttachment(file, preview);
            }}
          </For>
        </PromptInputAttachmentsContext>
      );
    },
  });
  const elementProps = mergeElementProps(
    own,
    omit(
      props,
      "render",
      "children",
      "announce",
    ) as JSX.HTMLAttributes<HTMLElement>,
  );
  return (
    <>
      {renderElement(props, elementProps, (p) => (
        <ul {...(p as JSX.HTMLAttributes<HTMLUListElement>)} />
      ))}
      <div role="status" style={visuallyHidden}>
        <Show when={message()} keyed>
          {(current) => <span>{current.text}</span>}
        </Show>
      </div>
    </>
  );
}

// Hidden from sight but not from a screen reader, which reads the region.
const visuallyHidden =
  "position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";
