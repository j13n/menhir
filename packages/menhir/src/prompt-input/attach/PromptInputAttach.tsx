import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { warnUnlessButton } from "../../core/button.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { addFiles } from "../attachments/changeFiles.ts";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";

export interface PromptInputAttachProps extends Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "ref" | "type"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** Renders the button as another component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * A `<button type="button">` that opens the browser's file picker, by
 * clicking the hidden `<input type="file">` rendered after it, and attaches
 * the files picked that the Root's limits take. Name it, such as "Attach
 * files".
 */
export function PromptInputAttach(props: PromptInputAttachProps) {
  const context = usePromptInputRootContext();
  let input: HTMLInputElement | undefined;
  const own = merge(statusProps(context), {
    type: "button",
    get "data-disabled"() {
      return props.disabled ? "" : undefined;
    },
    onClick: () => input!.click(),
    ref: (element: HTMLElement) => {
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(element, "PromptInput.Attach");
    },
  });
  const elementProps = mergeElementProps(
    own,
    omit(props, "render") as JSX.HTMLAttributes<HTMLElement>,
  );
  return (
    <>
      {renderElement(props, elementProps, (p) => (
        <button {...(p as JSX.ButtonHTMLAttributes<HTMLButtonElement>)} />
      ))}
      {/* The picker only: no name, so it is not in the form's data. */}
      <input
        type="file"
        hidden
        aria-hidden="true"
        tabindex={-1}
        multiple={context.root.maxFiles !== 1}
        accept={context.root.accept}
        onChange={(event) => {
          addFiles(context, input!.files!, { reason: "pick", event });
          // So that the same file can be picked again.
          input!.value = "";
        }}
        ref={input}
      />
    </>
  );
}
