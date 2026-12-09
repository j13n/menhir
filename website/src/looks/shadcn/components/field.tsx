import { Field as FieldPrimitive } from "menhir/field";
import { Input } from "menhir/input";
import { type ComponentProps, omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/field
//
// Menhir's Field, styled. Its parts, props and data attributes:
// https://menhir-ui.com/docs/components/field
//
// <Field.Root name="email">
//   <Field.Label>Email</Field.Label>
//   <Field.Control type="email" required />
//   <Field.Description>We send the receipt here.</Field.Description>
//   <Field.Error match="valueMissing">Enter your email address.</Field.Error>
// </Field.Root>
//
// - Control is Menhir's Input, styled as shadcn/ui's Input: it takes
//   `value` and `onValueChange` to be controlled. A `render` replaces the
//   Input and its classes, so that another control keeps its own look:
//   `<Field.Control render={Switch.Root}><Switch.Thumb /></Field.Control>`
//   with the look's Switch.
// - The Field shows its error once it was touched: the Label and the
//   Control turn red under `data-invalid`, and the Error is rendered only
//   while it shows.
//
// A class passed to a part is added to its own. The Root's width and gap,
// and the Input's width, height and padding, are set in `[:where(&)]`,
// which a passed class such as `max-w-xs` overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof FieldPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Root
      data-slot="field"
      {...rest}
      class={[
        "flex flex-col [:where(&)]:w-full [:where(&)]:gap-3",
        props.class,
      ]}
    />
  );
}

function Label(props: ComponentProps<typeof FieldPrimitive.Label>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      {...rest}
      class={[
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:text-destructive",
        props.class,
      ]}
    />
  );
}

/** The classes of the Control, the look's text field. */
const controlClasses = [
  "min-w-0 rounded-md border border-input bg-transparent text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground md:text-sm dark:bg-input/30 motion-reduce:transition-none [:where(&)]:h-9 [:where(&)]:w-full [:where(&)]:px-3 [:where(&)]:py-1",
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40",
];

function Control(
  props: ComponentProps<typeof FieldPrimitive.Control> &
    Pick<
      ComponentProps<typeof Input.Root>,
      "value" | "defaultValue" | "onValueChange"
    >,
) {
  return (
    <FieldPrimitive.Control
      data-slot="field-control"
      render={(p) => <Input.Root {...p} class={[controlClasses, p.class]} />}
      {...props}
    />
  );
}

function Description(props: ComponentProps<typeof FieldPrimitive.Description>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      {...rest}
      class={["m-0 text-sm leading-normal text-muted-foreground", props.class]}
    />
  );
}

function FieldError(props: ComponentProps<typeof FieldPrimitive.Error>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      {...rest}
      class={["m-0 text-sm text-destructive", props.class]}
    />
  );
}

export const Field = {
  Root,
  Label,
  Control,
  Description,
  Error: FieldError,
};
