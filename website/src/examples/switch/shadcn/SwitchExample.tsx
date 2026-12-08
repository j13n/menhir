import { Switch } from "../../../looks/shadcn/components/switch";

export default function SwitchExample() {
  return (
    <label class="flex items-center gap-2 text-sm leading-none font-medium select-none">
      <Switch.Root name="wifi" defaultChecked>
        <Switch.Thumb />
      </Switch.Root>
      Wi-Fi
    </label>
  );
}
