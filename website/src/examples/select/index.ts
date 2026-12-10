import type { ComponentExampleProps } from "../../components/ComponentExample";
import bootstrapSelectCssCode from "../../looks/bootstrap/components/select.module.css?highlight";
import bootstrapSelectCode from "../../looks/bootstrap/components/select.tsx?highlight";
import shadcnSelectCode from "../../looks/shadcn/components/select.tsx?highlight";

import BootstrapExample from "./bootstrap/SelectExample";
import bootstrapExampleCode from "./bootstrap/SelectExample.tsx?highlight";
import CssExample from "./css/SelectExample";
import cssExampleCode from "./css/SelectExample.tsx?highlight";
import cssCode from "./css/select.css?highlight";
import ShadcnExample from "./shadcn/SelectExample";
import shadcnExampleCode from "./shadcn/SelectExample.tsx?highlight";
import TailwindExample from "./tailwind/SelectExample";
import tailwindExampleCode from "./tailwind/SelectExample.tsx?highlight";

/** The Select page's example, with plain CSS and with Tailwind CSS, and in the shadcn and Bootstrap looks. */
export const selectExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "SelectExample.tsx", code: cssExampleCode },
      { name: "select.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "SelectExample.tsx", code: tailwindExampleCode }],
  },
  looks: {
    bootstrap: {
      render: BootstrapExample,
      files: [
        { name: "SelectExample.tsx", code: bootstrapExampleCode },
        { name: "select.tsx", code: bootstrapSelectCode },
        { name: "select.module.css", code: bootstrapSelectCssCode },
      ],
      page: "/bootstrap/select",
    },
    shadcn: {
      render: ShadcnExample,
      files: [
        { name: "SelectExample.tsx", code: shadcnExampleCode },
        { name: "select.tsx", code: shadcnSelectCode },
      ],
      page: "/shadcn/select",
    },
  },
};
