import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { useCommandPaletteContext } from "../root/CommandPaletteContext.ts";

// The List's `id` is the Root's, which the Input names before the List is
// rendered (PLAN.md section 8, "Generated ids belong to the root").
export interface CommandPaletteListProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "id"
> {
  render?: RenderProp;
}

/**
 * The list of commands: a `<div role="listbox">` with the `id` the Input
 * names in `aria-controls`. A press on it keeps focus in the Input. Name it
 * with `aria-label` or `aria-labelledby`. Place it inside
 * `CommandPalette.Root`, around the items.
 */
export function CommandPaletteList(props: CommandPaletteListProps) {
  const palette = useCommandPaletteContext();
  const elementProps = mergeElementProps(
    {
      id: palette.listId,
      role: "listbox",
      // An item takes no focus: the Input keeps it, as Combobox's does.
      onMouseDown: (event: MouseEvent) => event.preventDefault(),
    },
    // Kept out, as typed: a stray one would break `aria-controls`.
    omit(props, "render", "id" as keyof CommandPaletteListProps),
  );
  return renderElement(props, elementProps, (p) => <div {...p} />);
}
