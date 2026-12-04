# Drawer

A modal panel at an edge of the screen that the user swipes away toward
that edge, such as a sheet of filters or a menu on a phone. It builds on
Dialog (`src/dialog/README.md`), whose decisions it keeps unless this README
says otherwise, and shares its swipe with Toast
(`src/floating/dismissal/swipe.ts`).

## When to use it

Use Drawer for a modal panel that touch users expect to swipe away: a sheet
at the bottom of a phone's screen, a menu that slides in from the side.
Everything a Dialog is holds: the page behind is inert, Escape, a press on
the backdrop and Close close it, and focus stays inside.

Use Dialog for a panel at an edge that no one swipes away: a Dialog with
edge styling looks the same and bundles none of the swipe (the recipe on
Dialog's docs page, "A panel at an edge, with no swipe"). Use Popover for a
panel that leaves the page usable.

## Sources

In order of precedence (PLAN.md section 8).

| Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Read       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| Solid 2.0 idioms: AGENTS.md and `node_modules/solid-js/CHEATSHEET.md` (solid-js 2.0.1)                                                                                                                                                                                                                                                                                                                                                                                                           | 2026-12-04 |
| [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): roles, states and keyboard, which a drawer keeps. It says nothing of drawers, sheets or swiping                                                                                                                                                                                                                                                                                                         | 2026-12-04 |
| [WCAG 2.2, Understanding 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (updated 2026-08-10): what a drag does "can be achieved by a single pointer without dragging", and that alternative "can't exclusively rely on a path-based gesture, such as swiping or 'flicking'": a visible `Drawer.Close`                                                                                                                                            | 2026-12-04 |
| [WCAG 2.2, Understanding 2.5.1 Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) (updated 2026-08-10): a flick, "only recognized when the user moves in a mostly straight line", is path-based and needs a single-pointer alternative; the same Close                                                                                                                                                                                                         | 2026-12-04 |
| [Pointer Events, Level 4](https://www.w3.org/TR/pointerevents/) (Working Draft, 2026-10-08): panning is checked against "each element between the hit tested element and its nearest inclusive ancestor that is a scroll container", so content that scrolls inside the drawer keeps its own panning whatever the Popup's `touch-action`; the first finger is the primary pointer; a click while captured goes to the capturing element. Read through a summary of the text, not the text itself | 2026-12-04 |
| Size: PLAN.md section 6, rules 4 and 6                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 2026-12-04 |

## Shape

The same parts as Dialog, in the same places:

```tsx
<Drawer.Root>
  <Drawer.Trigger>Filters</Drawer.Trigger>
  <Drawer.Popup side="bottom">
    <div class="handle" aria-hidden="true" />
    <Drawer.Title>Filters</Drawer.Title>
    <Drawer.Description>Swipe down, or press Done, to close.</Drawer.Description>
    <Drawer.Close>Done</Drawer.Close>
  </Drawer.Popup>
</Drawer.Root>
```

`Drawer.Root`, `Trigger`, `Title`, `Description` and `Close` are Dialog's
parts, re-exported. `Drawer.Popup` is its own: Dialog's Popup, through
Dialog's shared Popup code, with `side`, `swipeThreshold` and the swipe.

| Prop on the Popup | Default    | Does                                                                                                                             |
| ----------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `side`            | `"bottom"` | `top`, `right`, `bottom`, `left`, `start` or `end`: the edge it is at and is swiped away toward, written to `data-side` as given |
| `swipeThreshold`  | `50`       | The distance in px a drag toward the side must pass to close it when let go                                                      |

What the Popup sets for the stylesheet, which places and moves the drawer:

| Hook                                       | When                                                                                                                                                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-side`                                | Always, as given: `start` stays `start`                                                                                                                                                               |
| `data-swipe="move"`                        | While a drag moves it                                                                                                                                                                                 |
| `data-swipe="end"`, `data-swipe-direction` | Once a swipe closes it, kept through its exit animation, removed once it has closed                                                                                                                   |
| `--drawer-swipe-x`, `--drawer-swipe-y`     | The distance toward the side in px while it is dragged (the other stays `0px`, as does a drag away from the side), kept with `data-swipe="end"` so the exit animation starts where the pointer let go |
| `touch-action`                             | None of its own: while open, the scroll lock's `pinch-zoom` on a Popup that does not overflow, so a touch reaches the swipe                                                                           |
| `::backdrop`                               | The backdrop, as a Dialog's: `[data-side]::backdrop`, since there is no Backdrop part                                                                                                                 |

### Decisions

Settled by the maintainer before any code (#293, "Decisions"), and
recorded with what the build found:

- **It builds on Dialog.** `drawer: "dialog"` in `popupBases`
  (`packages/menhir/layers.ts`), with a margin in `popupBaseMargins`. It
  re-exports Dialog's Root, Trigger, Title, Description and Close, and its
  Popup calls `renderDialogPopup` with Dialog's outside press, as Alert
  Dialog's calls it with its role. Dialog's code and types did not change:
  the Popup merges `data-side` and its ref into the
  props it hands to `renderDialogPopup`, so an app with Dialog alone
  bundles nothing of the drawer.
- **Both new props are on the Popup**, where `data-side` and the swipe
  live, as Popover and Tooltip take `side` on theirs. `side` is written as
  given, `start` and `end` included, since the server does not know the
  writing direction.
- **The swipe is `floating/dismissal/swipe.ts`**, a way of closing, moved
  from `toast/swipe` (#293). It takes the element, the CSS variable prefix,
  the directions and the threshold as functions read at each press, a
  callback to close, and an `ignore` option. `ignore` gets the press, not
  only its target, since telling a press on selected text needs the
  point: an element holds a selection's text without the press being on
  it, and the first build, which asked the target, refused every swipe
  after a mouse drag had selected a word. `Toast.swipe` is a thin wrapper
  over it with its public names (`src/toast/README.md`).
- **Drags that do not move the drawer**: a press in an `<input>` or a
  `<textarea>`, in editable content, on the highlighted boxes of selected
  text, or in content that scrolls, from the target up to the Popup, the
  Popup included, stays with what it started on. Content that scrolls is an element whose
  `overflow` is `auto` or `scroll` and that overflows along that axis; it
  never moves the drawer, even at its scroll edge. One that could scroll
  but does not overflow moves it. Every `<input>` counts, a range or a
  checkbox too: a drag on a control is the control's. A Popup that
  overflows is content that scrolls, so a drawer taller than the screen
  scrolls and is not swiped; it closes by its Close, Escape or the
  backdrop (found in review, before merge).
- **When it closes**: let go past `swipeThreshold`, or flicked: let go
  faster than 0.5 px/ms toward the side, measured from the move before the
  last to the release, so a pause before letting go is no flick. Short of
  that the attribute and the variables are removed and the stylesheet
  animates it back. A drag away from the side is clamped to 0, with no
  rubber-banding.
- **Pointers**: mouse, pen and touch, the primary pointer and button only.
  A press that moves 5 px or less is still a click; past that the Popup
  captures the pointer and swallows the click that ends the press. A
  press that never moved past 5 px closes nothing, whatever
  `swipeThreshold`, so a threshold below 5 cannot make a click a swipe.
- **`touch-action` is the scroll lock's**, not the drawer's, amending
  "`touch-action` is set for the axis" (found in review, before merge).
  While open, the scroll lock sets `pinch-zoom` on a Popup that does not
  overflow, which leaves every move of a touch to the swipe, and puts back
  the Popup's own on one that does, so a touch scrolls it. A value of the
  drawer's own took effect only on a Popup that overflows, where `pan-x`
  at the bottom kept a touch from scrolling it at all. Content that
  scrolls inside keeps its own panning (Pointer Events, above).
- **Right to left**: `start` and `end` resolve to a physical direction from
  the Popup's computed `direction` at each press. The variables are
  physical: `--drawer-swipe-x` is negative toward the left in either
  direction.
- **Reasons**: `swipe` is added to the shared `OpenChangeReason`, with the
  `pointerup` as its event. Drawer reports Dialog's five reasons and
  `swipe`.
- **A controlled drawer that keeps `open`** after a swipe goes back in
  place: once the state has settled (`onFlush`), as `dialogClose.ts`
  checks a refused Escape, an open drawer has the attribute and the
  variables removed, as on a release short of the threshold.
- **Modal only**, as Dialog ("Modal or not is a component, not a flag").
- **Reduced motion**: the swipe still closes. The animation is the
  stylesheet's, under `prefers-reduced-motion`, as the docs page's example
  does it.
- **Development messages of the shared parts** name Dialog, whose parts
  they are: a part outside its Root throws "Dialog parts must be placed
  within `<Dialog.Root>`, and Alert Dialog parts within
  `<AlertDialog.Root>`", and a Popup whose `render` renders no `<dialog>`
  warns as `Dialog.Popup`. Naming Drawer would change Dialog's code, which
  #293 left as it is.

## Test list

Every test fails if Solid reports a dev diagnostic while it runs
(`createRenderer`), and `describeConformance` checks the Popup against the
part conventions. "C" marks a case that runs only in Chromium
(`it.skipIf(isJSDOM)`): jsdom has no `showModal()`, no layout, no real
pointer and no pointer capture. Real pointer input comes from the Chrome
DevTools Protocol (`test/floating/drag.ts`). The re-exported parts are
Dialog's, and their own tests are Dialog's (`src/dialog/README.md`); the
swipe's own cases are `floating/dismissal`'s
(`src/floating/dismissal/README.md`).

`Drawer.test.tsx`

- Its parts work together: the Trigger opens it and Close closes it, and `onOpenChange` gets `trigger-press` and `close-press`
- `defaultOpen` starts open, and every part has `data-open`
- A part outside `Drawer.Root` throws an error that names `Dialog.Root`, whose parts they are

`popup/DrawerPopup.test.tsx`

- Renders a `<dialog>` at the bottom by default, with `data-side="bottom"`, closed until opened
- `side` is written to `data-side` as given, `start` and `end` included
- It sets no `touch-action` of its own
- Opened, it is modal, named by its Title and described by its Description (C)
- A press on the backdrop closes it, reporting `outside-press` (C)
- A drag toward its side past the threshold closes it, reporting `swipe` with the `pointerup` (C)
- `data-swipe` and the distance follow the drag, and are kept through the exit animation with `data-closed`, then removed once closed (C)
- A flick toward its side short of the threshold closes it (C)
- A slow release short of the threshold leaves it open, with the attribute and the distance removed (C)
- A drag away from its side moves nothing (C)
- `swipeThreshold` is taken (C)
- Each side swipes toward its edge: `top` up, `left` left, `right` right, and in a left-to-right page `start` left and `end` right (C)
- In a right-to-left page `start` swipes right and `end` left, and the other way moves nothing (C)
- A touch swipes it, with the scroll lock's `touch-action` on the open Popup (C)
- A swipe that started on Close does not click it; a press that moves 5 px or less does (C)
- A controlled drawer that keeps `open` stays open, back in place (C)
- A drag in a text input, a textarea or editable content leaves it to them (C)
- A drag on selected text leaves it to the selection (C)
- A drag where nothing is selected swipes, though text elsewhere in it is selected (C)
- A drag in content that scrolls never moves it, at its scroll edge either (C)
- A drag on a Popup that scrolls itself never moves it, and a touch scrolls it (C)
- A drag in content that could scroll but does not overflow swipes (C)
- `render` with a `<dialog>` keeps its behaviour and `data-side`
- Throws a descriptive error outside `Drawer.Root`

`test/drawer/Drawer.hydrate.test.tsx`

- The server HTML of a closed Drawer has the Trigger with its type and `aria-haspopup`, and a closed `<dialog>` with `data-closed`, `data-side` as given (`end`), and no `touch-action` or `data-swipe` (PLAN.md section 10)
- The server HTML of a `defaultOpen` Drawer has a closed `<dialog>` with `data-open` and `data-side`, naming nothing yet
- Hydration adopts the server's elements without warnings; a `defaultOpen` Drawer is then modal, named and described (C for `:modal`)
- After hydration a swipe closes it (C)

`test/bundle-size`

- `popupModules.test.ts`: `menhir/drawer` bundles no `@floating-ui/*`, positioning, hover, list navigation or typeahead
- `pairSize.test.ts`: Drawer with Dialog costs at most its margin over Dialog alone

`website/src/Home.test.tsx`

- The home page's Drawer opens from its Trigger, at the bottom, named and described, closes from Done, and links to its page

## Left out

| Left out                                                                                                                                                              | Reason                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Snap points (a drawer that rests half open)                                                                                                                           | Resting positions, velocity projection between them and a controlled snap value are a feature to add when asked, as a part or an option (PLAN.md section 6, rule 6)                                      |
| A non-modal drawer                                                                                                                                                    | Non-modal is Popover's; one would build on Popover if asked                                                                                                                                              |
| A signal to the drawer or dialog below                                                                                                                                | The top layer orders them. Pushing the one below back is styling, and a signal can come later without breaking anything                                                                                  |
| Handing a drag over from scrolling content at its edge                                                                                                                | It needs a decision mid-swipe and the direction of every scroll ancestor; one simple rule instead ("Decisions")                                                                                          |
| A Handle part                                                                                                                                                         | A swipe starts anywhere on the Popup outside the ignored targets. The grab bar is a `<div aria-hidden>` in the example                                                                                   |
| Development messages that name Drawer                                                                                                                                 | They are in Dialog's shared code, which #293 left unchanged ("Decisions")                                                                                                                                |
| A mouse drag that starts a text selection before it is 5 px long                                                                                                      | The browser selects as the mouse moves, before the drag is a swipe; the example sets `user-select: none` under `data-swipe="move"`, and a press on the selection's highlight is left to it ("Decisions") |
| Cases of the re-exported parts and Dialog's Popup code (the Trigger's attributes, initial and return focus, the Tab wrap, the scroll lock, nesting, a refused Escape) | They are Dialog's, tested in `src/dialog`; `Drawer.test.tsx` checks that the namespace wires them up                                                                                                     |
| The swipe's own cases (several directions, a secondary button, pen input, `reset`)                                                                                    | `floating/dismissal/swipe.test.tsx` tests them on a plain element                                                                                                                                        |
| Firefox and WebKit                                                                                                                                                    | Tests run in Chromium (PLAN.md section 5)                                                                                                                                                                |
| Tried with screen readers                                                                                                                                             | Not yet, as for Dialog (#119). The swipe adds nothing a screen reader is told; Close is the way to close without a pointer                                                                               |

## Browsers and devices

Tried on 2026-12-04 in Chromium (Playwright's headless build, through the
test suite), with mouse, pen and touch input from the Chrome DevTools
Protocol.

The swipe is still to be tried on a phone (#293, "Devices"; #301):

- [ ] Safari on iOS: not yet tried
- [ ] Chrome on Android: not yet tried

## Size

Measured as `test/bundle-size` measures an entry point: an app that uses
every part, Rolldown, minified, gzipped, Solid left out. Measured on
2026-12-04.

| App                                 | Size    | Budget |
| ----------------------------------- | ------- | ------ |
| `menhir/drawer`                     | 4,335 B | 5.2 kB |
| `menhir/dialog`                     | 3,540 B | 4.2 kB |
| `menhir/dialog` and `menhir/drawer` | 4,375 B |        |

An app with Dialog and Drawer pays 825 B over Dialog alone (3,550 B in
that measure), the margin in `popupBaseMargins` being 1,050 B: the
Popup, the swipe (661 B alone, `floating/dismissal/README.md`) and what
tells a press to leave alone. Dialog did not grow (3,540 B before and
after). Base UI's drawer is 35,178 B and corvu's 8,922 B, measured as the
comparison measures them, each with its framework left out.
