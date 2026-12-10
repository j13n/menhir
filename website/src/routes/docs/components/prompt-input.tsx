import promptInputSize from "virtual:menhir-sizes/prompt-input";

import { promptInputDoc } from "../../../componentDocs/prompt-input";
import ComponentPage from "../../../components/ComponentPage";
import {
  promptInputExample,
  promptInputSectionCode,
} from "../../../examples/prompt-input";

export default function PromptInputPage() {
  return (
    <ComponentPage
      {...promptInputDoc}
      size={promptInputSize}
      example={promptInputExample}
      sectionCode={promptInputSectionCode}
    />
  );
}
