import type { ComponentExampleProps } from "../../components/ComponentExample";

import attachmentsCode from "./attachments/PromptInputAttachments.tsx?highlight";
import CssExample from "./css/PromptInputExample";
import cssExampleCode from "./css/PromptInputExample.tsx?highlight";
import cssCode from "./css/prompt-input.css?highlight";
import dictationCode from "./dictation/PromptInputDictation.tsx?highlight";
import modelPickerCode from "./model-picker/PromptInputModelPicker.tsx?highlight";
import TailwindExample from "./tailwind/PromptInputExample";
import tailwindExampleCode from "./tailwind/PromptInputExample.tsx?highlight";

/** The Prompt Input page's example, with plain CSS and with Tailwind CSS. */
export const promptInputExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "PromptInputExample.tsx", code: cssExampleCode },
      { name: "prompt-input.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "PromptInputExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the Prompt Input page's further sections, by their id. */
export const promptInputSectionCode = {
  attachments: attachmentsCode,
  "model-picker": modelPickerCode,
  dictation: dictationCode,
};
