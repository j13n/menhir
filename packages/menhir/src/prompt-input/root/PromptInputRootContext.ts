import { isDev } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

import type { InputValueChangeReason } from "../../input/root/InputRoot.tsx";
import type { PromptInputRootProps } from "./PromptInputRoot.tsx";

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

/**
 * Why the files changed: picked with Attach (`pick`), pasted (`paste`),
 * dropped on the Root (`drop`), removed by an AttachmentRemove
 * (`remove-press`), emptied as the prompt was sent (`submit`), brought back
 * after a rejected submit (`submit-error`), or put back by a form reset
 * (`reset`).
 */
export type PromptInputFilesChangeReason =
  | "pick"
  | "paste"
  | "drop"
  | "remove-press"
  | "submit"
  | "submit-error"
  | "reset";

/** The second argument of `onFilesChange`. */
export interface PromptInputFilesChangeDetails {
  readonly reason: PromptInputFilesChangeReason;
  /** The `change`, `paste`, `drop`, `click`, `submit` or `reset` event that caused it. */
  readonly event: Event;
}

/** Which limit turned a file down: `accept`, `maxSize` or `maxFiles`. */
export type PromptInputFileRejectReason = "accept" | "max-size" | "max-files";

/** The second argument of `onFileReject`. */
export interface PromptInputFileRejectDetails {
  readonly reason: PromptInputFileRejectReason;
  /** The `change`, `paste` or `drop` event that brought the file. */
  readonly event: Event;
}

/** A file turned down, and why. */
export interface PromptInputFileRejection {
  readonly file: File;
  readonly reason: PromptInputFileRejectReason;
}

/**
 * One change of the files that a person made, which Attachments' `announce`
 * puts in words: the files of one pick, paste or drop, attached and turned
 * down together, or one file removed.
 */
export interface PromptInputFilesAnnouncement {
  readonly added: readonly File[];
  readonly removed: readonly File[];
  readonly rejected: readonly PromptInputFileRejection[];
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
  /** The files attached. */
  files(): readonly File[];
  /** Asks to set the files. */
  setFiles(next: readonly File[], details: PromptInputFilesChangeDetails): void;
  /** The files set last in this turn, untracked (`createControllableSignal`). */
  requestedFiles(): readonly File[];
  /** The Root's props, read where used, for the attachment parts' limits. */
  readonly root: PromptInputRootProps;
  /** The Root's `<form>`, once rendered. */
  form(): HTMLFormElement;
  /** The Textarea's element, once rendered: where focus goes after the last file is removed. */
  field?: HTMLTextAreaElement;
  /**
   * Announces a change of the files, once an Attachments part, which renders
   * the live region, is rendered.
   */
  announce?: (change: PromptInputFilesAnnouncement) => void;
  status(): PromptInputStatus;
  /**
   * Whether a prompt can be sent: the status is `ready`, and the text is
   * neither empty nor only whitespace or there are files.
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
