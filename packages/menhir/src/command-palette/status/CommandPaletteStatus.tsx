import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { RenderProp } from "../../core/renderElement.tsx";
import { useCommandPaletteContext } from "../root/CommandPaletteContext.ts";

export interface CommandPaletteStatusProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "children"
> {
  /**
   * What it says for the number of items in the list, such as `(count) =>
   * count === 0 && "No commands found"`, shown while the list is live.
   */
  children: (count: number) => JSX.Element;
  render?: RenderProp;
}

/**
 * The number of items, said in the app's words: a `<div role="status">`, a
 * polite live region, with what its function returns while the list is
 * live, inline or while open in a Popup, and nothing otherwise. It is the
 * message for an empty list, and tells a screen reader how many items
 * match as the user types. Place it inside `CommandPalette.Root`.
 */
export function CommandPaletteStatus(props: CommandPaletteStatusProps) {
  const palette = useCommandPaletteContext();
  const elementProps = mergeElementProps(
    {
      role: "status",
      get children() {
        // Called while closed too, as Combobox's Status: a function that
        // reads pending data reads it from the start, so `<Loading>` shows
        // its fallback then, and opening is not held until the data lands.
        const said = props.children(palette.list.items().length);
        return palette.live() ? said : undefined;
      },
    },
    omit(props, "render", "children"),
  );
  return renderElement(props, elementProps, (p) => <div {...p} />);
}
