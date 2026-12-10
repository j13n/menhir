import { Menu } from "../../../looks/bootstrap/components/menu";

export default function MenuExample() {
  return (
    <Menu.Root>
      <Menu.Trigger>Edit</Menu.Trigger>
      <Menu.Popup>
        <Menu.Item>Cut</Menu.Item>
        <Menu.Item>Copy</Menu.Item>
        <Menu.Item disabled>Paste</Menu.Item>
        <Menu.Separator />
        <Menu.CheckboxItem defaultChecked>Word wrap</Menu.CheckboxItem>
        <Menu.Separator />
        <Menu.RadioGroup defaultValue="comfortable">
          <Menu.GroupLabel>Line spacing</Menu.GroupLabel>
          <Menu.RadioItem value="compact">Compact</Menu.RadioItem>
          <Menu.RadioItem value="comfortable">Comfortable</Menu.RadioItem>
        </Menu.RadioGroup>
        <Menu.Separator />
        <Menu.Submenu>
          <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
          <Menu.Popup>
            <Menu.Item>Email</Menu.Item>
            <Menu.Item>Messages</Menu.Item>
          </Menu.Popup>
        </Menu.Submenu>
      </Menu.Popup>
    </Menu.Root>
  );
}
