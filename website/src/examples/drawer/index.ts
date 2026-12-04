import type { ComponentExampleProps } from "../../components/ComponentExample";

import CssExample from "./css/DrawerExample";
import cssExampleCode from "./css/DrawerExample.tsx?highlight";
import cssCode from "./css/drawer.css?highlight";
import endCssCode from "./end/end.css?highlight";
import endCode from "./end/DrawerAtTheEnd.tsx?highlight";
import TailwindExample from "./tailwind/DrawerExample";
import tailwindExampleCode from "./tailwind/DrawerExample.tsx?highlight";

/** The Drawer page's example, with plain CSS and with Tailwind CSS. */
export const drawerExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "DrawerExample.tsx", code: cssExampleCode },
      { name: "drawer.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "DrawerExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the Drawer page's further sections, by their id. */
export const drawerSectionCode = {
  end: [endCode, endCssCode],
};
