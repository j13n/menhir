import type { JSX } from "@solidjs/web";
import { Select as SelectPrimitive } from "menhir/select";
import { type ComponentProps, omit } from "solid-js";

import styles from "./select.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/select
//
// Menhir's Select, styled as Bootstrap's .form-select that opens a dropdown.
// Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/select
//
// <Select.Root name="fruit" defaultValue="apple">
//   <Select.Trigger aria-label="Fruit">
//     <Select.Value placeholder="Pick a fruit" />
//   </Select.Trigger>
//   <Select.Popup>
//     <Select.Item value="apple">Apple</Select.Item>
//     <Select.Item value="cherry" disabled>Cherry</Select.Item>
//     <Select.Separator />
//     <Select.Group>
//       <Select.GroupLabel>Citrus</Select.GroupLabel>
//       <Select.Item value="lemon">Lemon</Select.Item>
//     </Select.Group>
//   </Select.Popup>
// </Select.Root>
//
// - Trigger adds the chevron after its children. In the look's Field, it
//   joins as the Control's `render`, inside the Root:
//   `<Field.Control render={Select.Trigger}><Select.Value /></Field.Control>`,
//   and takes the Field's invalid state.
// - Item adds its indicator after its children, a check shown while it is
//   selected.
// - Separator is a `<div aria-hidden="true">`, Bootstrap's
//   .dropdown-divider: a listbox holds only options and groups, so it is
//   hidden from assistive technology.
//
// A class passed to a part is added to its own. The Trigger's width is set
// in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const Root = SelectPrimitive.Root;
const Group = SelectPrimitive.Group;

function Trigger(props: ComponentProps<typeof SelectPrimitive.Trigger>) {
  const rest = omit(props, "class", "children");
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      {...rest}
      class={[styles.trigger, props.class]}
    >
      {props.children}
      <svg
        data-slot="select-chevron"
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class={styles.chevron}
      >
        <path d="m3 6 5 5 5-5" />
      </svg>
    </SelectPrimitive.Trigger>
  );
}

function Value(props: ComponentProps<typeof SelectPrimitive.Value>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      {...rest}
      class={[styles.value, props.class]}
    />
  );
}

function Popup(props: ComponentProps<typeof SelectPrimitive.Popup>) {
  const rest = omit(props, "class", "sideOffset");
  return (
    <SelectPrimitive.Popup
      data-slot="select-popup"
      sideOffset={props.sideOffset ?? 2}
      {...rest}
      class={[styles.popup, props.class]}
    />
  );
}

function Item(props: ComponentProps<typeof SelectPrimitive.Item>) {
  const rest = omit(props, "class", "children");
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      {...rest}
      class={[styles.item, props.class]}
    >
      {props.children}
      <SelectPrimitive.ItemIndicator
        data-slot="select-item-indicator"
        class={styles.indicator}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 8.5 6.5 12 13 4.5" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function GroupLabel(props: ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      {...rest}
      class={[styles.groupLabel, props.class]}
    />
  );
}

function Separator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="select-separator"
      aria-hidden="true"
      {...rest}
      class={[styles.separator, props.class]}
    />
  );
}

export const Select = {
  Root,
  Trigger,
  Value,
  Popup,
  Item,
  Group,
  GroupLabel,
  Separator,
};
