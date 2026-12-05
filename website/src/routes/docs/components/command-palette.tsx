import commandPaletteSize from "virtual:menhir-sizes/command-palette";

import { commandPaletteDoc } from "../../../componentDocs/command-palette";
import ComponentPage from "../../../components/ComponentPage";
import {
  commandPaletteExample,
  commandPaletteSectionCode,
} from "../../../examples/command-palette";

export default function CommandPalettePage() {
  return (
    <ComponentPage
      {...commandPaletteDoc}
      size={commandPaletteSize}
      example={commandPaletteExample}
      sectionCode={commandPaletteSectionCode}
    />
  );
}
