import { Drawer } from "@kobalte/core/drawer";

export default function DrawerDemo() {
  return (
    <Drawer>
      <Drawer.Trigger>Open drawer</Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay class="backdrop" />
        <Drawer.Content class="drawer">
          <Drawer.Title>Filters</Drawer.Title>
          <Drawer.Description>
            Drag this sheet down to close it.
          </Drawer.Description>
          <Drawer.CloseButton>Close</Drawer.CloseButton>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer>
  );
}
