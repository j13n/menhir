import type { JSX } from "@solidjs/web";
import { Popover as PopoverPrimitive } from "menhir/popover";
import { type ComponentProps, omit } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";
import styles from "./popover.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/popover
//
// Menhir's Popover, styled as Bootstrap's popover. Its parts, props and
// keyboard behaviour: https://menhir-ui.com/docs/components/popover
//
// <Popover.Root>
//   <Popover.Trigger>Notifications</Popover.Trigger>
//   <Popover.Popup>
//     <Popover.Title>Notifications</Popover.Title>
//     <Popover.Body>
//       <Popover.Description>You are all caught up.</Popover.Description>
//     </Popover.Body>
//     <Popover.Footer>
//       <Popover.Close size="sm">Close</Popover.Close>
//     </Popover.Footer>
//   </Popover.Popup>
// </Popover.Root>
//
// - Trigger and Close render through the look's Button, and take its
//   variant and size: "secondary" for the Trigger and "outline" for Close
//   when none is given.
// - Popup adds its arrow, which points at the Trigger, before its children.
// - Title is the popover's grey header; Body holds the rest, and Footer
//   lines its actions up at the end, below the Body.
//
// A class passed to a part is added to its own. The Popup's width is set in
// `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const Root = PopoverPrimitive.Root;

type ButtonPartProps<T> = T & { variant?: ButtonVariant; size?: ButtonSize };

function Trigger(
  props: ButtonPartProps<ComponentProps<typeof PopoverPrimitive.Trigger>>,
) {
  const rest = omit(props, "variant", "size");
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      render={(p) => (
        <Button
          {...p}
          variant={props.variant ?? "secondary"}
          size={props.size}
        />
      )}
      {...rest}
    />
  );
}

function Close(
  props: ButtonPartProps<ComponentProps<typeof PopoverPrimitive.Close>>,
) {
  const rest = omit(props, "variant", "size");
  return (
    <PopoverPrimitive.Close
      data-slot="popover-close"
      render={(p) => (
        <Button {...p} variant={props.variant ?? "outline"} size={props.size} />
      )}
      {...rest}
    />
  );
}

function Popup(props: ComponentProps<typeof PopoverPrimitive.Popup>) {
  const rest = omit(props, "class", "children", "sideOffset");
  return (
    <PopoverPrimitive.Popup
      data-slot="popover-popup"
      sideOffset={props.sideOffset ?? 8}
      {...rest}
      class={[styles.popup, props.class]}
    >
      {/* First, so that the header, which comes after it, covers it. */}
      <PopoverPrimitive.Arrow data-slot="popover-arrow" class={styles.arrow} />
      {props.children}
    </PopoverPrimitive.Popup>
  );
}

/** A part of the Popup that is a plain <div>: its body or footer. */
function section(slot: string, className: string) {
  return (props: JSX.HTMLAttributes<HTMLDivElement>) => {
    const rest = omit(props, "class");
    return <div data-slot={slot} {...rest} class={[className, props.class]} />;
  };
}

const Body = section("popover-body", styles.body);
const Footer = section("popover-footer", styles.footer);

function Title(props: ComponentProps<typeof PopoverPrimitive.Title>) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      {...rest}
      class={[styles.title, props.class]}
    />
  );
}

function Description(
  props: ComponentProps<typeof PopoverPrimitive.Description>,
) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      {...rest}
      class={[styles.description, props.class]}
    />
  );
}

export const Popover = {
  Root,
  Trigger,
  Popup,
  Title,
  Body,
  Footer,
  Description,
  Close,
};
