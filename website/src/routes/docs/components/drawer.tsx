import drawerSize from "virtual:menhir-sizes/drawer";

import { drawerDoc } from "../../../componentDocs/drawer";
import ComponentPage from "../../../components/ComponentPage";
import { drawerExample, drawerSectionCode } from "../../../examples/drawer";

export default function DrawerPage() {
  return (
    <ComponentPage
      {...drawerDoc}
      size={drawerSize}
      example={drawerExample}
      sectionCode={drawerSectionCode}
    />
  );
}
