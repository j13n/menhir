import { Button } from "../../../looks/bootstrap/components/button";
import { Field } from "../../../looks/bootstrap/components/field";

export default function FieldExample() {
  return (
    <form
      style={{
        display: "flex",
        "flex-direction": "column",
        "align-items": "flex-start",
        gap: "var(--spacer-3)",
        width: "20rem",
        "max-width": "100%",
      }}
      onSubmit={(event) => event.preventDefault()}
    >
      <Field.Root name="email">
        <Field.Label>Email</Field.Label>
        <Field.Control type="email" required placeholder="ada@example.com" />
        <Field.Description>We send the receipt here.</Field.Description>
        <Field.Error match="valueMissing">
          Enter your email address.
        </Field.Error>
        <Field.Error match="typeMismatch">
          Enter an email address, such as ada@example.com.
        </Field.Error>
      </Field.Root>
      <Button type="submit">Pay</Button>
    </form>
  );
}
