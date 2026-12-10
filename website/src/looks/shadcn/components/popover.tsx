import type { JSX } from "@solidjs/web";
import { Popover as PopoverPrimitive } from "menhir/popover";
import { type ComponentProps, omit } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/popover
//
// Menhir's Popover, styled. Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/popover
//
// <Popover.Root>
//   <Popover.Trigger>Notifications</Popover.Trigger>
//   <Popover.Popup>
//     <Popover.Header>
//       <Popover.Title>Notifications</Popover.Title>
//       <Popover.Description>You are all caught up.</Popover.Description>
//     </Popover.Header>
//     <Popover.Footer>
//       <Popover.Close size="sm">Close</Popover.Close>
//     </Popover.Footer>
//   </Popover.Popup>
// </Popover.Root>
//
// - Trigger and Close render through the look's Button, and take its
//   variant and size: "outline" when none is given.
// - Header stacks the Title and Description; Footer lines its actions up at
//   the end, below the content.
//
// A class passed to a part is added to its own. The Popup's width and
// padding, the Header's gap, and the Footer's margin and gap, are set in
// `[:where(&)]`, which a passed class such as `w-80` overrides.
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
        <Button {...p} variant={props.variant ?? "outline"} size={props.size} />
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
  const rest = omit(props, "class", "sideOffset");
  return (
    <PopoverPrimitive.Popup
      data-slot="popover-popup"
      sideOffset={props.sideOffset ?? 4}
      {...rest}
      class={[
        "origin-(--transform-origin) rounded-md border bg-popover text-popover-foreground shadow-md outline-hidden [:where(&)]:w-72 [:where(&)]:p-4",
        "transition-[opacity,scale] duration-150 data-closed:scale-95 data-closed:opacity-0 motion-reduce:transition-none starting:data-open:scale-95 starting:data-open:opacity-0",
        props.class,
      ]}
    />
  );
}

function Header(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="popover-header"
      {...rest}
      class={["flex flex-col text-sm [:where(&)]:gap-1", props.class]}
    />
  );
}

function Footer(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="popover-footer"
      {...rest}
      class={[
        "flex justify-end [:where(&)]:mt-4 [:where(&)]:gap-2",
        props.class,
      ]}
    />
  );
}

function Title(props: ComponentProps<typeof PopoverPrimitive.Title>) {
  const rest = omit(props, "class");
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      {...rest}
      class={["m-0 text-sm font-medium", props.class]}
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
      class={["m-0 text-sm text-muted-foreground", props.class]}
    />
  );
}

export const Popover = {
  Root,
  Trigger,
  Popup,
  Header,
  Footer,
  Title,
  Description,
  Close,
};
