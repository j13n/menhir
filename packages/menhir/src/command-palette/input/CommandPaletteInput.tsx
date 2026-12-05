import type { JSX } from "@solidjs/web";
import { createSignal, omit, onFlush, untrack } from "solid-js";

import { mergeElementProps } from "../../core/mergeElementProps.ts";
import { renderElement } from "../../core/renderElement.tsx";
import type { ElementProps, RenderProp } from "../../core/renderElement.tsx";
import { useCommandPaletteContext } from "../root/CommandPaletteContext.ts";

export interface CommandPaletteInputProps extends JSX.HTMLAttributes<HTMLElement> {
  /** What the browser may suggest. Default `"off"`, so its list does not cover the palette's. */
  autocomplete?: string;
  /** Shown while the input is empty. */
  placeholder?: string;
  render?: RenderProp;
}

/**
 * The search field: an `<input type="text" role="combobox"
 * aria-autocomplete="list" aria-expanded="true">`, naming the List in
 * `aria-controls` and the active item in `aria-activedescendant`. Typing
 * filters the items you render; Down and Up move the active item, and
 * Enter runs it. Name it with `aria-label`. Place it inside
 * `CommandPalette.Root`.
 */
export function CommandPaletteInput(props: CommandPaletteInputProps) {
  const palette = useCommandPaletteContext();
  let input: HTMLInputElement | undefined;
  // What the input's `value` binds to: the palette's text, and each edit as
  // it is made. The palette writes its own text after the event's flush,
  // and a binding that re-ran in that flush, as `aria-activedescendant`
  // does when typing filters the items, would write the old text over the
  // edit (README, "The Input").
  const [draft, setDraft] = createSignal(() => palette.inputValue());

  const ownProps = {
    type: "text",
    role: "combobox",
    "aria-autocomplete": "list",
    // The dialog opens and closes, not the list (README, "The Input").
    "aria-expanded": "true",
    autocomplete: "off",
    "aria-controls": palette.listId,
    get value() {
      return draft();
    },
    get "aria-activedescendant"() {
      return palette.active()?.id;
    },
    onInput: (event: Event) => {
      setDraft(input!.value);
      palette.setInputValue(input!.value, { reason: "input-change", event });
      // Back to the palette's text once it has settled: a controlled
      // consumer may have declined the edit.
      onFlush(() => {
        const text = untrack(palette.inputValue);
        setDraft(text);
        // Only when it differs, since a write moves the caret to the end.
        if (input!.value !== text) input!.value = text;
      });
    },
    onKeyDown: (event: KeyboardEvent) => {
      // An input method's keys, such as the Enter that commits what it
      // composed.
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        // Cancels the key it uses; Home and End stay with the text.
        palette.onKeyDown(event);
      } else if (
        event.key === "Enter" &&
        !(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      ) {
        const item = palette.active();
        // An empty list: a form around an inline palette submits.
        if (!item) return;
        event.preventDefault();
        // A click, so an Item rendered as a link follows itself.
        item.element.click();
      }
    },
    ref: (element: HTMLElement) => {
      input = element as HTMLInputElement;
      palette.input = input;
    },
  } satisfies ElementProps & {
    type: string;
    autocomplete: string;
    value: string;
  };
  const elementProps = mergeElementProps(ownProps, omit(props, "render"));
  return renderElement(props, elementProps, (p) => <input {...p} />);
}
