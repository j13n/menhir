import type { JSX } from "@solidjs/web";
import { createEffect, merge, omit, untrack } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import type { RenderProp } from "../../core/renderElement.tsx";
import { InputRoot } from "../../input/root/InputRoot.tsx";
import type { InputRootProps } from "../../input/root/InputRoot.tsx";
import {
  statusProps,
  usePromptInputRootContext,
} from "../root/PromptInputRootContext.ts";

export interface PromptInputTextareaProps extends Omit<
  JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "ref" | "value" | "defaultValue"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** Renders the field as another component, which must render a `<textarea>`. Read once. */
  render?: RenderProp;
}

/**
 * The prompt's text field: Input's Root as a `<textarea>`, which grows with
 * its text. Enter sends, Shift+Enter is a new line, and Up and Down recall
 * earlier prompts. Name it with `aria-label` or a `<label>`.
 */
export function PromptInputTextarea(props: PromptInputTextareaProps) {
  const context = usePromptInputRootContext();
  let element: HTMLTextAreaElement;
  // Sizes the field to its text where the browser lacks `field-sizing`,
  // from its border box.
  let fit: (() => void) | undefined;
  createEffect(
    () => context.text(),
    () => fit?.(),
  );
  const own = merge(statusProps(context), {
    rows: 1,
    style: { "field-sizing": "content" as const },
    onKeyDown: (event: KeyboardEvent) => {
      // While an input method composes, and the Enter that ends a
      // composition in WebKit, after `compositionend`, the keys are its.
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "Enter") {
        if (event.shiftKey) return;
        event.preventDefault();
        if (context.canSend()) context.submit();
      } else if (
        (event.key === "ArrowUp" || event.key === "ArrowDown") &&
        !(event.shiftKey || event.altKey || event.ctrlKey || event.metaKey)
      ) {
        context.recall(event, element);
      }
    },
    ref: (el: HTMLElement) => {
      context.field = element = el as HTMLTextAreaElement;
      if (!CSS.supports("field-sizing", "content")) {
        fit = () => {
          el.style.height = "auto";
          el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
        };
      }
    },
  });
  const inputProps = merge(
    mergeElementProps(
      own,
      omit(props, "render") as JSX.HTMLAttributes<HTMLElement>,
    ),
    {
      get value() {
        return context.text();
      },
      get defaultValue() {
        return context.defaultValue();
      },
      onValueChange: context.setText,
      render:
        untrack(() => props.render) ??
        ((p: JSX.HTMLAttributes<HTMLElement>) => (
          <textarea
            {...(p as JSX.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        )),
    },
  ) as InputRootProps;
  return <InputRoot {...inputProps} />;
}
