import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/button
//
// A <button> in the look. Menhir has no Button: a part that opens something,
// such as a Dialog's Trigger, renders through this one:
//
// <Button>Save</Button>
// <Button variant="outline" size="sm">Cancel</Button>
// <Dialog.Trigger render={(p) => <Button {...p} variant="outline" />}>
//   Edit profile
// </Dialog.Trigger>
//
// - variant: "primary" (the main action, by default), "outline" (a popup's
//   Trigger, a Cancel), "secondary", "ghost", or "destructive" (the button
//   that carries out a deletion).
// - size: "default", "sm", "lg", or "icon" for a button with only an icon,
//   whose name is an aria-label or a <span class="sr-only">; "icon-sm" and
//   "icon-xs" are smaller ones, such as a prompt field's buttons.
// - buttonClass({ variant, size }) gives the classes, for an element that
//   only looks like a button, such as a link.
//
// A class passed to it is added to its own. Its size, padding, gap and
// radius are set in `[:where(&)]`, which a passed class such as `h-10 px-6`
// or `rounded-full` overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const base =
  "inline-flex shrink-0 items-center justify-center text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [:where(&)]:rounded-md";

export const buttonVariants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline:
    "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60",
};

export const buttonSizes = {
  default:
    "[:where(&)]:h-9 [:where(&)]:gap-2 [:where(&)]:px-4 [:where(&)]:py-2",
  sm: "[:where(&)]:h-8 [:where(&)]:gap-1.5 [:where(&)]:px-3",
  lg: "[:where(&)]:h-10 [:where(&)]:gap-2 [:where(&)]:px-6",
  icon: "[:where(&)]:size-9 [:where(&)]:gap-2",
  "icon-sm": "[:where(&)]:size-8 [:where(&)]:gap-2",
  "icon-xs": "[:where(&)]:size-6 [:where(&)]:gap-1",
};

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

/** The classes of a button of this variant and size. */
export function buttonClass(
  options: { variant?: ButtonVariant; size?: ButtonSize } = {},
) {
  return [
    base,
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
