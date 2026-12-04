import { Drawer } from "menhir/drawer";

import "./drawer.css";

export default function DrawerExample() {
  return (
    <Drawer.Root>
      <Drawer.Trigger class="drawer-button">Filters</Drawer.Trigger>
      <Drawer.Popup class="drawer-popup">
        {/* A sign that it can be swiped: nothing to read out. */}
        <div class="drawer-handle" aria-hidden="true" />
        <Drawer.Title class="drawer-title">Filters</Drawer.Title>
        <Drawer.Description class="drawer-description">
          Swipe down, or press Done, to close.
        </Drawer.Description>
        <label class="drawer-option">
          <input type="checkbox" name="in-stock" checked /> In stock
        </label>
        <label class="drawer-option">
          <input type="checkbox" name="on-sale" /> On sale
        </label>
        {/* A visible way to close, so the swipe is never the only one. */}
        <Drawer.Close class="drawer-button drawer-done">Done</Drawer.Close>
      </Drawer.Popup>
    </Drawer.Root>
  );
}
