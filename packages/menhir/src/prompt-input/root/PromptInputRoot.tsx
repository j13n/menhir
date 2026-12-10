import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { createControllableSignal } from "../../core/createControllableSignal.ts";
import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import {
  PromptInputRootContext,
  statusProps,
} from "./PromptInputRootContext.ts";
import type {
  PromptInputRootContextValue,
  PromptInputStatus,
  PromptInputValueChangeDetails,
} from "./PromptInputRootContext.ts";

/** What `onSubmit` receives: the prompt as written. */
export interface PromptInputMessage {
  readonly text: string;
}

export interface PromptInputRootProps extends Omit<
  JSX.FormHTMLAttributes<HTMLFormElement>,
  "ref" | "onSubmit"
> {
  ref?: JSX.Ref<HTMLElement>;
  /** The text, when controlled. */
  value?: string;
  /** The text to start with when uncontrolled, and the text a form reset puts back. */
  defaultValue?: string;
  /** Called with the new text, and why. */
  onValueChange?: (
    value: string,
    details: PromptInputValueChangeDetails,
  ) => void;
  /**
   * Called with the prompt when it is sent, by Enter or Submit, once the
   * form is valid. The field is emptied; if it throws or returns a Promise
   * that rejects, the text comes back, unless the field has text again by
   * then.
   * Any other return value is ignored.
   */
  onSubmit?: (message: PromptInputMessage) => unknown;
  /** The app's state of a reply, `"ready"` by default. */
  status?: PromptInputStatus;
  /** Called when Stop is pressed while a reply is written. */
  onStop?: () => void;
  /** The app's earlier prompts, newest last, which Up and Down recall. */
  history?: readonly string[];
  /** Renders the form as another component, which must render a `<form>`. Read once. */
  render?: RenderProp;
}

/**
 * The prompt field's `<form>`: holds the text, sends it, and holds where
 * the history is.
 */
export function PromptInputRoot(props: PromptInputRootProps) {
  let form: HTMLFormElement | undefined;
  // The index in `history` of the prompt recalled, while the field holds it
  // as recalled.
  let recalled: number | undefined;
  const [text, setValue, requested] = createControllableSignal<
    string,
    PromptInputValueChangeDetails
  >({
    get value() {
      return props.value;
    },
    get defaultValue() {
      return props.defaultValue ?? "";
    },
    onChange: (value, details) => props.onValueChange?.(value, details),
  });
  const status = () => props.status ?? "ready";
  const canSend = () => status() === "ready" && !!text().trim();
  const setText = (next: string, details: PromptInputValueChangeDetails) => {
    recalled = undefined;
    setValue(next, details);
  };
  const context: PromptInputRootContextValue = {
    text,
    defaultValue: () => props.defaultValue,
    setText,
    status,
    canSend,
    submit: () => form!.requestSubmit(),
    stop: () => props.onStop?.(),
    recall(event, element) {
      const history = props.history ?? [];
      const current = requested();
      // Not yet edited: the field holds it as recalled.
      const at =
        recalled !== undefined && current === history[recalled]
          ? recalled
          : undefined;
      const { selectionStart: start, selectionEnd: end } = element;
      let next: number;
      if (event.key === "ArrowUp") {
        if (current && (at === undefined || end)) return;
        next = (at ?? history.length) - 1;
        if (next < 0) return;
      } else {
        if (at === undefined || start !== current.length || end !== start)
          return;
        next = at + 1;
      }
      event.preventDefault();
      // Past the newest is the draft, an empty field: recalling starts
      // only from one.
      setValue(history[next] ?? "", { reason: "arrow-key", event });
      recalled = next < history.length ? next : undefined;
    },
  };
  const own = merge(statusProps(context), {
    onSubmit: (event: SubmitEvent) => {
      // A prompt is sent by the app, not by a page load.
      event.preventDefault();
      if (!canSend()) return;
      const sent = text();
      setText("", { reason: "submit", event });
      // Unless the person has written since.
      const restore = () => {
        if (!requested()) setValue(sent, { reason: "submit-error", event });
      };
      // A throw brings the text back as a rejection does.
      try {
        Promise.resolve(props.onSubmit?.({ text: sent })).catch(restore);
      } catch {
        restore();
      }
    },
    ref: (element: HTMLElement) => {
      form = element as HTMLFormElement;
    },
  });
  const elementProps = mergeElementProps(
    own,
    omit(
      props,
      "render",
      "value",
      "defaultValue",
      "onValueChange",
      "onSubmit",
      "status",
      "onStop",
      "history",
    ) as JSX.HTMLAttributes<HTMLElement>,
  );
  return (
    <PromptInputRootContext value={context}>
      {renderElement(props, elementProps, (p) => (
        <form {...(p as JSX.FormHTMLAttributes<HTMLFormElement>)} />
      ))}
    </PromptInputRootContext>
  );
}
