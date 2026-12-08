import type { ParentProps } from "solid-js";

import LookSidebar from "../components/LookSidebar";
import SidebarLayout from "../components/SidebarLayout";

/** The layout for the Bootstrap look's pages: its navigation beside the page. */
export default function BootstrapLayout(props: ParentProps) {
  return (
    <SidebarLayout
      menuLabel="Bootstrap menu"
      sidebar={<LookSidebar look="bootstrap" />}
    >
      {props.children}
    </SidebarLayout>
  );
}
