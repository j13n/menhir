import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import styles from "./button.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/button
//
// A <button> in the look. Menhir has no Button: a part that opens something,
// such as a Dialog's Trigger, renders through this one:
//
// <Button>Save</Button>
// <Button variant="secondary" size="sm">Cancel</Button>
// <Dialog.Trigger render={(p) => <Button {...p} variant="secondary" />}>
//   Edit profile
// </Dialog.Trigger>
//
// - variant: "primary" (the main action, by default), "secondary" (a popup's
//   Trigger, a Cancel), "outline" (a quiet action: a toolbar's button, a
//   popover's Close), or "danger" (the button that carries out a deletion).
// - size: "default", "sm" or "lg".
// - buttonClass({ variant, size }) gives the classes, for an element that
//   only looks like a button, such as a link.
//
// A class passed to it is added to its own. Its padding, radius and font are
// set in `:where()`, which a passed class overrides. button.module.css also
// has `close`, the icon button in a dialog's or a toast's corner, and
// `visuallyHidden`, for a name only assistive technology reads.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

export const buttonVariants = {
  primary: styles.primary,
  secondary: styles.secondary,
  outline: styles.outline,
  danger: styles.danger,
};

export const buttonSizes = {
  default: undefined,
  sm: styles.small,
  lg: styles.large,
};

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

/** The classes of a button of this variant and size. */
export function buttonClass(
  options: { variant?: ButtonVariant; size?: ButtonSize } = {},
) {
  return [
    styles.button,
    buttonVariants[options.variant ?? "primary"],
    buttonSizes[options.size ?? "default"],
  ];
}

export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button(props: ButtonProps) {
  const rest = omit(props, "variant", "size", "class");
  return (
    <button
      type="button"
      data-slot="button"
      {...rest}
      class={[
        buttonClass({ variant: props.variant, size: props.size }),
        props.class,
      ]}
    />
  );
}
