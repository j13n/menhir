# Sortable

A list whose items the user puts in another order, by mouse, pen, touch,
keyboard or single presses, such as the steps of a recipe, the columns of a
table or a queue.

## When to use it

Use Sortable for one list in one direction, a column or a row, whose order
the user decides. It is not a board: items do not move between lists, and
there are no drop targets other than the list's own places ("Left out").

## Sources

In order of precedence (PLAN.md section 8). WAI-ARIA has no pattern for a
sortable list.

| Source                                                                                                                                                                                                                                                                                                   | Read       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1)                                                                                                                                                                                                                   | 2026-12-12 |
| [WCAG 2.2, Understanding 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (updated 2026-08-10): "achieving keyboard equivalence for a dragging operation does not automatically meet this success criterion"; a single pointer must do it without dragging | 2026-12-12 |
| [WCAG 2.2, Understanding 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (updated 2026-10-04): what happened is announced "without receiving focus"                                                                                                             | 2026-12-12 |
| [WAI-ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/), for the Handle: Enter and Space, a label, and `aria-describedby` for a description                                                                                                                                          | 2026-12-12 |
| [WAI-ARIA listbox with rearrangeable options](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) (updated 2025-08-12): the nearest example. It moves options with Up and Down buttons and confirms each move in a live region                                             | 2026-12-12 |
| [MDN, `Element.moveBefore()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore): keeps focus, and is not Baseline. [`aria-grabbed`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-grabbed): deprecated                                    | 2026-12-12 |
| Size: PLAN.md section 6, rules 4 and 6                                                                                                                                                                                                                                                                   | 2026-12-12 |

## Shape

```tsx
<Sortable.Root
  value={order()}
  onValueChange={setOrder}
  aria-label="Steps"
  announce={({ type, value, place, count }) => describe(type, value, place, count)}
  instructions="Press to pick up, then press the step whose place it takes."
>
  <For each={order()}>
    {(id) => (
      <Sortable.Item value={id}>
        <Sortable.Handle aria-label={`Move ${names[id]}`} />
        {names[id]}
      </Sortable.Item>
    )}
  </For>
</Sortable.Root>
```

`Root` is a `<ul>`, `Item` an `<li>`, `Handle` a native `<button>`. Root
also renders, after the list, the hidden text that describes each Handle
and a visually hidden live region.

What the parts set for the stylesheet, which moves the items:

| Hook                                                | When                                                                                                                                                           |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--sortable-y`, or `--sortable-x` in a row          | On every Item while one is picked up: its distance from its place on the screen, in px                                                                         |
| `data-sorting`                                      | On the Root while an item is picked up. Transitions belong under it: on the drop the distances go and the elements move in one frame, and nothing should glide |
| `data-picked-up`                                    | On the Item that is                                                                                                                                            |
| `data-dragging`                                     | On that Item too, while it follows the pointer                                                                                                                 |
| `data-vertical`, `data-horizontal`, `data-disabled` | On the Root; `data-disabled` on an Item and its Handle too                                                                                                     |

### Decisions

- **Controlled only.** The app renders the items, so it has to hold their
  order; a `defaultValue` would need a function child that is handed the
  order, for state the app reads anyway. `value` is required.
- **The order changes through data only.** No element moves until the app's
  array does, once, on the drop. Solid assumes the elements it rendered are
  where it left them. An order the app does not take goes back by itself,
  since nothing had moved.
- **One state for a drag, keys and presses.** Each picks an item up, shows
  where it would land, and drops it or puts it back.
- **A press on the Handle, then on another item, is the alternative to
  dragging** (WCAG 2.5.7), over Up and Down buttons: it needs no parts that
  an app could leave out, and one press reaches any place. Enter and Space
  are the same click, and so is a screen reader's on a phone, which has no
  arrow keys. The item takes the place the pressed one is shown at. That
  press reaches nothing in the item, such as a button of its own.
- **Only the Handle drags**, and it has `touch-action: none`. So a touch
  elsewhere scrolls, with no long press to tell the two apart, and text
  fields, controls and selected text in an item need no exceptions. A Handle
  may hold all of the item's content.
- **Each Handle is a tab stop.** Items usually hold other controls, and
  arrow keys already move the item that is picked up.
- **Focus leaving the list puts the item back**; moving within it does not,
  so Tab can reach another Handle to drop it there.
- **The item follows the pointer along the list only, and stays within it.**
  Dragged past the end it would make the page longer, which would then
  scroll on forever.
- **It takes the place of each item whose middle its leading edge has
  passed**, measured once, when it is picked up. So nothing flickers when
  items differ in size, and the last place can always be reached.
- **Scrolling near an edge is included.** Without it a touch cannot drag past
  the screen. The innermost scroller that can moves, within 40 px of its
  edge and only toward where the pointer went, so picking up an item near the top
  does not scroll. A page locked by a modal popup is left alone.
- **Focus comes off the Handle for the moment of a drop that ends a drag.**
  Chromium scrolls a focused element that `moveBefore` moves into view, so
  the page jumped when an item was dropped half off screen (found by the test).
  It is put back with `preventScroll`, as it is where a browser without
  `moveBefore` dropped it. Browsers on Android lack that option (PLAN.md
  section 5, "Browsers"), so there such a drop may still scroll the item into
  view.
- **Its own drag, not `floating/dismissal/swipe.ts`**, which moves toward an
  edge and closes: they share a press and a 5 px threshold, and little else.
  So Toast and Drawer did not change, and Sortable imports only `core`.
- **Menhir writes no text**, since it does not know the app's language.
  `announce` is required, over optional as on Prompt Input's Attachments: a
  list that moves in silence cannot be used without seeing it, and a type
  costs no bytes. So is `instructions`, since nothing else says that a Handle
  takes two presses.
- **Announcements are `assertive`**, since each answers a key or a press and
  the next one makes it out of date. `aria-pressed` is not set on the Handle,
  which would say the same twice.
- **A form needs no code**: a hidden input in each Item is submitted in the
  order of the document.
- **A disabled item cannot be picked up, and others move past it.** They can
  also be dropped in its place by a press on it, so its Handle is natively
  `disabled` only while no item is picked up: a disabled button takes no
  press, and one that fills its item would leave places that only a drag
  reaches. Focus that ends on it goes to the Handle of the item dropped.
- **During a drag only the release drops the item.** Enter would drop it too,
  and the release would then pick it up again.
- **Focus lost as elements move is put back on every change of the order**,
  not only on the drop, since an app may save the order before it takes it.
  It stays where it is if the app has moved it.
- **Reasons**: `drag`, new in `core/changeReason.ts`, and `item-press` for
  keys and presses, which are one click and cannot be told apart.

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks each part against the
part conventions. "A" marks a case WCAG or the button pattern requires.

`root/SortableRoot.test.tsx`

- Renders a `<ul>`, named by `aria-label`; `data-vertical` by default, `data-horizontal` with `orientation="horizontal"`, following changes
- `data-sorting` on the list while an item is picked up
- An order the consumer does not take goes back to what it was
- An order changed from outside, an item added or removed, or the item or the list disabled while an item is picked up puts the item back
- Focus stays on the Handle when the consumer takes the new order later (A)
- A new array with the same order does not
- The items' elements are kept when the order changes: a text field in an item keeps its value
- Several reorders in a row each leave the document in the order of the data
- An item's state does not wait for async work that `onValueChange` starts
- A hidden input in each item submits the order with a form
- Unmounting while an item is picked up removes the document's listener
- Warns in development, and picks nothing up, when a value has no Item

`item/SortableItem.test.tsx`

- Renders an `<li>`; `data-picked-up` while it is, `data-disabled` while it or the list is
- Takes a reactive `value` while it is disabled, without a diagnostic (#373)
- Throws a descriptive error outside `Sortable.Root`

`handle/SortableHandle.test.tsx`

- Renders a button with type `button` and a name (A), and is described by the Root's `instructions` (A)
- `disabled` on the Item or the Root disables it natively, with `data-disabled`; the others can still move past its item
- Warns in development when `render` does not render a `<button>`
- Throws a descriptive error outside `Sortable.Item`

`Sortable.keyboard.test.tsx`

- Enter or Space picks an item up, arrow keys move it, Enter or Space drops it: one change with the new order and the reason (A)
- Home and End move it to either end; moving past an end does nothing
- Escape puts it back and reports nothing (A), and does not reach a listener of the page
- Dropping it where it was reports nothing
- Arrow keys do nothing while no item is picked up, nor with a modifier; the other pair of arrow keys does nothing
- Focus stays on the Handle through each move and after the drop (A)
- Focus leaving the list puts the item back; moving within the list does not
- A horizontal list moves with Left and Right, mirrored right to left (Chromium: jsdom computes no `direction`)
- Picking up, each move, dropping and putting back are announced with the place and the number of items, in the words `announce` returns (A); nothing when it returns nothing
- The items between the two places shift by the picked-up item's size and the gap (Chromium)
- A message equal to the last is a new node, so that it is read again (A)
- The place it moves to scrolls into view, its own included (Chromium)

`Sortable.press.test.tsx`

- A press on a Handle picks its item up, and a press on another item drops it there, with the reason: any order can be reached by single presses (A)
- The same with a press on another item's Handle, as a screen reader on a phone does
- A press on its own Handle drops it where it is
- After arrow keys, a press on an item takes the place the item is shown at
- The press that places an item does not reach a button in the item pressed
- A press on a disabled item drops it there, also when its Handle fills it (A), and focus goes to the Handle of the item dropped
- A press outside the list puts it back

`Sortable.drag.test.tsx` (Chromium)

- A drag past another item reports the new order once, on release, with the reason; to the first and to the last place too
- Let go where it started reports nothing
- The dragged item follows the pointer along the list and stays within it, and the others shift
- Items of different sizes, with a gap: each lands where it is shown
- A press that moves 5 px or less is a press, not a drag
- The click that ends a drag is swallowed, and the next press is not
- The secondary button, and a second finger on the Handle, start nothing
- A drag off the Handle does nothing; a touch there scrolls the page
- A drag starts on the Handle while text is selected, and not on the selected text
- A disabled item is not dragged while another is picked up
- Enter during a drag does nothing
- An order changed from outside, an item added or removed, or the item disabled puts the item back, and the rest of the drag does nothing
- A touch on the Handle drags; `pointercancel` puts the item back
- Escape puts it back, and the release that follows picks nothing up; a dialog around the list stays open
- The list scrolls when the pointer nears its edge, in the direction of the drag only, and the item lands where it is shown; the page likewise
- A horizontal list, left to right and right to left

`test/sortable/Sortable.hydrate.test.tsx`

- The server HTML has the items in order, the Handles and their description
- Hydration adopts the server's elements without warnings, and a reorder works afterwards

## Left out

| Case                                                | Reason                                                                                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Dragging between lists, as on a board               | Needs drop targets and a state shared by several lists, which every list would ship                                                        |
| Grids that wrap                                     | Places in two directions; the distances along one line no longer hold                                                                      |
| Free dragging, and drop targets that are not a list | Another component: there is no order to ask for                                                                                            |
| Several items at once, trees and nested lists       | Each needs a value of another shape. A nested Sortable would also inherit the variables of the item it is in                               |
| Drags to or from another window or app              | The browser's own drag and drop does that, and cannot be styled as this is                                                                 |
| `defaultValue`                                      | See "Decisions"                                                                                                                            |
| Dragging by the whole Item, without a Handle        | Keys and screen readers need a button. A Handle that holds all of the item's content does it                                               |
| Items that keep their place                         | `disabled` stops an item being picked up. Pinning needs a rule for the places around it                                                    |
| An item that glides to its place on the drop        | It would hold back `onValueChange`, or need the elements measured again after it                                                           |
| Items measured again while one is picked up         | A change of the order puts the item back; one that only resizes an item mid-drag is rare, and its place is right again at the next pick-up |
| A list that renders part of its items               | Every place is measured, so each value needs an Item. Development builds warn                                                              |
| Escape or Tab while an input method composes        | The Handle is a button, and takes no text                                                                                                  |

## Size

3,478 B, minified and gzipped, on 2026-12-12 (`test/bundle-size`).

## Tried with

Chromium on macOS, with mouse and touch input through the DevTools protocol,
and jsdom. Playwright's builds of WebKit and Firefox on macOS: the tests that
do not drag, and by hand a drag, the keys and two presses on the docs page.
In WebKit a pressed Handle has no focus after a drag, as no pressed button
has.

Safari on an iPhone 17 with iOS 27.2.1, by touch, on 2026-12-13: a first pass
on menhir-ui.com, with nothing found. A drag by the Handle, a swipe off it
that scrolls the page, two taps, a tap outside the list that puts the item
back, and a drag held at the edge of the screen.

Not yet tried (#369): the rest of the touch checks, Safari on macOS, Chrome on
Android, VoiceOver, TalkBack and NVDA.
