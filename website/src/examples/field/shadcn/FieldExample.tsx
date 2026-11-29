import { Field } from "menhir/field";

export default function FieldExample() {
  return (
    <form
      class="flex w-80 max-w-full flex-col items-start gap-6"
      onSubmit={(event) => event.preventDefault()}
    >
      <Field.Root name="email" class="flex w-full flex-col gap-3">
        <Field.Label class="flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:text-destructive">
          Email
        </Field.Label>
        <Field.Control
          type="email"
          required
          placeholder="ada@example.com"
          class="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:border-destructive data-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:data-invalid:ring-destructive/40 motion-reduce:transition-none"
        />
        <Field.Description class="m-0 text-sm leading-normal text-muted-foreground">
          We send the receipt here.
        </Field.Description>
        <Field.Error match="valueMissing" class="m-0 text-sm text-destructive">
          Enter your email address.
        </Field.Error>
        <Field.Error match="typeMismatch" class="m-0 text-sm text-destructive">
          Enter an email address, such as ada@example.com.
        </Field.Error>
      </Field.Root>
      <button
        type="submit"
        class="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none hover:bg-primary/90 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
      >
        Pay
      </button>
    </form>
  );
}
