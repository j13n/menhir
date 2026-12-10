import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { merge, omit, onSettled } from "solid-js";

import { warnUnlessButton } from "../../core/button.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { usePromptInputAttachmentContext } from "../attachment/PromptInputAttachmentContext.ts";
import { removeFile } from "../attachments/changeFiles.ts";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";

export interface PromptInputAttachmentRemoveProps extends Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "ref" | "type"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** Renders the button as another component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * A `<button type="button">` that removes its attachment's file, and moves
 * focus to the next attachment's AttachmentRemove, else the previous one's,
 * else the field. Name it with the file's name, such as "Remove
 * photo.png".
 */
export function PromptInputAttachmentRemove(
  props: PromptInputAttachmentRemoveProps,
) {
  const context = usePromptInputRootContext();
  const attachment = usePromptInputAttachmentContext();
  const { removes } = attachment;
  let element: HTMLElement | undefined;
  onSettled(() => {
    const file = attachment.file;
    removes.set(file, element!);
    return () => {
      if (removes.get(file) === element) removes.delete(file);
    };
  });
  const own = merge(statusProps(context), {
    type: "button",
    get "data-disabled"() {
      return props.disabled ? "" : undefined;
    },
    onClick: (event: MouseEvent) => {
      const file = attachment.file;
      const files = context.requestedFiles();
      const at = files.indexOf(file);
      const next = files[at + 1] ?? files[at - 1];
      (removes.get(next!) ?? context.field)?.focus();
      removeFile(context, file, event);
    },
    ref: (el: HTMLElement) => {
      element = el;
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(el, "PromptInput.AttachmentRemove");
    },
  });
  const elementProps = mergeElementProps(
    own,
    omit(props, "render") as JSX.HTMLAttributes<HTMLElement>,
  );
  return renderElement(props, elementProps, (p) => (
    <button {...(p as JSX.ButtonHTMLAttributes<HTMLButtonElement>)} />
  ));
}
