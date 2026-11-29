import type { ComponentExampleProps } from "../../components/ComponentExample";

import BootstrapExample from "./bootstrap/FieldExample";
import bootstrapExampleCode from "./bootstrap/FieldExample.tsx?highlight";
import bootstrapCssCode from "./bootstrap/field.module.css?highlight";
import CssExample from "./css/FieldExample";
import cssExampleCode from "./css/FieldExample.tsx?highlight";
import cssCode from "./css/field.css?highlight";
import fieldsetCode from "./fieldset/FieldsetGroup.tsx?highlight";
import ShadcnExample from "./shadcn/FieldExample";
import shadcnExampleCode from "./shadcn/FieldExample.tsx?highlight";
import TailwindExample from "./tailwind/FieldExample";
import tailwindExampleCode from "./tailwind/FieldExample.tsx?highlight";

/** The Field page's example, with plain CSS and with Tailwind CSS, and in the shadcn and Bootstrap looks. */
export const fieldExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "FieldExample.tsx", code: cssExampleCode },
      { name: "field.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "FieldExample.tsx", code: tailwindExampleCode }],
  },
  looks: {
    bootstrap: {
      render: BootstrapExample,
      files: [
        { name: "FieldExample.tsx", code: bootstrapExampleCode },
        { name: "field.module.css", code: bootstrapCssCode },
      ],
    },
    shadcn: {
      render: ShadcnExample,
      files: [{ name: "FieldExample.tsx", code: shadcnExampleCode }],
    },
  },
};

/** The code of the Field page's further sections, by their id. */
export const fieldSectionCode = {
  fieldset: fieldsetCode,
};
