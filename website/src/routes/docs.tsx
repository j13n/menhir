import type { ParentProps } from "solid-js";

import DocsSidebar from "../components/DocsSidebar";
import SidebarLayout from "../components/SidebarLayout";

/** The layout for every page in `docs/`: the docs navigation beside the page. */
export default function DocsLayout(props: ParentProps) {
  return (
    <SidebarLayout menuLabel="Docs menu" sidebar={<DocsSidebar />}>
      {props.children}
    </SidebarLayout>
  );
}
