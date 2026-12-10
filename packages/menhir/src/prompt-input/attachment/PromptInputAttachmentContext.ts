import { isDev } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

/**
 * What Attachments shares with its Attachments: each one's
 * AttachmentRemove, by its file, once rendered, where focus goes after a
 * remove.
 */
export type PromptInputAttachmentsContextValue = Map<File, HTMLElement>;

/** What an Attachment shares with its AttachmentRemove. */
export interface PromptInputAttachmentContextValue {
  readonly file: File;
  readonly removes: PromptInputAttachmentsContextValue;
}

// `null` outside the part, so that the part inside can name what is missing.
export const PromptInputAttachmentsContext =
  createContext<PromptInputAttachmentsContextValue | null>(null);
export const PromptInputAttachmentContext =
  createContext<PromptInputAttachmentContextValue | null>(null);

/** Throws a descriptive error outside the part, in development builds. */
function required<T>(context: T | null, part: string, parent: string): T {
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      `[menhir] PromptInput.${part} must be placed within <PromptInput.${parent}>.`,
    );
  }
  return context!;
}

export const usePromptInputAttachmentsContext = () =>
  required(
    useContext(PromptInputAttachmentsContext),
    "Attachment",
    "Attachments",
  );

export const usePromptInputAttachmentContext = () =>
  required(
    useContext(PromptInputAttachmentContext),
    "AttachmentRemove",
    "Attachment",
  );
