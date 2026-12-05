import type { JSX } from "@solidjs/web";
import { createUniqueId, omit, onSettled } from "solid-js";

import {
  callHandler,
  mergeElementProps,
} from "../../core/mergeElementProps.ts";
import type { Handler } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCommandPaletteContext } from "../root/CommandPaletteContext.ts";
import type { CommandPaletteItemEntry } from "../root/CommandPaletteContext.ts";

export interface CommandPaletteItemProps extends JSX.HTMLAttributes<HTMLElement> {
  /**
   * Whether the item is disabled: still reached by the keys and the
   * pointer, but not activated.
   */
  disabled?: boolean;
  /**
   * Called when the item is activated, by a click or by Enter in the
   * Input while it is active, unless it is disabled. Run its command here.
   */
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  render?: RenderProp;
}

/**
 * A command: a `<div role="option">`, with `aria-selected="true"` while it
 * is the active item. A click, or Enter in the Input while it is active,
 * calls its `onClick` and closes the palette in a Popup; a disabled item
 * does neither. Render the items that match the text, and place them
 * inside `CommandPalette.List`.
 */
export function CommandPaletteItem(props: CommandPaletteItemProps) {
  const palette = useCommandPaletteContext();
  let element!: HTMLElement;
  const generated = createUniqueId();
  // The consumer's `id`, else the generated one, which the Input names
  // while the item is active, so `false` does not remove it. Kept out of
  // the merge ("`undefined` is a value", PLAN.md section 8).
  const id = () => props.id || generated;
  const item: CommandPaletteItemEntry = {
    get element() {
      return element;
    },
    get id() {
      return id();
    },
    get disabled() {
      return props.disabled;
    },
  };
  onSettled(() => palette.list.register(item));
  const active = () => palette.isActive(item);
  const ownProps = {
    role: "option",
    get id() {
      return id();
    },
    // Only on the active item: there is no value to select (README,
    // "Decisions"), as an Autocomplete's suggestions.
    get "aria-selected"() {
      return active() ? "true" : undefined;
    },
    get "data-active"() {
      return active() ? "" : undefined;
    },
    get "aria-disabled"() {
      return props.disabled ? "true" : undefined;
    },
    get "data-disabled"() {
      return props.disabled ? "" : undefined;
    },
    onPointerMove: (event: PointerEvent) => palette.onPointerMove(item, event),
    onClick: (event: MouseEvent) => {
      // Nor does a disabled link follow itself, by a click or Enter.
      if (props.disabled) {
        event.preventDefault();
        return;
      }
      callHandler(props.onClick as Handler | undefined, event);
      palette.closeOnActivate(event);
    },
    ref: (el: HTMLElement) => {
      element = el;
    },
  } satisfies ElementProps;
  // The consumer's `onClick` is called by the item, not by the merge, so a
  // disabled item does not call it.
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "disabled", "id", "onClick"),
  );
  return renderElement(props, elementProps, (p) => <div {...p} />);
}
