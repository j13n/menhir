import type { JSX } from "@solidjs/web";
import { Menu as MenuPrimitive } from "menhir/menu";
import { type ComponentProps, createContext, omit, useContext } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/menu
//
// Menhir's Menu, styled as shadcn/ui's Dropdown Menu. Its parts, props and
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
//   size: "outline" when none is given.
// - CheckboxItem and RadioItem add their indicator before their children,
//   a check or a dot, shown while checked. SubmenuTrigger adds a chevron
//   after them.
// - Separator is an <hr>, which is a separator in a menu: Menhir has no part
//   for it.
// - A Popup in a Submenu lines its first item up with the SubmenuTrigger.
//
// A class passed to a part is added to its own. The Popup's minimum width
// is set in `[:where(&)]`, which a passed class such as `min-w-48`
// overrides.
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
        <Button {...p} variant={props.variant ?? "outline"} size={props.size} />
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
      sideOffset={props.sideOffset ?? (inSubmenu ? undefined : 4)}
      // Up by the Popup's padding and border, so that a submenu's first item
      // lines up with its SubmenuTrigger.
      alignOffset={props.alignOffset ?? (inSubmenu ? -5 : undefined)}
      {...rest}
      class={[
        "origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground [:where(&)]:min-w-32",
        inSubmenu ? "shadow-lg" : "shadow-md",
        "transition-[opacity,scale] duration-150 data-closed:scale-95 data-closed:opacity-0 motion-reduce:transition-none starting:data-open:scale-95 starting:data-open:opacity-0",
        props.class,
      ]}
    />
  );
}

/** The classes of every item: the active one, a disabled one, and an icon in it. */
const itemClasses =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-active:bg-accent data-active:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

function Item(props: ComponentProps<typeof MenuPrimitive.Item>) {
  const rest = omit(props, "class");
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      {...rest}
      class={[itemClasses, props.class]}
    />
  );
}

/** A checkable item's indicator, at its start, shown while it is checked. */
function Indicator(props: { children: JSX.Element }) {
  return (
    <MenuPrimitive.ItemIndicator
      data-slot="menu-item-indicator"
      class="pointer-events-none absolute inset-s-2 flex size-3.5 items-center justify-center data-unchecked:hidden"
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
      class={[itemClasses, "ps-8", props.class]}
    >
      <Indicator>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-4"
        >
          <path d="M4 12l5 5L20 6" />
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
      class={[itemClasses, "ps-8", props.class]}
    >
      <Indicator>
        <span class="size-2 rounded-full bg-current" />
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
      class={["px-2 py-1.5 text-sm font-medium", props.class]}
    />
  );
}

function Separator(props: JSX.HTMLAttributes<HTMLHRElement>) {
  const rest = omit(props, "class");
  return (
    <hr
      data-slot="menu-separator"
      {...rest}
      class={["-mx-1 my-1 h-px border-0 bg-border", props.class]}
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
      class={[
        itemClasses,
        "data-open:bg-accent data-open:text-accent-foreground",
        props.class,
      ]}
    >
      {props.children}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="ms-auto size-4 rtl:rotate-180"
      >
        <path d="m9 18 6-6-6-6" />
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
