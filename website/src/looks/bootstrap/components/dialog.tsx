import type { JSX } from "@solidjs/web";
import { Dialog as DialogPrimitive } from "menhir/dialog";
import { type ComponentProps, omit, Show } from "solid-js";

import { Button, type ButtonSize, type ButtonVariant } from "./button";
import button from "./button.module.css";
import styles from "./dialog.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/dialog
//
// Menhir's Dialog, styled as Bootstrap's modal. Its parts, props and keyboard
// behaviour: https://menhir-ui.com/docs/components/dialog
//
// <Dialog.Root>
//   <Dialog.Trigger>Edit profile</Dialog.Trigger>
//   <Dialog.Popup>
//     <Dialog.Header>
//       <Dialog.Title>Edit profile</Dialog.Title>
//     </Dialog.Header>
//     <Dialog.Body>
//       <Dialog.Description>Your name is shown on your posts.</Dialog.Description>
//       …
//     </Dialog.Body>
//     <Dialog.Footer>
//       <Dialog.Close>Cancel</Dialog.Close>
//       <Dialog.Close variant="primary">Save</Dialog.Close>
//     </Dialog.Footer>
//   </Dialog.Popup>
// </Dialog.Root>
//
// - Trigger and Close render through the look's Button, and take its
//   variant and size: "secondary" when none is given. A footer's action that
//   does not close the dialog, such as a form's submit button, is a Button.
// - Popup adds a close button in its corner, after its children, so that
//   opening focuses the first field. Its name, "Close", is the visually
//   hidden <span> below; showCloseButton={false} leaves it out.
//
// A class passed to a part is added to its own. The Popup's width and margin
// are set in `:where()`, which a passed class overrides.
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
  props: ButtonPartProps<ComponentProps<typeof DialogPrimitive.Close>>,
) {
  const rest = omit(props, "variant", "size");
  return (
    <DialogPrimitive.Close
      data-slot="dialog-close"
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
      class={[styles.popup, props.class]}
    >
      {props.children}
      <Show when={props.showCloseButton ?? true}>
        {/* A modal <dialog> is position: fixed, which positions the button
            against it. */}
        <DialogPrimitive.Close
          data-slot="dialog-corner-close"
          class={[button.close, styles.cornerClose]}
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
            <path d="M2 2l12 12M14 2 2 14" />
          </svg>
          <span class={button.visuallyHidden}>Close</span>
        </DialogPrimitive.Close>
      </Show>
    </DialogPrimitive.Popup>
  );
}

/** A part of the Popup that is a plain <div>: its header, body or footer. */
function section(slot: string, className: string) {
  return (props: JSX.HTMLAttributes<HTMLDivElement>) => {
    const rest = omit(props, "class");
    return <div data-slot={slot} {...rest} class={[className, props.class]} />;
  };
}

const Header = section("dialog-header", styles.header);
const Body = section("dialog-body", styles.body);
const Footer = section("dialog-footer", styles.footer);

function Title(props: ComponentProps<typeof DialogPrimitive.Title>) {
  const rest = omit(props, "class");
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      {...rest}
      class={[styles.title, props.class]}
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
      class={[styles.description, props.class]}
    />
  );
}

export const Dialog = {
  Root,
  Trigger,
  Popup,
  Header,
  Body,
  Footer,
  Title,
  Description,
  Close,
};
