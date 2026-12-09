import { Button } from "../../../looks/shadcn/components/button";
import { Field } from "../../../looks/shadcn/components/field";

export default function FieldExample() {
  return (
    <form
      class="flex w-80 max-w-full flex-col items-start gap-6"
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
