import { isDev } from "@solidjs/web";
import { createContext, useContext } from "solid-js";

/** What an Item shares with its Handle. */
export interface SortableItemContextValue {
  value(): string;
  /** Whether the item, or the whole list, is disabled. */
  disabled(): boolean;
}

// `null` outside an Item, as `SortableRootContext` is outside a Root.
export const SortableItemContext =
  createContext<SortableItemContextValue | null>(null);

export function useSortableItemContext(): SortableItemContextValue {
  const context = useContext(SortableItemContext);
  if (isDev && !context) {
    throw new Error(
      "[menhir] Sortable.Handle must be placed within <Sortable.Item>.",
    );
  }
  return context!;
}
