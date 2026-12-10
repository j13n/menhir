import { Field } from "../../../looks/bootstrap/components/field";
import { Select } from "../../../looks/bootstrap/components/select";

export default function SelectExample() {
  return (
    <Field.Root style={{ width: "15rem", "max-width": "100%" }}>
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
