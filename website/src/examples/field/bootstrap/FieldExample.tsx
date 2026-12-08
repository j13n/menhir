import { Field } from "menhir/field";

import button from "../../../looks/bootstrap/components/button.module.css";
import styles from "./field.module.css";

export default function FieldExample() {
  return (
    <form class={styles.form} onSubmit={(event) => event.preventDefault()}>
      <Field.Root name="email" class={styles.field}>
        <Field.Label class={styles.label}>Email</Field.Label>
        <Field.Control
          type="email"
          required
          placeholder="ada@example.com"
          class={styles.control}
        />
        <Field.Description class={styles.description}>
          We send the receipt here.
        </Field.Description>
        <Field.Error match="valueMissing" class={styles.error}>
          Enter your email address.
        </Field.Error>
        <Field.Error match="typeMismatch" class={styles.error}>
          Enter an email address, such as ada@example.com.
        </Field.Error>
      </Field.Root>
      <button type="submit" class={[button.button, button.primary]}>
        Pay
      </button>
    </form>
  );
}
