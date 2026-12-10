import { isDev } from "@solidjs/web";
import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { warnUnlessButton } from "../../core/button.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";

export interface PromptInputSubmitProps extends Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "ref" | "type"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** Renders the button as another component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * Sends the prompt, and while a reply is written, stops it: one native
 * `<button>`, so focus stays on it as the status changes. Never `disabled`,
 * which would drop that focus: `aria-disabled` while it does nothing. Name
 * it by the status, such as "Send" and "Stop".
 */
export function PromptInputSubmit(props: PromptInputSubmitProps) {
  const context = usePromptInputRootContext();
  const ready = () => context.status() === "ready";
  // Nothing to send, or a stop already asked for.
  const inert = () =>
    ready() ? !context.canSend() : context.status() === "stopping";
  const own = merge(statusProps(context), {
    get type() {
      return ready() ? "submit" : "button";
    },
    get "aria-disabled"() {
      return inert() ? "true" : undefined;
    },
    get "data-disabled"() {
      return inert() || props.disabled ? "" : undefined;
    },
    onClick: (event: MouseEvent) => {
      if (inert()) event.preventDefault();
      else if (!ready()) context.stop();
    },
    ref: (element: HTMLElement) => {
      // Production builds drop the check with `isDev`.
      if (isDev) warnUnlessButton(element, "PromptInput.Submit");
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
