import { isDev } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

/** What the Root shares with its Items and their Handles. */
export interface SortableRootContextValue {
  /** The id of the hidden text that says how to use a Handle, if any. */
  instructionsId(): string | undefined;
  /** Whether the whole list is disabled. */
  disabled(): boolean | undefined;
  /** The variable that holds an item's distance from its place. */
  variable(): string;
  /** Whether any item is picked up. */
  sorting(): boolean;
  /** Whether this item is picked up. */
  pickedUp(value: string): boolean;
  /** Whether this item is picked up and follows the pointer. */
  dragging(value: string): boolean;
  /**
   * How far this item is shown from its place, in pixels to the right or
   * down, or `undefined` while no item is picked up.
   */
  distance(value: string): number | undefined;
  /** Adds an item's element once mounted; returns what removes it. */
  register(value: string, element: HTMLElement): () => void;
  /**
   * Picks up an item: to be moved by keys or placed by a press, or, given
   * the pointer's press, dragged.
   */
  pickUp(value: string, handle: HTMLElement, press?: PointerEvent): void;
  /** A move, the release or the loss of the pointer that may drag. */
  drag(event: PointerEvent): void;
  drop(event: PointerEvent): void;
  lose(event: PointerEvent): void;
  /** Puts this item back, if it is the one picked up. */
  putBack(value: string): void;
}

// `null` outside a Root, so that the part can name what is missing. Solid's
// own error for a context with no provider and no default does not.
export const SortableRootContext =
  createContext<SortableRootContextValue | null>(null);

export function useSortableRootContext(): SortableRootContextValue {
  const context = useContext(SortableRootContext);
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      "[menhir] Sortable parts must be placed within <Sortable.Root>.",
    );
  }
  return context!;
}
