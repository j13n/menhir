import type { ParentProps } from "solid-js";

import LookSidebar from "../components/LookSidebar";
import SidebarLayout from "../components/SidebarLayout";

/** The layout for the shadcn look's pages: its navigation beside the page. */
export default function ShadcnLayout(props: ParentProps) {
  return (
    <SidebarLayout
      menuLabel="shadcn menu"
      sidebar={<LookSidebar look="shadcn" />}
    >
      {props.children}
    </SidebarLayout>
  );
}
