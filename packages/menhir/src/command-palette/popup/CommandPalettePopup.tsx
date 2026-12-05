import { omit, onSettled } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import type { ElementProps } from "../../core/renderElement.tsx";
import { renderDialogPopup } from "../../dialog/popup/renderDialogPopup.tsx";
import type { DialogPopupProps } from "../../dialog/popup/renderDialogPopup.tsx";
import { createOutsidePress } from "../../floating/dismissal/outsidePress.ts";
import { useCommandPaletteContext } from "../root/CommandPaletteContext.ts";

export type CommandPalettePopupProps = DialogPopupProps;

/**
 * The palette as a modal dialog: Dialog's Popup, a `<dialog>` opened with
 * `showModal()`, with focus on `CommandPalette.Input` as it opens. Escape
 * and a press on the backdrop close it, and so does activating an item.
 * Once it has closed, the input's text is emptied. Named by
 * `CommandPalette.Title`. Place it inside `CommandPalette.Root`, around the
 * Input, the List and the Status.
 */
export function CommandPalettePopup(props: CommandPalettePopupProps) {
  const palette = useCommandPaletteContext();
  // Once mounted, as a Title, so the server HTML knows of no Popup: the
  // list is live only while the palette is open from then on.
  onSettled(() => palette.registerPopup(() => true));
  const ownProps = {
    // `undefined`, as a wrapper forwards it, is the Input; `null` leaves
    // focus to the browser, as on Dialog.
    get initialFocus() {
      return props.initialFocus === undefined
        ? () => palette.input
        : props.initialFocus;
    },
    ref: (element: HTMLElement) => {
      // After the exit animation, so the list does not change while seen.
      element.addEventListener("close", (event) =>
        palette.setInputValue("", { reason: "close", event }),
      );
    },
  } satisfies ElementProps & Pick<DialogPopupProps, "initialFocus">;
  return renderDialogPopup(
    mergeElementProps(
      ownProps,
      omit(props, "initialFocus"),
    ) as DialogPopupProps,
    createOutsidePress,
  );
}
