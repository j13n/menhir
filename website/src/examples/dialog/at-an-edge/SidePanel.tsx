import { Dialog } from "menhir/dialog";

import "./side-panel.css";

// A Dialog at the inline end of the screen: the drawer's look, without its
// swipe. Escape, a press on the backdrop and Close still close it.
export default function SidePanel() {
  return (
    <Dialog.Root>
      <Dialog.Trigger>Menu</Dialog.Trigger>
      <Dialog.Popup class="side-panel">
        <Dialog.Title>Menu</Dialog.Title>
        <Dialog.Description>Your account and settings.</Dialog.Description>
        <Dialog.Close>Close</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
