import type { ComponentExampleProps } from "../../components/ComponentExample";
import bootstrapMenuCssCode from "../../looks/bootstrap/components/menu.module.css?highlight";
import bootstrapMenuCode from "../../looks/bootstrap/components/menu.tsx?highlight";
import shadcnMenuCode from "../../looks/shadcn/components/menu.tsx?highlight";

import BootstrapExample from "./bootstrap/MenuExample";
import bootstrapExampleCode from "./bootstrap/MenuExample.tsx?highlight";
import CssExample from "./css/MenuExample";
import cssExampleCode from "./css/MenuExample.tsx?highlight";
import cssCode from "./css/menu.css?highlight";
import ShadcnExample from "./shadcn/MenuExample";
import shadcnExampleCode from "./shadcn/MenuExample.tsx?highlight";
import TailwindExample from "./tailwind/MenuExample";
import tailwindExampleCode from "./tailwind/MenuExample.tsx?highlight";

/** The Menu page's example, with plain CSS and with Tailwind CSS, and in the shadcn and Bootstrap looks. */
export const menuExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "MenuExample.tsx", code: cssExampleCode },
      { name: "menu.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "MenuExample.tsx", code: tailwindExampleCode }],
  },
  looks: {
    bootstrap: {
      render: BootstrapExample,
      files: [
        { name: "MenuExample.tsx", code: bootstrapExampleCode },
        { name: "menu.tsx", code: bootstrapMenuCode },
        { name: "menu.module.css", code: bootstrapMenuCssCode },
      ],
      page: "/bootstrap/menu",
    },
    shadcn: {
      render: ShadcnExample,
      files: [
        { name: "MenuExample.tsx", code: shadcnExampleCode },
        { name: "menu.tsx", code: shadcnMenuCode },
      ],
      page: "/shadcn/menu",
    },
  },
};
