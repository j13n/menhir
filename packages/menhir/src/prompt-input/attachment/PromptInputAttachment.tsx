import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";
import {
  PromptInputAttachmentContext,
  usePromptInputAttachmentsContext,
} from "./PromptInputAttachmentContext.ts";

export interface PromptInputAttachmentProps extends Omit<
  JSX.LiHTMLAttributes<HTMLLIElement>,
  "ref"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** The file it shows: the one Attachments' function is called with. */
  file: File;
  /** Renders the item as another component, which must render an `<li>`. Read once. */
  render?: RenderProp;
}

/**
 * One attached file, an `<li>` of Attachments, given the file its function
 * is called with: `<PromptInput.Attachment file={file}>`. It has the file's
 * name as `data-name` and its MIME type as `data-type`. Its content is the
 * app's: the file's name, its preview, and its AttachmentRemove.
 */
export function PromptInputAttachment(props: PromptInputAttachmentProps) {
  const context = usePromptInputRootContext();
  const removes = usePromptInputAttachmentsContext();
  const own = merge(statusProps(context), {
    get "data-name"() {
      return props.file.name;
    },
    get "data-type"() {
      return props.file.type || undefined;
    },
  });
  const elementProps = mergeElementProps(
    own,
    omit(props, "render", "file") as JSX.HTMLAttributes<HTMLElement>,
  );
  return (
    <PromptInputAttachmentContext
      value={{
        get file() {
          return props.file;
        },
        removes,
      }}
    >
      {renderElement(props, elementProps, (p) => (
        <li {...(p as JSX.LiHTMLAttributes<HTMLLIElement>)} />
      ))}
    </PromptInputAttachmentContext>
  );
}
