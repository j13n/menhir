import type { JSX } from "@solidjs/web";
import { Dialog as DialogPrimitive } from "menhir/dialog";
import { type ComponentProps, omit, Show } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/dialog
//
// Menhir's Dialog, styled. Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/dialog
//
// <Dialog.Root>
//   <Dialog.Trigger>Edit profile</Dialog.Trigger>
//   <Dialog.Popup>
//     <Dialog.Header>
//       <Dialog.Title>Edit profile</Dialog.Title>
//       <Dialog.Description>Your name is shown on your posts.</Dialog.Description>
//     </Dialog.Header>
//     …
//     <Dialog.Footer>
//       <Dialog.Close>Cancel</Dialog.Close>
//       <Dialog.Close variant="primary">Save</Dialog.Close>
//     </Dialog.Footer>
//   </Dialog.Popup>
// </Dialog.Root>
//
// - Trigger and Close render through the look's Button, and take its
//   variant and size: "outline" when none is given. A footer's action that
//   does not close the dialog, such as a form's submit button, is a Button.
// - Popup lays its children out in a grid, and adds a close button in its
//   corner, after them, so that opening focuses the first field. Its name,
//   "Close", is the <span class="sr-only"> below; showCloseButton={false}
//   leaves it out.
//
// A class passed to a part is added to its own. The Popup's margin, width
// and padding, and the Header's and Footer's gaps, are set in `[:where(&)]`,
// which a passed class such as `sm:max-w-md` overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const Root = DialogPrimitive.Root;

type ButtonPartProps<T> = T & { variant?: ButtonVariant; size?: ButtonSize };

function Trigger(
  props: ButtonPartProps<ComponentProps<typeof DialogPrimitive.Trigger>>,
) {
  const rest = omit(props, "variant", "size");
  return (
    <DialogPrimitive.Trigger
      data-slot="dialog-trigger"
      render={(p) => (
        <Button {...p} variant={props.variant ?? "outline"} size={props.size} />
      )}
      {...rest}
    />
  );
}

function Close(
  props: ButtonPartProps<ComponentProps<typeof DialogPrimitive.Close>>,
) {
  const rest = omit(props, "variant", "size");
  return (
    <DialogPrimitive.Close
      data-slot="dialog-close"
      render={(p) => (
        <Button {...p} variant={props.variant ?? "outline"} size={props.size} />
      )}
      {...rest}
    />
  );
}

function Popup(
  props: ComponentProps<typeof DialogPrimitive.Popup> & {
    showCloseButton?: boolean;
  },
) {
  const rest = omit(props, "class", "children", "showCloseButton");
  return (
    <DialogPrimitive.Popup
      data-slot="dialog-popup"
      {...rest}
      class={[
        "rounded-lg border bg-background text-foreground shadow-lg outline-none [:where(&)]:m-auto [:where(&)]:w-full [:where(&)]:max-w-[calc(100%-2rem)] [:where(&)]:p-6 sm:[:where(&)]:max-w-lg",
        "transition-[opacity,scale] duration-200 data-closed:scale-95 data-closed:opacity-0 starting:data-open:scale-95 starting:data-open:opacity-0 motion-reduce:transition-none",
        "backdrop:bg-black/50 backdrop:transition-opacity backdrop:duration-200 data-closed:backdrop:opacity-0 starting:data-open:backdrop:opacity-0",
        props.class,
      ]}
    >
      {/* A display class on the Popup would show it while closed. */}
      <div data-slot="dialog-layout" class="grid gap-4">
        {props.children}
      </div>
      <Show when={props.showCloseButton ?? true}>
        {/* A modal <dialog> is position: fixed, which positions the button
            against it. */}
        <DialogPrimitive.Close
          data-slot="dialog-corner-close"
          class="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="block size-4"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
          <span class="sr-only">Close</span>
        </DialogPrimitive.Close>
      </Show>
    </DialogPrimitive.Popup>
  );
}

function Header(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-header"
      {...rest}
      class={[
        "flex flex-col text-center sm:text-left [:where(&)]:gap-2",
        props.class,
      ]}
    />
  );
}

function Footer(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="dialog-footer"
      {...rest}
      class={[
        "flex flex-col-reverse sm:flex-row sm:justify-end [:where(&)]:gap-2",
        props.class,
      ]}
    />
  );
}

function Title(props: ComponentProps<typeof DialogPrimitive.Title>) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      {...rest}
      class={["m-0 text-lg leading-none font-semibold", props.class]}
    />
  );
}

function Description(
  props: ComponentProps<typeof DialogPrimitive.Description>,
) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      {...rest}
      class={["m-0 text-sm text-muted-foreground", props.class]}
    />
  );
}

export const Dialog = {
  Root,
  Trigger,
  Popup,
  Header,
  Footer,
  Title,
  Description,
  Close,
};
