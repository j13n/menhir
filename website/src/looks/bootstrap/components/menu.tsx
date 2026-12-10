import type { JSX } from "@solidjs/web";
import { Menu as MenuPrimitive } from "menhir/menu";
import { type ComponentProps, createContext, omit, useContext } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";
import styles from "./menu.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/menu
//
// Menhir's Menu, styled as Bootstrap's dropdown. Its parts, props and
// keyboard behaviour: https://menhir-ui.com/docs/components/menu
//
// <Menu.Root>
//   <Menu.Trigger>Edit</Menu.Trigger>
//   <Menu.Popup>
//     <Menu.Item onClick={copy}>Copy</Menu.Item>
//     <Menu.Item disabled>Paste</Menu.Item>
//     <Menu.Separator />
//     <Menu.CheckboxItem defaultChecked>Word wrap</Menu.CheckboxItem>
//     <Menu.Submenu>
//       <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
//       <Menu.Popup>
//         <Menu.Item>Email</Menu.Item>
//       </Menu.Popup>
//     </Menu.Submenu>
//   </Menu.Popup>
// </Menu.Root>
//
// - Trigger renders through the look's Button, and takes its variant and
//   size: "secondary" when none is given. It ends with Bootstrap's caret.
// - CheckboxItem and RadioItem add their indicator before their children,
//   a check or a dot, shown while checked. SubmenuTrigger adds a chevron
//   after them.
// - Separator is an <hr>, Bootstrap's .dropdown-divider, which is a
//   separator in a menu: Menhir has no part for it.
// - A Popup in a Submenu lines its first item up with the SubmenuTrigger.
//
// A class passed to a part is added to its own. The Popup's minimum width
// is set in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const Root = MenuPrimitive.Root;
const Group = MenuPrimitive.Group;
const RadioGroup = MenuPrimitive.RadioGroup;

/** Whether a Popup is a submenu's, which the look's Submenu says. */
const InSubmenu = createContext(false);

function Submenu(props: ComponentProps<typeof MenuPrimitive.Submenu>) {
  return (
    <InSubmenu value={true}>
      <MenuPrimitive.Submenu {...props} />
    </InSubmenu>
  );
}

function Trigger(
  props: ComponentProps<typeof MenuPrimitive.Trigger> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  },
) {
  const rest = omit(props, "variant", "size");
  return (
    <MenuPrimitive.Trigger
      data-slot="menu-trigger"
      render={(p) => (
        <Button
          {...p}
          variant={props.variant ?? "secondary"}
          size={props.size}
          class={[styles.trigger, p.class]}
        />
      )}
      {...rest}
    />
  );
}

function Popup(props: ComponentProps<typeof MenuPrimitive.Popup>) {
  const inSubmenu = useContext(InSubmenu);
  const rest = omit(props, "class", "sideOffset", "alignOffset");
  return (
    <MenuPrimitive.Popup
      data-slot="menu-popup"
      sideOffset={props.sideOffset ?? 2}
      // Up by the Popup's padding and border, so that a submenu's first item
      // lines up with its SubmenuTrigger.
      alignOffset={props.alignOffset ?? (inSubmenu ? -9 : undefined)}
      {...rest}
      class={[styles.popup, props.class]}
    />
  );
}

function Item(props: ComponentProps<typeof MenuPrimitive.Item>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      {...rest}
      class={[styles.item, props.class]}
    />
  );
}

/** A checkable item's indicator, before its text, shown while it is checked. */
function Indicator(props: { children: JSX.Element }) {
  return (
    <MenuPrimitive.ItemIndicator
      data-slot="menu-item-indicator"
      class={styles.indicator}
    >
      {props.children}
    </MenuPrimitive.ItemIndicator>
  );
}

function CheckboxItem(
  props: ComponentProps<typeof MenuPrimitive.CheckboxItem>,
) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      {...rest}
      class={[styles.item, props.class]}
    >
      <Indicator>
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
      </Indicator>
      {props.children}
    </MenuPrimitive.CheckboxItem>
  );
}

function RadioItem(props: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      {...rest}
      class={[styles.item, props.class]}
    >
      <Indicator>
        <span class={styles.dot} />
      </Indicator>
      {props.children}
    </MenuPrimitive.RadioItem>
  );
}

function GroupLabel(props: ComponentProps<typeof MenuPrimitive.GroupLabel>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      {...rest}
      class={[styles.groupLabel, props.class]}
    />
  );
}

function Separator(props: JSX.HTMLAttributes<HTMLHRElement>) {
  const rest = omit(props, "class");
  return (
    <hr
      data-slot="menu-separator"
      {...rest}
      class={[styles.separator, props.class]}
    />
  );
}

function SubmenuTrigger(
  props: ComponentProps<typeof MenuPrimitive.SubmenuTrigger>,
) {
  const rest = omit(props, "class", "children");
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-submenu-trigger"
      {...rest}
      class={[styles.item, props.class]}
    >
      {props.children}
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class={styles.chevron}
      >
        <path d="m6 3 5 5-5 5" />
      </svg>
    </MenuPrimitive.SubmenuTrigger>
  );
}

export const Menu = {
  Root,
  Trigger,
  Popup,
  Item,
  CheckboxItem,
  RadioGroup,
  RadioItem,
  Group,
  GroupLabel,
  Separator,
  Submenu,
  SubmenuTrigger,
};
