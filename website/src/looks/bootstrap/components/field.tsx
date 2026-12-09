import { Field as FieldPrimitive } from "menhir/field";
import { Input } from "menhir/input";
import { type ComponentProps, omit } from "solid-js";

import styles from "./field.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/field
//
// Menhir's Field, styled as Bootstrap's form field. Its parts, props and
// data attributes: https://menhir-ui.com/docs/components/field
//
// <Field.Root name="email">
//   <Field.Label>Email</Field.Label>
//   <Field.Control type="email" required />
//   <Field.Description>We send the receipt here.</Field.Description>
//   <Field.Error match="valueMissing">Enter your email address.</Field.Error>
// </Field.Root>
//
// - Control is Menhir's Input, styled as Bootstrap's .form-control: it
//   takes `value` and `onValueChange` to be controlled. A `render` replaces
//   the Input and its class, so that another control keeps its own look:
//   `<Field.Control render={Switch.Root}><Switch.Thumb /></Field.Control>`
//   with the look's Switch.
// - The Field shows its error once it was touched: the Control's border
//   turns red under `[data-invalid]`, Bootstrap's .is-invalid, and the Error
//   is rendered only while it shows.
//
// A class passed to a part is added to its own. The Root's and the Input's
// width are set in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof FieldPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Root
      data-slot="field"
      {...rest}
      class={[styles.field, props.class]}
    />
  );
}

function Label(props: ComponentProps<typeof FieldPrimitive.Label>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      {...rest}
      class={[styles.label, props.class]}
    />
  );
}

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
      render={(p) => <Input.Root {...p} class={[styles.control, p.class]} />}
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
      class={[styles.description, props.class]}
    />
  );
}

function FieldError(props: ComponentProps<typeof FieldPrimitive.Error>) {
  const rest = omit(props, "class");
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      {...rest}
      class={[styles.error, props.class]}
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
