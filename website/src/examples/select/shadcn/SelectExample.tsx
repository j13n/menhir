import { Field } from "../../../looks/shadcn/components/field";
import { Select } from "../../../looks/shadcn/components/select";

export default function SelectExample() {
  return (
    <Field.Root class="w-48">
      <Field.Label>Fruit</Field.Label>
      <Select.Root name="fruit" defaultValue="apple">
        <Field.Control render={Select.Trigger}>
          <Select.Value placeholder="Pick a fruit" />
        </Field.Control>
        <Select.Popup>
          <Select.Item value="apple">Apple</Select.Item>
          <Select.Item value="banana">Banana</Select.Item>
          <Select.Item value="cherry" disabled>
            Cherry
          </Select.Item>
          <Select.Separator />
          <Select.Group>
            <Select.GroupLabel>Citrus</Select.GroupLabel>
            <Select.Item value="lemon">Lemon</Select.Item>
            <Select.Item value="orange">Orange</Select.Item>
          </Select.Group>
        </Select.Popup>
      </Select.Root>
    </Field.Root>
  );
}
