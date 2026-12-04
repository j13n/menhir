# The Bootstrap look

The look of Bootstrap 5.3's default theme, in plain CSS: a CSS module for each component. Its declarations follow Bootstrap's stylesheet, rewritten for Menhir's parts and data attributes. The app does not load `bootstrap.css`: Bootstrap's component classes depend on state classes its own script sets, which Menhir's data attributes replace. The licence notice is in `LICENSE`, beside this file.

## Setup

Once per app. Check before adding: the app may already have it.

1. Copy `tokens.css` beside the app's main stylesheet and import it there, so that it has loaded before any component renders, one in a lazy route included:

   ```css
   @import "./tokens.css";
   ```

2. Put `data-look="bootstrap"` on `<html>`. The element that has the attribute gets the tokens and Bootstrap's body text and background, so a page can also take the look in one part only. The examples need no reset: each sets `box-sizing` and `font: inherit` where it depends on them.
3. Light and dark follow the CSS `color-scheme`: the tokens use `light-dark()`. With Menhir's color-scheme utility, which sets `data-color-scheme` on `<html>`:

   ```css
   :root[data-color-scheme="dark"] {
     color-scheme: dark;
   }
   ```

   Without the utility, `:root { color-scheme: light dark; }` follows the system. Use the first when the app already has the utility, and the second otherwise.

4. Each component's styles are a CSS module beside it, `<component>.module.css`, which the component imports: `import styles from "./switch.module.css"`. Class names in a module are one word or camelCase (`thumb`, `cornerClose`), so that `styles.thumb` works; a dashed name would need `styles["corner-close"]`. Two modules can each have a `.thumb`.
5. Copy `button.module.css` and `badge.module.css`, beside this file, to where the app keeps what its components share, the first time a component needs one. A component imports it beside its own module: `import button from "../button.module.css"`. A component's rule that overrides one of these modules, such as a button's radii in an input group, is scoped under one of the component's own classes, `.group > .clear`, so that it wins whatever order the bundle puts the two files in.

When the app does not use CSS modules, keep the same rules in a stylesheet per component, imported by the component, with each class prefixed by its component: `.switch-thumb`, `.dialog-popup`, `.button-primary`.

When the app is styled with Tailwind CSS, also import `tokens.tailwind.css`, beside this file, after `tokens.css`. It gives each token a Tailwind name, the token's own without `--bs-`: `var(--bs-secondary-bg)` is `bg-secondary-bg`, `var(--bs-border-radius-lg)` is `rounded-lg`, `var(--spacer-3)` is `p-spacer-3`. Translate each declaration of a recipe or a worked example into the class for it, with those names for the tokens. Three tokens have no Tailwind name: `--bs-border-width` is `border-(length:--bs-border-width)`, `--bs-focus-ring-width` is `ring-(length:--bs-focus-ring-width)`, and `--bs-body-font-weight` is `font-normal`. The rest of a declaration translates the same way in every app:

- A length that is a multiple of `0.25rem` is Tailwind's spacing class for it (`1rem` is `h-4`, `0.5rem` by `0.5rem` is `size-2`, `-0.25rem` is `-top-1`); any other length is an arbitrary value (`w-[2.5em]`, `max-w-[200px]`).
- A font size is an arbitrary value, `text-[0.875rem]`: Tailwind's named sizes also set a line height, which would replace the one the text inherits.
- A timing function is an arbitrary value, `ease-[ease-in-out]`: Tailwind's named ones are other curves.
- The `@keyframes` a recipe gives go in the stylesheet that imports the tokens, and the animation is an arbitrary value: `animate-[progress-stripes_1s_linear_infinite]`.
- Tailwind writes variants in an order of its own, whatever the order of the rules they come from: a `data-*` variant comes after `hover:`, `focus-visible:` and `active:`. Where a recipe's state and an interaction set the same property, keep the recipe's winner with `not-`: the checked switch's border, which `:focus-visible` overrides, is `data-checked:not-focus-visible:border-primary`.

## Tokens

Use these through `var()`, never as raw colours. A colour that is mixed from a token is written with `color-mix()` and two tokens, as the recipes show, and `transparent` and `currentColor` are not colours of the look.

| Token                                                                                            | For                                                                                                                  |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `--bs-body-bg`, `--bs-body-color`                                                                | The page, and every surface on it: a dialog, a popover, a field, a selected tab                                      |
| `--bs-emphasis-color`                                                                            | Text that stands out from the body's: a selected tab, the close icon; a tooltip's background                         |
| `--bs-secondary-color`                                                                           | Secondary text: a placeholder, a hint, a disabled tab                                                                |
| `--bs-secondary-bg`                                                                              | A quiet background: a popover's header, a disabled field, a tab's border on hover, a progress bar's track, an avatar |
| `--bs-tertiary-bg`, `--bs-tertiary-color`                                                        | The active item of a list popup, and a menubar; a disabled item's text                                               |
| `--bs-primary`                                                                                   | The main action, the on state (a checked switch or checkbox), and a progress bar's fill                              |
| `--bs-secondary`                                                                                 | A second action, and a popup's Trigger                                                                               |
| `--bs-success`, `--bs-danger`                                                                    | A badge that says so; `--bs-danger` also the action that deletes, and an invalid field's focus ring                  |
| `--bs-primary-bg-subtle`, `--bs-primary-text-emphasis`                                           | An open accordion item's Trigger                                                                                     |
| `--bs-link-color`, `--bs-link-hover-color`                                                       | Links, and tabs that are not selected                                                                                |
| `--bs-border-color`                                                                              | Borders inside a surface and of fields                                                                               |
| `--bs-border-color-translucent`                                                                  | The border of a surface that floats: a dialog, a popover, a toast                                                    |
| `--bs-form-invalid-color`, `--bs-form-invalid-border-color`                                      | An invalid field's message and border                                                                                |
| `--bs-focus-ring-color`, `--bs-focus-ring-width`                                                 | The focus ring                                                                                                       |
| `--bs-white`, `--bs-black`                                                                       | Text on a filled button or badge, a checked thumb; what a shade or a backdrop is mixed with                          |
| `--bs-border-width`                                                                              | Every border                                                                                                         |
| `--bs-border-radius`, `-sm`, `-lg`, `-pill`                                                      | Controls; small controls; a dialog and a popover; a pill badge                                                       |
| `--bs-box-shadow`                                                                                | A surface that floats without a backdrop: a popover, a toast                                                         |
| `--spacer-1` to `--spacer-5`                                                                     | Padding and gaps: 0.25, 0.5, 1, 1.5 and 3rem                                                                         |
| `--bs-body-font-family`, `--bs-body-font-size`, `--bs-body-font-weight`, `--bs-body-line-height` | Set on the element that has `data-look`; controls take them with `font: inherit`                                     |

A control's own padding is Bootstrap's and is not on the spacer scale (a button's is `0.375rem 0.75rem`): the recipes give it.

## Recipes

Every component in the look is built from these. Extend them for a component without a worked example.

- **Focus**: on every focusable part, `outline: 0; box-shadow: 0 0 0 var(--bs-focus-ring-width) var(--bs-focus-ring-color)` under `:focus-visible`. A part with a border, such as a field, a switch or a checkbox, also gets `border-color: color-mix(in srgb, var(--bs-white) 50%, var(--bs-primary))`. A button's ring takes its own colour: see `button.module.css`.
- **Disabled**: `pointer-events: none` with `opacity: 0.65` on a button, `opacity: 0.5` on a switch, a checkbox or a radio, and `background-color: var(--bs-secondary-bg)` with full opacity on a field. The selector is `[data-disabled]` on a part that has it (form controls, tabs, toggles, accordion items: see the component's page) and `:disabled` on a plain button, such as a popup's Trigger or Close. A disabled tab is `color: var(--bs-secondary-color)` and keeps its opacity.
- **Buttons** are `button.module.css`: `button` with one variant, set with the array form of `class`, `class={[button.button, button.primary]}`. A popup's Trigger and a Cancel are `secondary`, the main action is `primary`, and the button that carries out a deletion is `danger`; a Trigger that only opens the confirmation stays `secondary`. `outline` is a quiet action: a toolbar's button, a popover's Close. `small` makes any of them small.
- **Fields** (Field, Input, Form, Fieldset): a control with its label and messages, as in the Field example.
  - **Input**: Bootstrap's `.form-control`: `display: block; box-sizing: border-box; width: 100%; padding: 0.375rem 0.75rem; border: var(--bs-border-width) solid var(--bs-border-color); border-radius: var(--bs-border-radius); background-color: var(--bs-body-bg); background-clip: padding-box; color: var(--bs-body-color); font: inherit; appearance: none`, with `transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out`, the focus recipe with its border, the disabled one, and `::placeholder { color: var(--bs-secondary-color); opacity: 1 }`. A Field's Control, an Input, and a `<textarea>` (with `min-height: calc(1.5em + 0.75rem + 2 * var(--bs-border-width))`).
  - **Field**: the Root is a block: the Label, the Control, then the Description and the Error. A Form is a block whose Fields are `var(--spacer-3)` apart, Bootstrap's `.mb-3`, and ends with its submit button, `primary`.
  - **Label**: Bootstrap's `.form-label`, `display: inline-block; margin-bottom: var(--spacer-2)`. It keeps its colour when the field is invalid or disabled, as Bootstrap's does.
  - **Description**: Bootstrap's `.form-text`, `margin: var(--spacer-1) 0 0; font-size: 0.875em; color: var(--bs-secondary-color)`.
  - **Error**: Bootstrap's `.invalid-feedback`, `margin: var(--spacer-1) 0 0; font-size: 0.875em; color: var(--bs-form-invalid-color)`. The Field renders it only while it shows an error, so it needs no `display` to hide it.
  - **Invalid**: the Control takes `border-color: var(--bs-form-invalid-border-color)` under `[data-invalid]`, and under `[data-invalid]:focus-visible` the same border with the ring in `color-mix(in srgb, var(--bs-danger) 25%, transparent)`. The Field sets `data-invalid` only once it was touched (`[data-touched]`): once focus has left it, its value has changed, or a submission was attempted, so a field the user has not reached yet stays as it is. A control outside a Field that has `aria-invalid="true"` takes the same declarations under `[aria-invalid="true"]`. Whatever a Field's Control renders gets `[data-invalid]`: the Root of a Radio group, a Number Field or an OTP Field. A part inside it, such as a radio or an OTP box, reads it from there: `.root[data-invalid] .slot`.
  - **Legend**: a `<fieldset>` around a group of controls, a Radio group's Root among them, is `min-width: 0; margin: 0; padding: 0; border: 0`; its `<legend>` takes the Label's declarations, with `padding: 0`.
- **On and off** (switch, checkbox, radio): on is `border-color` and `background-color` `var(--bs-primary)` under `[data-checked]`, with `var(--bs-white)` inside; off is `var(--bs-body-bg)` inside a `var(--bs-border-color)` border. A checkbox's partly checked state, `[data-indeterminate]`, takes the on declarations.
- **Tracks** (switch): the Switch example. The track is `2em` by `1em`, so it follows the size of the text beside it.
- **Boxes** (checkbox, checkbox group): the Root is a square, `1em`, beside its label as the switch's track is:

  ```css
  .box {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 1em;
    height: 1em;
    padding: 0;
    border: var(--bs-border-width) solid var(--bs-border-color);
    border-radius: 0.25em;
    background-color: var(--bs-body-bg);
    color: var(--bs-white);
    font: inherit;
    transition:
      background-color 0.15s ease-in-out,
      border-color 0.15s ease-in-out,
      box-shadow 0.15s ease-in-out;
  }

  .box[data-checked],
  .box[data-indeterminate] {
    border-color: var(--bs-primary);
    background-color: var(--bs-primary);
  }

  .indicator[data-unchecked] {
    display: none;
  }
  ```

  Plus the focus recipe with its border, and the disabled one. The Indicator holds two icons, `0.75em` wide: the check, hidden under `.box[data-indeterminate]`, and the dash, shown only there. A checkbox beside its text is Bootstrap's `.form-check`, a `<label>` as the Radios recipe gives it, around the box and the text. A Checkbox Group's Root is a fieldset, as the Legend recipe says; its Parent and its Items are boxes, the Parent's partly checked state is `[data-indeterminate]`, and the labels of the Items under a Parent are indented with `padding-inline-start: 1.5em`.

- **Radios** (radio): Bootstrap's `.form-check`. The Root is a fieldset, as the Legend recipe says. Each radio is a `<label>`, `display: flex; align-items: center; gap: 0.5em; min-height: 1.5rem; margin-bottom: 0.125rem`, around its Item and its text. The Item is the checkbox's box with `border-radius: 50%`, plus the focus recipe with its border and the disabled one; its Indicator is the dot, `width: 0.5em; height: 0.5em; border-radius: 50%; background-color: var(--bs-white)`, with `display: none` under `[data-unchecked]`. Invalid, under the Root's `[data-invalid]`: the Item's `border-color`, and its `background-color` when checked, are `var(--bs-form-invalid-color)`, and so is the label's text. A group outside a Field takes these too, ready for when it joins one.
- **Ranges** (slider): the Slider example, Bootstrap's `.form-range`. The Root is `display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--spacer-2); user-select: none`, around a label, the Value (`color: var(--bs-secondary-color); font-variant-numeric: tabular-nums`) and the Track. The Track is the area a press reaches, taller than what it draws: `grid-column: 1 / -1; position: relative; height: 1.5rem`, with `pointer-events: none` under `[data-disabled]`. Inside it, the rail is a `<div>`, `position: absolute; inset-inline: 0; top: calc(50% - 0.25rem); height: 0.5rem; overflow: hidden; border-radius: 1rem; background-color: var(--bs-secondary-bg)`, around the filled part, a `<div>` with `width: var(--slider); height: 100%; background-color: var(--bs-primary)`, which `.form-range` does not have. The Thumb is `position: absolute; top: calc(50% - 0.5rem); inset-inline-start: calc(var(--slider) - 0.5rem); width: 1rem; height: 1rem; border-radius: 1rem; background-color: var(--bs-primary)`, `color-mix(in srgb, var(--bs-white) 70%, var(--bs-primary))` under `:active`, and the focus ring with a `1px` gap, `box-shadow: 0 0 0 1px var(--bs-body-bg), 0 0 0 var(--bs-focus-ring-width) var(--bs-focus-ring-color)`, under `:has(:focus-visible)`: its control is the visually hidden input inside it. Disabled, the Thumb (`[data-disabled]`) and the filled part (under the Track's `[data-disabled]`, since it has no attribute of its own) are `var(--bs-secondary-color)`. In a Field, invalid under the Root's `[data-invalid]`: the Thumb and the filled part are `var(--bs-form-invalid-color)`, and the Thumb's ring is `color-mix(in srgb, var(--bs-danger) 25%, transparent)`. `--slider` is the value's percentage of the range, and `inset-inline-start` mirrors right to left by itself. Vertical (`orientation="vertical"`), it runs from the bottom up: the Root `grid-template-columns: auto; justify-items: center`, the Track `width: 1.5rem; height: 11rem`, the rail `inset-block: 0; left: calc(50% - 0.25rem); width: 0.5rem` in place of `inset-inline`, `top` and `height`, the filled part `position: absolute; bottom: 0; width: 100%; height: var(--slider)`, and the Thumb `left: calc(50% - 0.5rem); bottom: calc(var(--slider) - 0.5rem)` in place of `top` and `inset-inline-start`.
- **Steppers** (number field): Bootstrap's `.input-group`. The Root is `display: flex; align-items: stretch; width: 100%`, around the Decrement, the Input and the Increment, joined. The Input is a field with `flex: 1; min-width: 0; text-align: center; font-variant-numeric: tabular-nums; border-radius: 0`, and `position: relative; z-index: 1` under `:focus-visible`, so that its ring shows over the buttons; its invalid border is under the Root's `[data-invalid]`, and its disabled background under its own `[data-disabled]`. The Decrement and the Increment are `outline` buttons from `button.module.css` around the minus and plus icons, each with an `aria-label`; the Decrement has no end radii and the Increment no start radii, and each has `margin-inline: calc(-1 * var(--bs-border-width))` towards the Input. They are out of the tab order, so they take no focus recipe.
- **Code boxes** (OTP field): Bootstrap has none; each box is a field. The Root is `display: flex; gap: var(--spacer-2)`, with the Input first, then a Slot for each character: the field recipe with `display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 3rem; padding: 0; font-size: 1.25rem`, Bootstrap's `.form-control-lg` size. The box that has focus, under `[data-active]`, takes the focus recipe with its border: the Input is invisible. The caret, in an empty box, is its `::after` under `[data-caret]:not([data-filled])`: `content: ""; width: 1px; height: 1.25em; background-color: currentColor`, blinking with a `step-end` animation of its `opacity` that is `none` under `prefers-reduced-motion: reduce`. A filled box, `[data-filled]`, takes nothing more: it shows its character. Invalid, under the Root's `[data-invalid]`: the invalid border, and the invalid ring on the active box. Disabled, under the Root's `[data-disabled]`: the disabled field's background.
- **Calendars** (calendar): Bootstrap has none; its parts are a field's and a button's. The Root is `display: inline-flex; flex-direction: column; gap: var(--spacer-2)`, around a `<div>` with `display: flex; align-items: center; justify-content: space-between` that holds the Heading, `font-weight: 500`, between Previous and Next: `outline` and `small` buttons from `button.module.css` around the chevron left and chevron right icons, turned with `transform: scaleX(-1)` under `:dir(rtl)`, each with an `aria-label`. At a month wholly outside `min` or `max` they have `[data-disabled]` and `aria-disabled`, and stay focusable: `opacity: 0.65`, without the disabled recipe's `pointer-events: none`. The Grid is `border-collapse: collapse`; a HeadCell `width: 2.25rem; padding-block-end: var(--spacer-1); font-size: 0.875em; font-weight: 400; color: var(--bs-secondary-color)`. A Day is the cell that takes focus: `width: 2.25rem; height: 2.25rem; padding: 0; text-align: center; border-radius: var(--bs-border-radius); cursor: pointer`, with `background-color: var(--bs-tertiary-bg)` on `:hover`, and the focus recipe's ring with no border, which a table cell would grow by. Today, `[data-today]`: `font-weight: 700; color: var(--bs-link-color)`. The chosen day, `[data-selected]`: `background-color: var(--bs-primary); color: var(--bs-white)`, also on `:hover`. A day of the months before and after, `[data-outside-month]`: `color: var(--bs-secondary-color)`; to show only the month's own days, `visibility: hidden`. An unavailable day, `[data-disabled]`: `color: var(--bs-secondary-color); opacity: 0.5; text-decoration: line-through; cursor: default`, keeping its pointer events, since the keys still reach it.
- **Pressed** (toggle, toggle group): a `button` with the `outline` variant. `button.module.css` gives `[data-pressed]` the declarations of `:active`, as Bootstrap's `.active` does. A toggle group's items are joined: `border-radius: 0` but for the first item's start corners and the last one's end corners, and `margin-inline-start: calc(-1 * var(--bs-border-width))` on every item after the first, with `position: relative; z-index: 1` under `:focus-visible` and `[data-pressed]`, so that the item's ring and border show over its neighbours. The Root is `display: inline-flex`, Bootstrap's `.btn-group`; vertical, it is `flex-direction: column`, and the items join at the top and bottom, with `margin-block-start` in place of `margin-inline-start`.
- **Selected** (tab): the Tabs example. A tab that is not selected is a link in colour, `var(--bs-link-color)`; the selected one is `var(--bs-emphasis-color)` on `var(--bs-body-bg)`, with a border on three sides that joins it to its panel.
- **Disclosures** (accordion, collapsible): Bootstrap's accordion. The Panel is hidden while closed, so it takes no `display` or spacing of its own and is not animated: its padding is on an inner `<div>`.

  ```css
  .item {
    border: var(--bs-border-width) solid var(--bs-border-color);
    background-color: var(--bs-body-bg);
    color: var(--bs-body-color);
  }

  .item:not(:first-of-type) {
    border-top: 0;
  }

  .item:first-of-type {
    border-radius: var(--bs-border-radius) var(--bs-border-radius) 0 0;
  }

  .item:last-of-type {
    border-radius: 0 0 var(--bs-border-radius) var(--bs-border-radius);
  }

  .header {
    margin: 0;
  }

  .trigger {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    padding: var(--spacer-3) 1.25rem;
    border: 0;
    border-radius: inherit;
    background-color: var(--bs-body-bg);
    color: var(--bs-body-color);
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition:
      color 0.15s ease-in-out,
      background-color 0.15s ease-in-out,
      box-shadow 0.15s ease-in-out;
  }

  .trigger[data-open] {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
    background-color: var(--bs-primary-bg-subtle);
    color: var(--bs-primary-text-emphasis);
    box-shadow: inset 0 calc(-1 * var(--bs-border-width)) 0
      var(--bs-border-color);
  }

  .chevron {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    margin-inline-start: auto;
    transition: rotate 0.2s ease-in-out;
  }

  .trigger[data-open] .chevron {
    rotate: -180deg;
  }

  .content {
    padding: var(--spacer-3) 1.25rem;
  }
  ```

  The Trigger also takes the focus recipe, with `position: relative; z-index: 1` under `:focus-visible` so that the ring shows over the next item, and the disabled recipe at `opacity: 0.65`. It ends with the chevron down icon. The Root is as wide as what holds it. A collapsible's Trigger is a button, `secondary`, and its Panel's inner `<div>` is a card, as the Surfaces recipe says, with `margin-top: var(--spacer-2)`, as Bootstrap's collapse example has.

- **Toolbars** (toolbar): the Root is `display: flex; flex-wrap: wrap; align-items: center; gap: var(--spacer-1)`. Its buttons and toggles are `outline` and `small`. A Separator between groups is Bootstrap's `.vr`: `align-self: stretch; width: var(--bs-border-width); margin-inline: var(--spacer-1); background-color: currentColor; opacity: 0.25`. Its disabled items stay focusable and take the disabled recipe through `[data-disabled]`.
- **Toasts** (toast): the Region is `position: fixed; inset: auto var(--spacer-3) var(--spacer-3) auto; width: min(350px, calc(100vw - 2 * var(--spacer-3))); margin: 0; padding: 0; overflow: visible; border: 0; background: transparent`, and `display: flex; flex-direction: column; gap: var(--spacer-2)` under `:popover-open` only (a popover lays out only once shown), plus the focus recipe. A toast is `position: relative; padding: 0.75rem; padding-inline-end: calc(0.75rem + 2em); border: var(--bs-border-width) solid var(--bs-border-color-translucent); border-radius: var(--bs-border-radius); background-color: color-mix(in srgb, var(--bs-body-bg) 85%, transparent); background-clip: padding-box; font-size: 0.875rem; box-shadow: var(--bs-box-shadow)`, fading as the motion recipe says, with `translate: var(--toast-swipe-x, 0)` when it takes `Toast.swipe`, and `border-color: var(--bs-danger)` under `[data-priority="high"]` for one that cannot wait. Its Title is `font-weight: 700`, its Description `color: var(--bs-secondary-color)`, its Action a `small` `outline` button, its Close the corner close.
- **List popups** (Menu, Context Menu, Menubar, Navigation Menu, Select, Combobox, Autocomplete, Multi Combobox): a positioned popup that holds a list of items, Bootstrap's dropdown, as in the Menu and Select examples. Each component's page names its parts and attributes; what each part takes:
  - **Popup**: `box-sizing: border-box; min-width: 10rem; padding: var(--spacer-2) 0; border: var(--bs-border-width) solid var(--bs-border-color-translucent); border-radius: var(--bs-border-radius); background-color: var(--bs-body-bg); background-clip: padding-box; color: var(--bs-body-color); font-size: 1rem; text-align: start; box-shadow: var(--bs-box-shadow)`, fading as the motion recipe says, at `sideOffset={2}`. A submenu's Popup is the same, at `alignOffset={-9}` so that its first item lines up with its trigger. The Popup of Select, Combobox, Autocomplete and Multi Combobox has `min-width: var(--anchor-width)` in place of `10rem`, with `max-height: var(--available-height); overflow-y: auto`; a combobox's List, inside it, takes nothing. A Menu's Trigger is a `secondary` button with the caret of Bootstrap's `.dropdown-toggle` on its `::after`: `content: ""; display: inline-block; margin-inline-start: 0.255em; vertical-align: 0.255em; border-top: 0.3em solid; border-inline: 0.3em solid transparent`.
  - **Item** (a menu's Item, CheckboxItem, RadioItem and SubmenuTrigger, and the Item of Select and the comboboxes): `display: flex; align-items: center; gap: var(--spacer-2); padding: var(--spacer-1) var(--spacer-3); color: var(--bs-body-color); white-space: nowrap; cursor: default; user-select: none`. A menu's items, which take focus, also take the focus recipe drawn inside them, so that the Popup's edge cannot clip it: `outline: 0`, and `box-shadow: inset 0 0 0 var(--bs-focus-ring-width) var(--bs-focus-ring-color)` under `:focus-visible`. Pressed, `:active:not([data-disabled])`, it is `background-color: var(--bs-primary); color: var(--bs-white)`, as Bootstrap's `.dropdown-item:active`.
  - **Active item**: `background-color: var(--bs-tertiary-bg)` under `[data-active]`, Bootstrap's hover and focus. One style for both kinds of list: the active item has focus in a menu, and is named in `aria-activedescendant` in Select and the comboboxes, where focus stays on the Trigger or the Input. It stands in for hover: the pointer makes the item under it active. Its background is faint, so in a menu the focus ring above marks the item the keyboard reached; in Select and the comboboxes the ring stays on the Trigger or the Input.
  - **Disabled item**: `color: var(--bs-tertiary-color)` under `[data-disabled]`, without the disabled recipe's `pointer-events: none`: the keys and the pointer still reach a disabled item, and it shows as active.
  - **Checked and selected**: the ItemIndicator is always rendered, and hides by its state with `visibility: hidden`, which keeps its room so that the items' texts line up: `display: flex; flex-shrink: 0; align-items: center; justify-content: center; width: 1em; height: 1em`, with `visibility: hidden` under `[data-unchecked]` before the text of a menu's CheckboxItem or RadioItem, and under `[data-unselected]` after the text of the Item of Select, Combobox and Multi Combobox, with `margin-inline-start: auto`. It holds the check icon, or in a RadioItem a dot, a `<span>` with `width: 0.5em; height: 0.5em; border-radius: 50%; background-color: currentColor`. The item takes nothing else for it, as Bootstrap's `.active` would: its fill would hide the active item.
  - **Group label**: Bootstrap's `.dropdown-header`, `padding: var(--spacer-2) var(--spacer-3); color: var(--bs-secondary-color); font-size: 0.875rem; white-space: nowrap`.
  - **Separator**: Bootstrap's `.dropdown-divider`, `height: 0; margin: var(--spacer-2) 0; overflow: hidden; border: 0; border-top: var(--bs-border-width) solid var(--bs-border-color-translucent)`, on an `<hr>` in a menu. In Select and the comboboxes, whose lists hold only options and groups, a `<div aria-hidden="true">` with the same margin and border.
  - **Submenu trigger**: an item, with the active item's background under `[data-open]` while its submenu is open, ending with the chevron right icon, `flex-shrink: 0; margin-inline-start: auto`, and `scale: -1 1` under `:dir(rtl)`.
  - **Bars**: Bootstrap's navbar. Menubar's Root is `display: flex; flex-wrap: wrap; align-items: center; padding: var(--spacer-2); border-radius: var(--bs-border-radius); background-color: var(--bs-tertiary-bg)`, and its Trigger a `.nav-link`: `padding: var(--spacer-2); border: 0; border-radius: var(--bs-border-radius); background: transparent; color: color-mix(in srgb, var(--bs-emphasis-color) 65%, transparent); font: inherit; cursor: pointer`, `color: color-mix(in srgb, var(--bs-emphasis-color) 80%, transparent)` under `:hover`, and `color: var(--bs-emphasis-color)` under `[data-open]`, plus the focus recipe; its Popup is at `sideOffset={2}`. Navigation Menu's list, a `<ul>` in the Root, is the same bar with `margin: 0; list-style: none`, its Item `position: relative`, and its Trigger the same `.nav-link`, with a Menu Trigger's caret on its `::after`. Its Panel is not a popup but sits in the page: the Popup's declarations with `position: absolute; inset-inline-start: 0; top: 100%; margin-top: 0.125rem`, hidden while closed, so with no `display` and no animation. A Link in it is an item with `text-decoration: none`, with the active item's background under `:hover` and `:focus-visible`, the focus recipe, and `background-color: var(--bs-primary); color: var(--bs-white)` under `[aria-current="page"]`; a Link beside the Triggers is a `.nav-link`, `var(--bs-emphasis-color)` under `[aria-current="page"]`.
  - **Fields that open a list**: a Select's Trigger is Bootstrap's `.form-select`, a field as a button: the field recipe with `display: flex; align-items: center; justify-content: space-between; gap: var(--spacer-2); text-align: start`, and the disabled field's background under `[data-disabled]`. Its Value is `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, with `color: var(--bs-secondary-color)` under `[data-placeholder]`, and it ends with the chevron down icon, `1rem` wide. The Input of Combobox and Autocomplete is a field in Bootstrap's `.input-group`: a wrapper `display: flex`, the Input `flex: 1; min-width: 0` with no end radii, and its Clear and Trigger after it, each an `outline` button around the close icon or the chevron down icon, with `display: flex; align-items: center`, `margin-inline-start: calc(-1 * var(--bs-border-width))` and no start radii, and the last one keeping its end radii. The Input takes `position: relative; z-index: 1` under `:focus-visible`, so that its ring shows over the buttons, as the Steppers' does.
  - **Chips** (Multi Combobox): the Chips box is a field with `display: flex; flex-wrap: wrap; align-items: center; gap: var(--spacer-1); padding: 0.25rem 0.5rem`, and the focus recipe with its border under `:focus-within` in place of `:focus-visible`, since focus is on the Input inside it. The Input is `flex: 1; min-width: 4rem; padding: 0.125rem 0.25rem; border: 0; outline: 0; background: transparent; color: inherit; font: inherit`. A Chip takes the declarations of `badge.module.css`'s `badge` and `secondary`, with `display: inline-flex; align-items: center; gap: var(--spacer-1)`, plus the focus recipe and `opacity: 0.65` under `[data-disabled]`; its ChipRemove is `display: flex; padding: 0; border: 0; background: transparent; color: inherit; opacity: 0.75; cursor: pointer`, `opacity: 1` under `:hover`, around the close icon.
  - **Empty list**: the Status beside a combobox's List is Bootstrap's `.dropdown-item-text`, `padding: var(--spacer-1) var(--spacer-3); color: var(--bs-secondary-color)`, with `display: none` under `:empty`, taking no room while it says nothing. A Status that only counts for a screen reader, beside the Input, is `visuallyHidden` from `button.module.css`.
- **Scrollers** (scroll area): try a native one first, with no component: `overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--bs-secondary-color) transparent; scrollbar-gutter: stable` on an element with `tabindex="0"`, `role="region"` and a name, plus the focus recipe. A browser without one of these properties shows the system's scrollbar. A named region is a landmark: for a scroller that repeats on a page, such as code blocks, use `role="group"` with the name instead. For a scrollbar that overlays the content and shows on hover or while scrolling, use Scroll Area: the Root `position: relative`; the Viewport `width: 100%; height: 100%; overflow: auto; overscroll-behavior: contain; border-radius: inherit`, plus the focus recipe; a vertical Scrollbar `position: absolute; inset-block: 0; inset-inline-end: 0; width: 0.625rem; padding: 1px; opacity: 0; transition: opacity 0.15s linear 0.6s`, and `opacity: 1; transition-delay: 0s` under the Root's `:hover` and its own `[data-scrolling]` (a horizontal one swaps `inset-block: 0; inset-inline-end: 0; width` for `inset-inline: 0; bottom: 0; height`); its Thumb `position: absolute; inset-inline: 1px; top: calc((100% - max(var(--thumb-size), 1.5rem)) * var(--thumb-position)); height: max(var(--thumb-size), 1.5rem); border-radius: var(--bs-border-radius-pill); background-color: var(--bs-secondary-color)` (across, `inset-block: 1px`, with `inset-inline-start` and `width` in place of `top` and `height`).
- **Tooltips** (tooltip): Bootstrap's tooltip, the body's colours swapped. The Popup is `box-sizing: border-box; max-width: 200px; margin: 0; padding: var(--spacer-1) var(--spacer-2); overflow: visible; border: 0; border-radius: var(--bs-border-radius); background-color: var(--bs-emphasis-color); color: var(--bs-body-bg); font-size: 0.875rem; text-align: center; overflow-wrap: break-word`, at `sideOffset={6}`: `overflow: visible` lets the Arrow out past its edge. It fades as the motion recipe says, but to `opacity: 0.9` under `[data-open]`, as Bootstrap's `.tooltip.show`. The Arrow is a square turned on its corner, half outside the edge that faces the Trigger: `position: absolute; width: 0.5rem; height: 0.5rem; rotate: 45deg; background-color: var(--bs-emphasis-color)`, with `bottom: -0.25rem` under `[data-side="top"]`, `top: -0.25rem` under `[data-side="bottom"]`, `right: -0.25rem` under `[data-side="left"]` and `left: -0.25rem` under `[data-side="right"]`. The Trigger is whatever the tooltip describes, often an `outline` button, `small` among a toolbar's buttons.
- **Preview cards** (preview card): Bootstrap has none; it is the positioned popup's surface with no header: the Popover example's Popup with `padding: var(--spacer-3)`, at `sideOffset={8}`, and its Arrow, which is `var(--bs-body-bg)` on every side. Inside it, a title as a popover's (`margin: 0 0 var(--spacer-2)`, `font-size: 1rem; font-weight: 500; line-height: 1.2`), body text, and a quieter line, such as a date, `color: var(--bs-secondary-color)`. Its Trigger is a link, `color: var(--bs-link-color); text-decoration: underline`, `var(--bs-link-hover-color)` under `:hover`, plus the focus recipe with `border-radius: var(--bs-border-radius-sm)`. A link inside a `<p>` renders the Popup and what is in it as `<span>`s, each `display: block`. While its content loads, the `<Loading>` fallback inside the Popup is Bootstrap's `.placeholder-glow`, one bar per line of what it waits for: `display: block; min-height: 1em; background-color: currentColor; opacity: 0.5; cursor: wait`, `width: 50%` for the title and `100%` for each line of text, `var(--spacer-2)` apart, with `animation: placeholder-glow 2s ease-in-out infinite` and `@keyframes placeholder-glow { 50% { opacity: 0.2; } }`, and `animation: none` under `prefers-reduced-motion: reduce`.
- **Progress bars** (progress, meter): Bootstrap's `.progress`. With a label and the Value, the Root is `display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--spacer-2)`, around the label (a `<span>` with an id the Root's `aria-labelledby` names), the Value (`color: var(--bs-secondary-color); font-variant-numeric: tabular-nums`) and the track; without them, the Root is the track itself. The track is a `<div>`, `grid-column: 1 / -1; display: flex; height: 1rem; overflow: hidden; border-radius: var(--bs-border-radius); background-color: var(--bs-secondary-bg)`, around the filled part. Progress's filled part is its Indicator, Bootstrap's `.progress-bar`: `width: var(--progress); background-color: var(--bs-primary); transition: width 0.6s ease`. While the task's progress is unknown, `--progress` is unset, the Value is empty, and the Indicator under `[data-indeterminate]` is Bootstrap's striped, animated bar: `width: 100%; background-image: linear-gradient(45deg, color-mix(in srgb, var(--bs-white) 15%, transparent) 25%, transparent 25%, transparent 50%, color-mix(in srgb, var(--bs-white) 15%, transparent) 50%, color-mix(in srgb, var(--bs-white) 15%, transparent) 75%, transparent 75%, transparent); background-size: 1rem 1rem; animation: progress-stripes 1s linear infinite`, with `@keyframes progress-stripes { 0% { background-position-x: 1rem; } }`, and `animation: none` under `prefers-reduced-motion: reduce`. A complete one, `[data-complete]`, takes nothing more: it is full. Meter has no Indicator: its filled part is a plain `<div>`, `width: var(--meter); background-color: var(--bs-primary)`, and it has no states.
- **Avatars** (avatar): Bootstrap has none; it is a `.rounded-circle` picture. The picture and the fallback are in one grid cell, the picture on top, so that a cached picture covers the fallback at once and nothing shifts as either goes. The Root is `display: inline-grid; flex-shrink: 0; width: 2.5em; height: 2.5em; overflow: hidden; border-radius: 50%; font-size: 1rem; vertical-align: middle; user-select: none`, and its children `grid-area: 1 / 1`; the Image `z-index: 1; width: 100%; height: 100%; object-fit: cover`; the Fallback `display: flex; align-items: center; justify-content: center; background-color: var(--bs-secondary-bg); color: var(--bs-body-color); font-weight: 500`, holding initials, shown at once while the picture loads. Its size follows the Root's `font-size`, which a `small` class sets to `0.8rem` and a `large` one to `1.25rem`. An avatar in a link or a button gives that element the focus recipe and `border-radius: 50%`.
- **Separators** (separator): Bootstrap's `<hr>` and `.vr`, in the text's colour: `flex-shrink: 0; margin: 0; border: 0; background-color: currentColor; opacity: 0.25`, with `height: var(--bs-border-width); margin-block: var(--spacer-3)` under `[data-horizontal]`, and `align-self: stretch; width: var(--bs-border-width); min-height: 1em` under `[data-vertical]`; one between a toolbar's groups takes the Toolbars recipe's declarations.
- **Badges** are `badge.module.css`: a badge is a `<span>`, not a Menhir component, with `badge` and one variant, `primary`, `secondary`, `success` or `danger`, and `pill` for a rounded one. It takes its size from the text around it. A badge that is a link also takes the focus recipe.

  A count adds `font-variant-numeric: tabular-nums`. A count that changes while the page is open and should be announced has `role="status"`, is rendered before it changes, at zero too, and says what it counts in a visually hidden `<span>`. A count on an icon button is in the button's name, its visually hidden `<span>` ("Messages, 3 unread"); the badge is `aria-hidden="true"`, with `corner` and `pill`, on a button that is `position: relative`. A badge whose colour means something says it in visible text as well, or with an icon: colour alone is not enough (WCAG 1.4.1). The chips of a Multi Combobox are that component's parts, not badges; they may take the secondary variant's declarations. More: https://menhir-ui.com/docs/badge.

- **Icons** are inline SVG: `viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`, `1em` wide and high unless a recipe says otherwise. Paths: check `M3 8.5 6.5 12 13 4.5`, dash `M3.5 8h9`, close `M2 2l12 12M14 2 2 14`, chevron down `m3 6 5 5 5-5`, chevron right `m6 3 5 5-5 5`, chevron left `m10 3-5 5 5 5`, minus `M3.5 8h9`, plus `M8 3.5v9M3.5 8h9`. A button with only an icon gets its name from a `<span>` with `visuallyHidden`, from `button.module.css`, or from the `aria-label` the component's page gives it.
- **Corner close** (the icon button in a dialog's or a toast's corner): `close` from `button.module.css`, around the close icon and its name, and positioned by the component: `position: absolute`, at the top and the end of the surface.
- **Surfaces** (dialog, alert dialog, popover): a dialog is `padding: 0; border: var(--bs-border-width) solid var(--bs-border-color-translucent); border-radius: var(--bs-border-radius-lg); background-color: var(--bs-body-bg); color: var(--bs-body-color)`, `500px` wide at most and `1.75rem` from the top of the page, over a backdrop of `color-mix(in srgb, var(--bs-black) 50%, transparent)`. It has three parts, each padded `var(--spacer-3)`: a header and a footer, with a `var(--bs-border-color)` border towards the body between them. A positioned popup is the same surface with `box-shadow: var(--bs-box-shadow)`, `font-size: 0.875rem` and a width of `276px`; its header is `background-color: var(--bs-secondary-bg)`, padded `var(--spacer-2) var(--spacer-3)`. A card is `padding: var(--spacer-3); border: var(--bs-border-width) solid var(--bs-border-color-translucent); border-radius: var(--bs-border-radius); background-color: var(--bs-body-bg)`. An alert dialog is the Dialog example without its corner close: the same Popup, header, body and footer, whose footer holds a Cancel and the action, as the Buttons recipe says.
- **Text**: a dialog's title is `margin: 0; font-size: 1.25rem; font-weight: 500; line-height: 1.5`, a popover's `font-size: 1rem; font-weight: 500; line-height: 1.2`. Descriptions are body text, `margin: 0`; a hint below a field is the Fields recipe's Description.
- **Motion**: popups fade, `transition: opacity 0.15s linear`, from `opacity: 0` in `@starting-style` under `[data-open]`, and back to it under `[data-closed]`. A dialog also slides down: `transform: translateY(-50px)` in both places, with `transform 0.3s ease-out`, and its backdrop fades with it. Colours and shadows change over `0.15s ease-in-out`. Every transition and every animation is `none` under `@media (prefers-reduced-motion: reduce)`.

## From Bootstrap's source

Bootstrap's own components use other markup, classes and attributes. What each becomes in Menhir:

| Bootstrap                                                     | Menhir                                                                                                                     |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `.show` on a modal, a popover, a toast or a collapse          | `[data-open]`                                                                                                              |
| `.fade` without `.show`                                       | `[data-closed]` for the exit, and `@starting-style` under `[data-open]` for the entry                                      |
| `.active` on a `.nav-link`                                    | `[data-selected]` on the Tab                                                                                               |
| `.active` on a `.btn`, `.btn-check:checked + .btn`            | `[data-pressed]` on a Toggle                                                                                               |
| `.form-check-input:checked`, `:indeterminate`                 | `[data-checked]`, `[data-indeterminate]`: the Root is a button, not an `<input>`                                           |
| A switch's or a checkbox's `background-image`                 | The Thumb, or the Indicator with an icon in it                                                                             |
| `.accordion-button:not(.collapsed)`                           | `[data-open]` on the Trigger                                                                                               |
| `.accordion-button::after` with a background image            | The chevron down icon inside the Trigger                                                                                   |
| `.accordion-collapse`, `.collapsing`                          | nothing: a Panel is hidden while closed, and is not animated                                                               |
| `:disabled`, `.disabled`                                      | `[data-disabled]` on a part that has it, `:disabled` on a plain button                                                     |
| `.is-invalid`, `.was-validated :invalid`                      | `[data-invalid]`, and `[data-touched]` where the component's page shows it                                                 |
| `.modal`, `.modal-dialog`, `.modal-content`                   | the Dialog's Popup alone: a modal `<dialog>` is in the top layer and places itself                                         |
| `.modal-backdrop`                                             | `::backdrop` on the Dialog's Popup                                                                                         |
| `.modal-dialog-centered`                                      | `margin: auto` on the Popup                                                                                                |
| `.popover-arrow` with `::before` and `::after`                | the Popover's Arrow: a rotated square, placed on the Popup's edge by `[data-side]`                                         |
| `.bs-popover-top`, `data-popper-placement`                    | `[data-side]` and `[data-align]`                                                                                           |
| `z-index`, `--bs-modal-zindex`, `--bs-popover-zindex`         | nothing: popups are in the top layer                                                                                       |
| `.btn-close`, with a background image and a `filter`          | `close` in `button.module.css`, around the close icon, in `var(--bs-emphasis-color)`                                       |
| `.btn-primary`, `.btn-outline-secondary`, `.btn-sm`           | `primary`, `outline`, `small` in `button.module.css`                                                                       |
| `.text-bg-primary`, `.rounded-pill` on a `.badge`             | `primary`, `pill` in `badge.module.css`                                                                                    |
| `.visually-hidden`                                            | `visuallyHidden` in `button.module.css`                                                                                    |
| `data-bs-theme="dark"`                                        | the CSS `color-scheme`: the tokens use `light-dark()`                                                                      |
| `rgba(var(--bs-primary-rgb), 0.25)`                           | `color-mix(in srgb, var(--bs-primary) 25%, transparent)`                                                                   |
| `shade-color($primary, 15%)`, `tint-color($primary, 50%)`     | `color-mix(in srgb, var(--bs-black) 15%, var(--bs-primary))`, `color-mix(in srgb, var(--bs-white) 50%, var(--bs-primary))` |
| `$spacer * .5`, `.p-3`, `.gap-2`                              | `var(--spacer-2)`, `padding: var(--spacer-3)`, `gap: var(--spacer-2)`                                                      |
| `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss`         | nothing: the Trigger and Close parts do it                                                                                 |
| `.dropdown-menu`                                              | a list popup's Popup                                                                                                       |
| `.dropdown-item`                                              | an item: a menu's Item, CheckboxItem, RadioItem and SubmenuTrigger, the Item of Select and the comboboxes                  |
| `.dropdown-item:hover`, `.dropdown-item:focus`                | `[data-active]`: the item the keys or the pointer reached, focused or named in `aria-activedescendant`                     |
| `.active` on a `.dropdown-item`                               | the ItemIndicator of an item with `[data-checked]` or `[data-selected]`: a fill would hide the active item                 |
| `.dropdown-item.disabled`, `.dropdown-item:disabled`          | `[data-disabled]`, which the keys and the pointer still reach                                                              |
| `.dropdown-header`, `.dropdown-divider`                       | the GroupLabel; an `<hr>` in a menu, a `<div aria-hidden="true">` in a list                                                |
| `.dropdown-item-text`                                         | a combobox's Status, beside its List                                                                                       |
| `.dropdown-toggle`, `.dropend`                                | a Menu's Trigger, with the caret on its `::after`; a Submenu, which Bootstrap 5 does not have                              |
| `.form-select`, with a background image for its arrow         | a Select's Trigger, a button around the Value and the chevron down icon                                                    |
| `.navbar`, `.nav-link`, `.nav-link.show`, `.active`           | Menubar's Root and Trigger, or Navigation Menu's list, Trigger and Link; `[data-open]`; `[aria-current="page"]`            |
| `.input-group`                                                | a wrapper around a combobox's Input, Clear and Trigger; Number Field's Root around its Decrement, Input and Increment      |
| Popper's `--bs-position`, `data-bs-offset`                    | the Popup's `side`, `align`, `sideOffset` and `alignOffset`                                                                |
| `.form-label`, `.form-text`                                   | the Field's Label and Description                                                                                          |
| `.invalid-feedback`, `.is-invalid ~ .invalid-feedback`        | the Field's Error, which the Field renders only while it shows an error                                                    |
| `.is-invalid`'s background image and `padding-right`          | nothing: the border and the Error say it                                                                                   |
| `.is-invalid:focus`, with `rgba(var(--bs-danger-rgb), .25)`   | `[data-invalid]:focus-visible`, with `color-mix(in srgb, var(--bs-danger) 25%, transparent)`                               |
| `.form-check`, `.form-check-input[type="radio"]`              | a `<label>` around a Radio Item and its text; the Item, with `border-radius: 50%`                                          |
| `.form-check-input.is-invalid ~ .form-check-label`            | the label, under the Radio group's `[data-invalid]`                                                                        |
| `.form-range`, `::-webkit-slider-thumb`, `::-moz-range-track` | Slider's Track, with the rail and the Thumb as elements in it                                                              |
| `.progress`, `.progress-bar`                                  | a track `<div>` inside Progress's Root, and its Indicator; Meter's filled `<div>`; the slider's filled part                |
| `.progress-bar-striped.progress-bar-animated`                 | the Indicator under `[data-indeterminate]`                                                                                 |
| `.tooltip`, `.tooltip-inner`, `.tooltip-arrow`                | the Tooltip's Popup alone, and its Arrow: a rotated square placed on the Popup's edge by `[data-side]`                     |
| `.tooltip.show`, with `--bs-tooltip-opacity`                  | `opacity: 0.9` under `[data-open]`                                                                                         |
| `.placeholder`, `.placeholder-glow`                           | a bar in a Preview Card's `<Loading>` fallback                                                                             |
| `.rounded-circle` on an `<img>`                               | Avatar's Root, around its Image and Fallback                                                                               |
| `<hr>`, `.vr`                                                 | a Separator, under `[data-horizontal]` and `[data-vertical]`                                                               |
| `.btn-group`                                                  | a Toggle Group's Root                                                                                                      |
| `.form-control-lg`                                            | an OTP box's size                                                                                                          |
