import type { JSX } from "@solidjs/web";
import { createEffect, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useSortableRootContext } from "../root/SortableRootContext.ts";
import { SortableItemContext } from "./SortableItemContext.ts";

export interface SortableItemProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Identifies the item in the list's value. */
  value: string;
  /**
   * Whether the item cannot be picked up. The others still move past it,
   * so its place can change.
   */
  disabled?: boolean;
  /** Renders the item as another element or component. Read once. */
  render?: RenderProp;
}

/**
 * One item of the list: an `<li>`. Render one for each value of the Root,
 * in its order, with a `Sortable.Handle` inside.
 */
export function SortableItem(props: SortableItemProps) {
  const root = useSortableRootContext();
  let element: HTMLElement | undefined;
  const disabled = () => !!(root.disabled() || props.disabled);
  const ownProps: ElementProps = {
    get "data-picked-up"() {
      return root.pickedUp(props.value) ? "" : undefined;
    },
    get "data-dragging"() {
      return root.dragging(props.value) ? "" : undefined;
    },
    get "data-disabled"() {
      return disabled() ? "" : undefined;
    },
    get style() {
      const distance = root.distance(props.value);
      return distance === undefined
        ? undefined
        : { [root.variable()]: distance + "px" };
    },
    ref: (el) => {
      element = el;
    },
  };
  createEffect(
    () => props.value,
    (value) => root.register(value, element!),
  );
  createEffect(
    () => (disabled() ? props.value : undefined),
    (value) => {
      if (value !== undefined) root.putBack(value);
    },
  );
  const elementProps = mergeElementProps(
    ownProps,
    omit(props, "render", "value", "disabled"),
  );
  return (
    <SortableItemContext value={{ value: () => props.value, disabled }}>
      {renderElement(props, elementProps, (p) => (
        <li {...p} />
      ))}
    </SortableItemContext>
  );
}
