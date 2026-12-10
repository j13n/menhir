import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/badge
//
// A <span> in the look. Menhir has no Badge: a badge has no behaviour, state
// or role, so it is a styled element.
//
// <Badge>New</Badge>
// <Badge variant="outline">Beta</Badge>
//
// - variant: "primary" (by default), "secondary", "destructive" or
//   "outline".
// - badgeClass({ variant }) gives the classes, for an element that only
//   looks like a badge, such as a link, which takes the focus ring and the
//   hover with them.
// - An icon inside it is sized `size-3`. A count adds `tabular-nums`.
//
// A count that changes and is announced, a count on an icon button, and a
// colour that means something each need more than a <span>:
// https://menhir-ui.com/docs/badge
//
// A class passed to it is added to its own. Its width, gap and padding are
// set in `[:where(&)]`, which a passed class such as `h-5 min-w-5 px-1 py-0`
// overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const base =
  "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-medium whitespace-nowrap transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none [&>svg]:pointer-events-none [&>svg]:size-3 [:where(&)]:w-fit [:where(&)]:gap-1 [:where(&)]:px-2 [:where(&)]:py-0.5";

export const badgeVariants = {
  primary:
    "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
  destructive:
    "border-transparent bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90",
  outline:
    "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
};

export type BadgeVariant = keyof typeof badgeVariants;

/** The classes of a badge of this variant. */
export function badgeClass(options: { variant?: BadgeVariant } = {}) {
  return [base, badgeVariants[options.variant ?? "primary"]];
}

export type BadgeProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

export function Badge(props: BadgeProps) {
  const rest = omit(props, "variant", "class");
  return (
    <span
      data-slot="badge"
      {...rest}
      class={[badgeClass({ variant: props.variant }), props.class]}
    />
  );
}
