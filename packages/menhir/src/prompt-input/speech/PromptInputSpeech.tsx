import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { toggleButtonProps } from "../../core/toggleButton.ts";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";

export interface PromptInputSpeechProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Whether the app's speech is on: dictation, or a spoken turn. */
  active?: boolean;
  /** Called with the opposite of `active` when the button is pressed. */
  onActiveChange?: (active: boolean) => void;
  /** Whether the button ignores the user. It cannot be focused either. */
  disabled?: boolean;
  /** Renders the button as another component, which must render a `<button>`. Read once. */
  render?: RenderProp;
}

/**
 * A toggle button, `<button type="button" aria-pressed>`, for speech the
 * app recognises. `aria-disabled` while a reply is in progress, so it keeps
 * focus. Name it with `aria-label`, which does not change with `active`.
 */
export function PromptInputSpeech(props: PromptInputSpeechProps) {
  const context = usePromptInputRootContext();
  const replying = () => context.status() !== "ready";
  const own = merge(
    statusProps(context),
    toggleButtonProps(
      {
        get value() {
          return !!props.active;
        },
        get disabled() {
          return props.disabled;
        },
        setValue: (active) => {
          if (!replying()) props.onActiveChange?.(active);
        },
      },
      "PromptInput.Speech",
    ),
    {
      get "aria-disabled"() {
        return replying() ? "true" : undefined;
      },
      get "data-disabled"() {
        return replying() || props.disabled ? "" : undefined;
      },
    },
  );
  const elementProps = mergeElementProps(
    own,
    omit(props, "render", "active", "onActiveChange", "disabled"),
  );
  return renderElement(props, elementProps, (p) => <button {...p} />);
}
