import type { ComponentExampleProps } from "../../components/ComponentExample";
import bootstrapPromptInputCssCode from "../../looks/bootstrap/components/prompt-input.module.css?highlight";
import bootstrapPromptInputCode from "../../looks/bootstrap/components/prompt-input.tsx?highlight";
import shadcnPromptInputCode from "../../looks/shadcn/components/prompt-input.tsx?highlight";

import attachmentsCode from "./attachments/PromptInputAttachments.tsx?highlight";
import BootstrapExample from "./bootstrap/PromptInputExample";
import bootstrapExampleCode from "./bootstrap/PromptInputExample.tsx?highlight";
import bootstrapChatCode from "./bootstrap/chat.module.css?highlight";
import CssExample from "./css/PromptInputExample";
import cssExampleCode from "./css/PromptInputExample.tsx?highlight";
import cssCode from "./css/prompt-input.css?highlight";
import dictationCode from "./dictation/PromptInputDictation.tsx?highlight";
import modelPickerCode from "./model-picker/PromptInputModelPicker.tsx?highlight";
import ShadcnExample from "./shadcn/PromptInputExample";
import shadcnExampleCode from "./shadcn/PromptInputExample.tsx?highlight";
import TailwindExample from "./tailwind/PromptInputExample";
import tailwindExampleCode from "./tailwind/PromptInputExample.tsx?highlight";

/** The Prompt Input page's example, with plain CSS and with Tailwind CSS, and in the shadcn and Bootstrap looks. */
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
  looks: {
    bootstrap: {
      render: BootstrapExample,
      files: [
        { name: "PromptInputExample.tsx", code: bootstrapExampleCode },
        { name: "chat.module.css", code: bootstrapChatCode },
        { name: "prompt-input.tsx", code: bootstrapPromptInputCode },
        { name: "prompt-input.module.css", code: bootstrapPromptInputCssCode },
      ],
      page: "/bootstrap/prompt-input",
    },
    shadcn: {
      render: ShadcnExample,
      files: [
        { name: "PromptInputExample.tsx", code: shadcnExampleCode },
        { name: "prompt-input.tsx", code: shadcnPromptInputCode },
      ],
      page: "/shadcn/prompt-input",
    },
  },
};

/** The code of the Prompt Input page's further sections, by their id. */
export const promptInputSectionCode = {
  attachments: attachmentsCode,
  "model-picker": modelPickerCode,
  dictation: dictationCode,
};
