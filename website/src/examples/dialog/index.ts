import type { ComponentExampleProps } from "../../components/ComponentExample";
import bootstrapDialogCssCode from "../../looks/bootstrap/components/dialog.module.css?highlight";
import bootstrapDialogCode from "../../looks/bootstrap/components/dialog.tsx?highlight";
import shadcnDialogCode from "../../looks/shadcn/components/dialog.tsx?highlight";

import BootstrapExample from "./bootstrap/DialogExample";
import bootstrapExampleCode from "./bootstrap/DialogExample.tsx?highlight";
import bootstrapNameFieldCode from "./bootstrap/name-field.module.css?highlight";
import sidePanelCssCode from "./at-an-edge/side-panel.css?highlight";
import sidePanelCode from "./at-an-edge/SidePanel.tsx?highlight";
import CssExample from "./css/DialogExample";
import cssExampleCode from "./css/DialogExample.tsx?highlight";
import cssCode from "./css/dialog.css?highlight";
import ShadcnExample from "./shadcn/DialogExample";
import shadcnExampleCode from "./shadcn/DialogExample.tsx?highlight";
import TailwindExample from "./tailwind/DialogExample";
import tailwindExampleCode from "./tailwind/DialogExample.tsx?highlight";

/** The Dialog page's example, with plain CSS and with Tailwind CSS, and in the shadcn and Bootstrap looks. */
export const dialogExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "DialogExample.tsx", code: cssExampleCode },
      { name: "dialog.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "DialogExample.tsx", code: tailwindExampleCode }],
  },
  looks: {
    bootstrap: {
      render: BootstrapExample,
      files: [
        { name: "DialogExample.tsx", code: bootstrapExampleCode },
        { name: "name-field.module.css", code: bootstrapNameFieldCode },
        { name: "dialog.tsx", code: bootstrapDialogCode },
        { name: "dialog.module.css", code: bootstrapDialogCssCode },
      ],
      page: "/bootstrap/dialog",
    },
    shadcn: {
      render: ShadcnExample,
      files: [
        { name: "DialogExample.tsx", code: shadcnExampleCode },
        { name: "dialog.tsx", code: shadcnDialogCode },
      ],
      page: "/shadcn/dialog",
    },
  },
};

/** The code of the Dialog page's further sections, by their id. */
export const dialogSectionCode = {
  "at-an-edge": [sidePanelCode, sidePanelCssCode],
};
