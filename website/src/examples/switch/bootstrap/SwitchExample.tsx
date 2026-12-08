import { Switch } from "../../../looks/bootstrap/components/switch";

export default function SwitchExample() {
  return (
    <label
      style={{
        display: "inline-flex",
        "align-items": "center",
        gap: "0.5em",
      }}
    >
      <Switch.Root name="wifi" defaultChecked>
        <Switch.Thumb />
      </Switch.Root>
      Wi-Fi
    </label>
  );
}
