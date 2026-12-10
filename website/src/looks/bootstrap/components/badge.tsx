import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

import styles from "./badge.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/badge
//
// A <span> in the look. Menhir has no Badge: a badge has no behaviour, state
// or role, so it is a styled element.
//
// <Badge>New</Badge>
// <Badge variant="success" pill>Paid</Badge>
// <Badge corner pill aria-hidden="true">3</Badge>
//
// - variant: "primary" (by default), "secondary", "success" or "danger".
// - pill: rounded ends.
// - corner: on the top right corner of the element around it, for a count on
//   an icon button that is `position: relative`.
// - badgeClass({ variant, pill, corner }) gives the classes, for an element
//   that only looks like a badge, such as a link, which takes the focus ring
//   with them.
// - It takes its size from the text around it. A count adds
//   `font-variant-numeric: tabular-nums`.
//
// A count that changes and is announced, a count on an icon button, and a
// colour that means something each need more than a <span>:
// https://menhir-ui.com/docs/badge
//
// A class passed to it is added to its own. Its padding, radius and font
// size are set in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

export const badgeVariants = {
  primary: styles.primary,
  secondary: styles.secondary,
  success: styles.success,
  danger: styles.danger,
};

export type BadgeVariant = keyof typeof badgeVariants;

export type BadgeOptions = {
  variant?: BadgeVariant;
  pill?: boolean;
  corner?: boolean;
};

/**
 * The classes of a badge of this variant, a pill if `pill` is set, and on
 * the corner of the element around it if `corner` is.
 */
export function badgeClass(options: BadgeOptions = {}) {
  return [
    styles.badge,
    badgeVariants[options.variant ?? "primary"],
    options.pill ? styles.pill : undefined,
    options.corner ? styles.corner : undefined,
  ];
}

export type BadgeProps = JSX.HTMLAttributes<HTMLSpanElement> & BadgeOptions;

export function Badge(props: BadgeProps) {
  const rest = omit(props, "variant", "pill", "corner", "class");
  return (
    <span
      data-slot="badge"
      {...rest}
      class={[
        badgeClass({
          variant: props.variant,
          pill: props.pill,
          corner: props.corner,
        }),
        props.class,
      ]}
    />
  );
}
