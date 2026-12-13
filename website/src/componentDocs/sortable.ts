import { tsx } from "../highlight";
import type { ComponentDoc } from "./types";

export const sortableDoc: ComponentDoc = {
  slug: "sortable",
  name: "Sortable",
  category: "Inputs",
  summary:
    "A list to reorder with drag and drop by mouse or touch, with the keyboard, or with two presses.",
  description:
    "A list whose items the user puts in another order, with drag and drop by mouse, pen or touch, with the keyboard, or with single presses. The order is yours: render an Item for each value, and set the new order when onValueChange asks for it, once, as the item is dropped. Menhir moves no element itself. While an item is picked up, each item has its distance from its place in --sortable-y, or --sortable-x in a row, and your stylesheet moves it there. Dragging is never the only way (WCAG 2.5.7): a press on a Handle picks its item up, and a press on another item, or on its Handle, drops it in that place, which also works with a screen reader on a phone. While an item is dragged near the edge of the list, or of the page, that scrolls. For one list in one direction: items do not move between lists, and a grid that wraps is not supported.",
  anatomy: tsx`<Sortable.Root value={order()} onValueChange={setOrder} announce={announce} instructions={instructions}>
  <For each={order()}>
    {(id) => (
      <Sortable.Item value={id}>
        <Sortable.Handle />
      </Sortable.Item>
    )}
  </For>
</Sortable.Root>`,
  api: [
    {
      part: "Root",
      description:
        "<ul> around the Items, with data-vertical or data-horizontal, data-disabled, and data-sorting while an item is picked up. Give transitions only under data-sorting: once an item is dropped, the distances go and the elements move at the same time, so nothing should glide. Name it with aria-label or aria-labelledby. It holds one live region for screen readers, after the list. If the order changes from outside, or the list is disabled, while an item is picked up, the item is put back. A dragged item stays in its place in the document, not in a layer above the page, and moves no further than the ends of the list. So a list with overflow: hidden cuts off only what sticks out of it, such as a shadow, which some padding makes room for; but it does not scroll as an item nears its edge, as one with overflow: auto does, so an item cannot be dragged to the places it hides.",
      props: [
        {
          name: "value",
          type: "string[]",
          description:
            "The items' values, in order, each once. Render an Item for every one of them. Required: the list is always controlled.",
        },
        {
          name: "onValueChange",
          type: "(value: string[], details: { reason, event }) => void",
          description:
            'Called with the new order when an item is dropped in another place, and why: "drag", or "item-press" when it was moved with keys or presses. The list changes only if value does.',
        },
        {
          name: "orientation",
          type: '"vertical" | "horizontal"',
          default: '"vertical"',
          description:
            "Whether the items are in a column or in a row. It decides the arrow keys and the variable, not the layout, which is your CSS. A row follows the writing direction.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Whether no item can be picked up.",
        },
        {
          name: "announce",
          type: "(announcement: { type, value, place, count }) => string | undefined",
          description:
            'The words a screen reader hears as an item is moved, such as "Flour, place 2 of 5." Required, since without them someone who cannot see the list does not know where the item is, and Menhir writes no text: it does not know your language. type is "pick-up", "move", "drop" or "put-back"; place counts from 1.',
        },
        {
          name: "instructions",
          type: "string",
          description:
            "How to use a Handle, in your words, which a screen reader reads as its description: that a press picks the item up, and that a press on another item, or the arrow keys, moves it. Required, since nothing else tells someone who cannot see the list that a Handle takes two presses.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the list as another element, such as an <ol>. Read once.",
        },
      ],
    },
    {
      part: "Item",
      description:
        "<li> with data-picked-up while it is picked up, data-dragging too while it follows the pointer, and data-disabled. While any item is picked up it has --sortable-y, or --sortable-x in a row, in px: move it with translate: 0 var(--sortable-y, 0). Raise the one with data-picked-up with position: relative and a z-index.",
      props: [
        {
          name: "value",
          type: "string",
          description: "Identifies the item in the Root's value.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Whether the item cannot be picked up. The others still move past it, and can be dropped in its place by a press on it.",
        },
        {
          name: "render",
          type: "(props) => JSX.Element",
          description: "Renders the item with your own component. Read once.",
        },
      ],
    },
    {
      part: "Handle",
      description:
        '<button type="button"> that its Item is moved by. Name it after the item, such as aria-label="Move Flour". A drag starts only on it, so a touch elsewhere on the item scrolls the page, and text and controls in the item work as ever. For an item that can be dragged anywhere, such as a chip, let the Handle hold all of its content. It sets touch-action: none; add user-select: none. A press that moves 5 px or less is a press, not a drag. While its Item or the list is disabled it has data-disabled and the native disabled; the native one goes while another item is picked up, since a press on the Handle then drops that item there. Style it with data-disabled. Its render function must render a <button>.',
      props: [
        {
          name: "render",
          type: "(props) => JSX.Element",
          description:
            "Renders the handle with your own button component. Read once.",
        },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves focus to the next Handle." },
    {
      keys: "Enter / Space",
      action:
        "On a Handle, picks its item up. With an item picked up, drops it where it is shown, or, on another item's Handle, in that item's place.",
    },
    {
      keys: "Arrow Up / Arrow Down",
      action:
        "Moves the picked-up item by one place. In a horizontal list, Arrow Left and Arrow Right do.",
    },
    {
      keys: "Home / End",
      action: "Moves the picked-up item to the first or the last place.",
    },
    {
      keys: "Escape",
      action:
        "Puts the item back, also while it is dragged. Focus leaving the list does too.",
    },
  ],
  sections: [
    {
      id: "in-a-form",
      title: "In a form",
      text: "A hidden input in each Item submits the order: a form submits its inputs in the order of the document, which is the order of the list. Here the Handle holds all of an item's content, so the item can be dragged by any part of it.",
    },
  ],
};
