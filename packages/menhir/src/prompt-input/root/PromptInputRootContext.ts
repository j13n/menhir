import { isDev } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

import type { InputValueChangeReason } from "../../input/root/InputRoot.tsx";

/** The app's state of a reply: none in progress, being written, or stopping. */
export type PromptInputStatus = "ready" | "streaming" | "stopping";

/**
 * Why the text changed: Input's reasons, and `submit` (emptied as the
 * prompt was sent), `submit-error` (brought back after a rejected submit)
 * and `arrow-key` (an earlier prompt recalled, or the draft brought back).
 */
export type PromptInputValueChangeReason =
  InputValueChangeReason | "submit" | "submit-error" | "arrow-key";

/** The second argument of `onValueChange`. */
export interface PromptInputValueChangeDetails {
  readonly reason: PromptInputValueChangeReason;
  /** The `input`, `reset`, `submit` or `keydown` event that caused it. */
  readonly event: Event;
}

/** What the Root shares with its parts. */
export interface PromptInputRootContextValue {
  /** The text. */
  text(): string;
  /** The text a form reset puts back. */
  defaultValue(): string | undefined;
  /**
   * Asks to set the text, and leaves the history: for every change but a
   * recall.
   */
  setText(next: string, details: PromptInputValueChangeDetails): void;
  status(): PromptInputStatus;
  /**
   * Whether a prompt can be sent: the status is `ready` and the text is
   * neither empty nor only whitespace.
   */
  canSend(): boolean;
  /** Submits the form, validating it first. */
  submit(): void;
  /** Asks the app to stop the reply. */
  stop(): void;
  /**
   * Recalls an earlier prompt, or goes forward, for an Up or Down key in
   * `element`, and cancels the key; does nothing where the key moves the
   * caret.
   */
  recall(event: KeyboardEvent, element: HTMLTextAreaElement): void;
}

// `null` outside a Root, so that the part can name what is missing.
export const PromptInputRootContext =
  createContext<PromptInputRootContextValue | null>(null);

export function usePromptInputRootContext(): PromptInputRootContextValue {
  const context = useContext(PromptInputRootContext);
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      "[menhir] PromptInput parts must be placed within <PromptInput.Root>.",
    );
  }
  return context!;
}

/** The status as `data-ready`, `data-streaming` or `data-stopping`, for every part. */
export function statusProps(context: PromptInputRootContextValue) {
  const is = (status: PromptInputStatus) =>
    context.status() === status ? "" : undefined;
  return {
    get "data-ready"() {
      return is("ready");
    },
    get "data-streaming"() {
      return is("streaming");
    },
    get "data-stopping"() {
      return is("stopping");
    },
  };
}
