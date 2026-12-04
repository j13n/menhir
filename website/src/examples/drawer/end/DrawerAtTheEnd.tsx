import { Drawer } from "menhir/drawer";

import "./end.css";

// At the end edge: the right in a left-to-right page, the left in a
// right-to-left one, as dir="rtl" shows. Logical properties place it, and
// the swipe takes the side from the Popup's own direction.
export default function DrawerAtTheEnd() {
  return (
    <div dir="rtl" lang="ar">
      <Drawer.Root>
        <Drawer.Trigger>القائمة</Drawer.Trigger>
        <Drawer.Popup side="end" class="drawer-end">
          <Drawer.Title>القائمة</Drawer.Title>
          <Drawer.Description>اسحب نحو الحافة للإغلاق.</Drawer.Description>
          <Drawer.Close>إغلاق</Drawer.Close>
        </Drawer.Popup>
      </Drawer.Root>
    </div>
  );
}
