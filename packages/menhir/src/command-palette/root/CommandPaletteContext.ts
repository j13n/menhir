import { isDev } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  untrack,
  useContext,
} from "solid-js";

import { createControllableSignal } from "../../core/createControllableSignal.ts";
import { createSlot } from "../../core/slot.ts";
import type { DialogRootContextValue } from "../../dialog/root/DialogRootContext.ts";
import { createActiveDescendantList } from "../../floating/list-navigation/activeDescendant.ts";
import type {
  ActiveDescendantItem,
  ActiveDescendantList,
} from "../../floating/list-navigation/activeDescendant.ts";

/**
 * Why the text in the input changed:
 *
 * - `input-change`: the user typed or edited it.
 * - `close`: the palette closed, after its exit animation, and the text
 *   was emptied, so that the next opening starts from the whole list.
 */
export type InputValueChangeReason = "input-change" | "close";

/** The second argument of `onInputValueChange`. */
export interface InputValueChangeDetails {
  readonly reason: InputValueChangeReason;
  /** The input's `input` event, or the `<dialog>`'s `close` event. */
  readonly event: Event;
}

/** An item of a command palette, as its list navigation knows it. */
export interface CommandPaletteItemEntry extends ActiveDescendantItem {
  /** Whether the item is disabled: reached, but not activated. */
  readonly disabled?: boolean;
}

/** The props of `CommandPalette.Root` that the palette's own state reads. */
export interface CommandPaletteStateProps {
  /** The text in the input, when controlled. */
  inputValue?: string;
  /** The text in the input at first, when uncontrolled. Default `""`. */
  defaultInputValue?: string;
  /**
   * Called with the new text, and why, when the user types, and when the
   * palette has closed and the text is emptied. Filter the items by it.
   * When controlled, the text changes only if `inputValue` does.
   */
  onInputValueChange?: (text: string, details: InputValueChangeDetails) => void;
}

/** What `CommandPalette.Root` shares with its parts. */
export interface CommandPaletteContextValue {
  /**
   * Whether the list is live: an item is active, the Input names it and the
   * Status shows its text. Always inline; only while open in a Popup.
   */
  live(): boolean;
  /** The text the input shows. */
  inputValue(): string;
  /** Asks for a text, saying why. */
  setInputValue(text: string, details: InputValueChangeDetails): void;
  /** Registers a mounted Popup; returns what unregisters it. */
  registerPopup(present: () => true): () => void;
  /**
   * Closes the palette once an item is activated, reporting `item-press`
   * with the click, if it is in a Popup; inline, does nothing.
   */
  closeOnActivate(event: Event): void;
  /** The active item while the list is live, if any. */
  active(): CommandPaletteItemEntry | undefined;
  /** Whether `item` is the active one while the list is live. */
  isActive(item: CommandPaletteItemEntry): boolean;
  /** Down and Up in the Input: moves the active item. */
  onKeyDown(event: KeyboardEvent): void;
  /** The pointer moving on an item makes it active, without scrolling. */
  onPointerMove(item: CommandPaletteItemEntry, event: PointerEvent): void;
  readonly list: ActiveDescendantList<CommandPaletteItemEntry>;
  /** The List's `id`, which the Input names before the List is rendered. */
  readonly listId: string;
  /** The input, once rendered: where focus goes as the Popup opens. */
  input: HTMLInputElement | undefined;
}

/**
 * Creates a command palette's state inside a Dialog's Root, whose open
 * state it reads: the text, the list navigation, and whether a Popup is
 * there.
 */
export function createCommandPalette(
  props: CommandPaletteStateProps,
  dialog: DialogRootContextValue,
): CommandPaletteContextValue {
  // A Popup registers once mounted, as a Title does, so the server HTML
  // knows of none (README, "Decisions"). Only its presence counts; the
  // slot also drops it on disposal, so a Popup that unmounts leaves the
  // palette inline.
  const [hasPopup, registerPopup] = createSlot<true>();
  const live = () => !hasPopup() || dialog.open();
  const [text, setText] = createControllableSignal<
    string,
    InputValueChangeDetails
  >({
    get value() {
      return props.inputValue;
    },
    get defaultValue() {
      return props.defaultInputValue ?? "";
    },
    onChange: (text, details) => props.onInputValueChange?.(text, details),
  });
  // Disabled items stay reachable; Home and End belong to the text, so the
  // arrow keys wrap, as Combobox's do.
  const list = createActiveDescendantList<CommandPaletteItemEntry>({
    // Left out inline, a list always shown, which scrolls nothing as it
    // mounts.
    get open() {
      return hasPopup() ? dialog.open() : undefined;
    },
    wrap: true,
  });
  // A round of the list: from when it turns live, as the palette opens or
  // the Root mounts inline, and from each change of the items, as
  // filtering makes. Each round starts on its first item, so typing then
  // Enter runs the top result (README, "The active item").
  const round = createMemo(() => (live() ? { items: list.items() } : false));
  // The round in which the user last moved, by a key or the pointer: from
  // then on until the next round, the list's own active item is the one.
  const [movedIn, setMovedIn] = createSignal<object>();
  // Derived, not written to the list by an effect as the round starts, so
  // the Input names the first item in the flush that opens the palette or
  // filters the items, and no part runs twice for it (EFFECT_RELAY_TEAR,
  // as `src/select/README.md` found). Not `active() === item`: after the
  // user's first move, each item reads only its own signal, so a move
  // re-runs two items, not all of them.
  const isActive = (item: CommandPaletteItemEntry) => {
    const current = round();
    if (!current) return false;
    return movedIn() === current
      ? list.isActive(item)
      : current.items[0] === item;
  };
  const active = () => {
    const current = round();
    if (!current) return undefined;
    return movedIn() === current ? list.active() : current.items[0];
  };
  // The first item scrolled into view as a round starts, as a key would
  // scroll it: once the Popup is shown, or while the user types inline. An
  // inline palette must not scroll the page as it mounts.
  createEffect(
    () => round(),
    (current) => {
      const first = current && current.items[0];
      if (!first) return;
      queueMicrotask(() => {
        if (untrack(hasPopup) || document.activeElement === palette.input)
          first.element.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    },
  );
  const palette: CommandPaletteContextValue = {
    live,
    inputValue: text,
    // An unchanged text is not set, nor reported.
    setInputValue: setText,
    registerPopup,
    closeOnActivate: (event) => {
      if (hasPopup()) dialog.setOpen(false, { reason: "item-press", event });
    },
    active,
    isActive,
    onKeyDown: (event) => {
      const current = round();
      if (!current) return;
      // The list moves from its own active item: the round's first, until
      // the user has moved in this round.
      if (movedIn() !== current) list.move(active(), true);
      if (list.onKeyDown(event)) setMovedIn(current);
    },
    onPointerMove: (item, event) => {
      const current = round();
      // A finger that scrolls the list would make each item it crosses
      // active; a tap runs an item by its click.
      if (!current || event.pointerType === "touch") return;
      list.move(item, true);
      setMovedIn(current);
    },
    list,
    listId: createUniqueId(),
    input: undefined,
  };
  return palette;
}

// `null` outside a Root, so that the part can name what is missing.
export const CommandPaletteContext =
  createContext<CommandPaletteContextValue | null>(null);

export function useCommandPaletteContext(): CommandPaletteContextValue {
  const context = useContext(CommandPaletteContext);
  // Production builds drop the check, and its message, with `isDev`.
  if (isDev && !context) {
    throw new Error(
      "[menhir] CommandPalette parts must be placed within <CommandPalette.Root>.",
    );
  }
  return context!;
}
