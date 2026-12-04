// Rendered on the server and hydrated in the test, so both sides get the
// same tree: a closed Drawer at the end, and one open by default at the
// bottom, which the server renders closed (src/dialog/README.md,
// "Decisions").
import { Drawer } from "../../src/drawer/index.ts";

const placed = {
  margin: "0",
  inset: "auto 0 0 0",
  width: "100%",
  "max-width": "none",
  height: "200px",
};

export default function DrawerFixture() {
  return (
    <>
      <Drawer.Root>
        <Drawer.Trigger>Menu</Drawer.Trigger>
        <Drawer.Popup data-testid="menu" side="end">
          <Drawer.Title>Menu</Drawer.Title>
          <Drawer.Close>Close</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
      <Drawer.Root defaultOpen>
        <Drawer.Popup data-testid="filters" style={placed}>
          <Drawer.Title>Filters</Drawer.Title>
          <Drawer.Description>Narrow the list down.</Drawer.Description>
          <Drawer.Close>Done</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
    </>
  );
}
