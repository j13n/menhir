import { createContext, useContext } from "solid-js";
import { isDev } from "@solidjs/web";

import type { ElementProps } from "../../core/renderElement.tsx";
import type { OpenChangeReason } from "../../floating/dismissal/reason.ts";
import type { DatePickerRootProps } from "./DatePickerRoot.tsx";

/** What the Root shares with its parts. */
export interface DatePickerRootContextValue {
  readonly props: DatePickerRootProps;
  /** The chosen date, `null` for none. */
  value(): string | null;
  /** Whether the popup is open. */
  open(): boolean;
  /** The value as the Input shows it, `""` while `null`. */
  text(): string;
  /** The chosen date in full, for the Trigger's name, `null` for none. */
  fullDate(): string | null;
  /** The Input's `id`: the Root's, else a generated one. */
  inputId(): string;
  /** The Popup's `id`, which the Input and the Trigger name. */
  readonly popupId: string;
  /** `data-open` or `data-closed`, `data-disabled`, `data-readonly` and `data-required`, for every part. */
  readonly attributes: ElementProps;
  /**
   * Opens the popup and focuses the Calendar's day, from `opener`. Returns
   * whether it asked to: not while disabled or read-only.
   */
  openPopup(
    reason: "trigger-press" | "arrow-key",
    event: Event,
    opener: HTMLElement | undefined,
  ): boolean;
  /** Closes the popup, and returns focus to where it was opened from when `returnFocus`. */
  closePopup(
    reason: OpenChangeReason,
    event: Event,
    returnFocus: boolean,
  ): void;
  /** Reads the Input's text, if edited, into the value. */
  commit(event: Event): void;
  /**
   * Marks the Input's text edited, and moves the Calendar to the date typed
   * so far while the popup is open.
   */
  edit(event: Event): void;
  /**
   * Puts the Input's text and the hidden input back to the value, and marks
   * the text unedited.
   */
  sync(): void;
  /** Whether `target` is inside the Input or the Popup. */
  inside(target: EventTarget | null): boolean;
  /**
   * Whether focus leaving an element left the Input and the Popup both, for
   * this window: focus lost to another one comes back where it was.
   */
  focusLeft(event: FocusEvent): boolean;
  /** The Input, once rendered. */
  input?: HTMLInputElement;
  /** The Trigger, once rendered. */
  trigger?: HTMLElement;
  /** The Popup, once rendered. */
  popup?: HTMLElement;
}

// `null` outside a Root, so that the part can name what is missing.
export const DatePickerRootContext =
  createContext<DatePickerRootContextValue | null>(null);

export function useDatePickerRootContext(): DatePickerRootContextValue {
  const context = useContext(DatePickerRootContext);
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      "[menhir] DatePicker parts must be placed within <DatePicker.Root>.",
    );
  }
  return context!;
}
