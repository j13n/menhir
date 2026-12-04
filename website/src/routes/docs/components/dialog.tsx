import dialogSize from "virtual:menhir-sizes/dialog";

import { dialogDoc } from "../../../componentDocs/dialog";
import ComponentPage from "../../../components/ComponentPage";
import { dialogExample, dialogSectionCode } from "../../../examples/dialog";

export default function DialogPage() {
  return (
    <ComponentPage
      {...dialogDoc}
      size={dialogSize}
      example={dialogExample}
      sectionCode={dialogSectionCode}
    />
  );
}
