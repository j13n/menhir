import type { JSX } from "@solidjs/web";

import { DialogRoot } from "../../dialog/root/DialogRoot.tsx";
import type { DialogRootProps } from "../../dialog/root/DialogRoot.tsx";
import { useDialogRootContext } from "../../dialog/root/DialogRootContext.ts";
import {
  CommandPaletteContext,
  createCommandPalette,
} from "./CommandPaletteContext.ts";
import type { CommandPaletteStateProps } from "./CommandPaletteContext.ts";

export interface CommandPaletteRootProps
  extends CommandPaletteStateProps, Omit<DialogRootProps, "children"> {
  children?: JSX.Element;
}

/**
 * A search field over a list of commands: holds whether the palette is
 * open, the text in its input and its list navigation, and shares them
 * with the parts. Inside `CommandPalette.Popup` they sit in a modal dialog;
 * without one, on the page. Renders Dialog's Root, so `open`,
 * `defaultOpen` and `onOpenChange` are Dialog's, and no element of its own.
 */
export function CommandPaletteRoot(props: CommandPaletteRootProps) {
  return (
    <DialogRoot
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      <CommandPaletteProvider {...props} />
    </DialogRoot>
  );
}

/** Inside Dialog's Root, whose open state the palette reads. */
function CommandPaletteProvider(props: CommandPaletteRootProps) {
  const palette = createCommandPalette(props, useDialogRootContext());
  return (
    <CommandPaletteContext value={palette}>
      {props.children}
    </CommandPaletteContext>
  );
}
