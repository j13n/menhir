import type { JSX } from "@solidjs/web";
import { merge, omit } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { createPosition } from "../../floating/positioning/createPosition.ts";
import type {
  Align,
  Side,
  VirtualElement,
} from "../../floating/positioning/createPosition.ts";
import { flip } from "../../floating/positioning/flip.ts";
import { offset } from "../../floating/positioning/offset.ts";
import { shift } from "../../floating/positioning/shift.ts";
import { createPresence } from "../../floating/presence/presence.ts";
import { useDatePickerRootContext } from "../root/DatePickerRootContext.ts";

/** What the Popup is placed against: an element, or a virtual one. */
export type DatePickerAnchor = Element | VirtualElement;

// No `id`: the Root generates the Popup's, which the Input and the Trigger
// name in `aria-controls`.
export interface DatePickerPopupProps extends Omit<
  JSX.HTMLAttributes<HTMLElement>,
  "id"
> {
  /** The side of the anchor it is placed against. Default `"bottom"`. */
  side?: Side;
  /** Where along that side, following the writing direction. Default `"start"`. */
  align?: Align;
  /** The gap from the anchor, in pixels. Default 0. */
  sideOffset?: number;
  /** The shift along the anchor's side, in pixels. Default 0. */
  alignOffset?: number;
  /** The space kept from the viewport's edges, in pixels. Default 5. */
  collisionPadding?: number;
  /**
   * What it is placed against instead of the Input, such as the Root's box
   * around the Input and the Trigger: an element, a virtual element, or a
   * function returning one.
   */
  anchor?: DatePickerAnchor | (() => DatePickerAnchor | undefined);
  /** Renders the popup as another element or component. Read once. */
  render?: RenderProp;
}

/**
 * The box the Calendar shows in: a `<div popover="manual" role="dialog"
 * aria-modal="false">` in the top layer, placed against the Input. Name it
 * with `aria-label` or `aria-labelledby`, and place a `Calendar.Root`
 * inside it. Escape, picking a day and focus leaving it and the Input close
 * it. Place it inside `DatePicker.Root`.
 */
export function DatePickerPopup(props: DatePickerPopupProps) {
  const root = useDatePickerRootContext();
  let popup: HTMLElement | undefined;
  // Presence first: the popover is shown before it is placed. A manual
  // popover: the browser would light-dismiss an `auto` one on a press in
  // the Input, which is not its invoker (README, "Scope").
  createPresence({
    get popup() {
      return popup;
    },
    get open() {
      return root.open();
    },
  });
  createPosition({
    get anchor() {
      const anchor = props.anchor;
      return (typeof anchor === "function" ? anchor() : anchor) ?? root.input;
    },
    get popup() {
      return popup;
    },
    get open() {
      return root.open();
    },
    get side() {
      return props.side ?? "bottom";
    },
    get align() {
      return props.align ?? "start";
    },
    get middleware() {
      const padding = props.collisionPadding ?? 5;
      return [
        offset({
          mainAxis: props.sideOffset ?? 0,
          alignmentAxis: props.alignOffset ?? 0,
        }),
        flip({ padding }),
        shift({ padding }),
      ];
    },
  });

  const ownProps = merge(root.attributes, {
    id: root.popupId,
    popover: "manual",
    role: "dialog",
    "aria-modal": "false",
    // A press on the popup's text or padding focuses the popup, not the
    // page, so it does not close it.
    tabindex: -1,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      // Cancelled, so that a dialog around the Date Picker stays open.
      event.preventDefault();
      root.closePopup("escape-key", event, true);
    },
    onFocusOut: (event: FocusEvent) => {
      if (!root.focusLeft(event)) return;
      const left = event.target as Node;
      // Decided once the update under way is done: Chromium reports focus
      // leaving a focused Day that a change of month removes, and the
      // Calendar then focuses the new month's day (README, "Opening and
      // closing").
      queueMicrotask(() => {
        if (
          left.isConnected &&
          root.open() &&
          !root.inside(document.activeElement)
        )
          root.closePopup("focus-out", event, false);
      });
    },
    ref: (element: HTMLElement) => {
      popup = element;
      root.popup = element;
    },
  } satisfies ElementProps);
  const elementProps = mergeElementProps(
    ownProps,
    // An `id` from untyped code would break the Input's `aria-controls`,
    // so it is dropped too.
    omit(
      props as DatePickerPopupProps & { id?: string },
      "render",
      "side",
      "align",
      "sideOffset",
      "alignOffset",
      "collisionPadding",
      "anchor",
      "id",
    ),
  );
  return renderElement(props, elementProps, (p) => <div {...p} />);
}
