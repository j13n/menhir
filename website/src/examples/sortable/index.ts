import type { ComponentExampleProps } from "../../components/ComponentExample";

import CssExample from "./css/SortableExample";
import cssExampleCode from "./css/SortableExample.tsx?highlight";
import cssCode from "./css/sortable.css?highlight";
import inFormCode from "./in-a-form/SortableInForm.tsx?highlight";
import TailwindExample from "./tailwind/SortableExample";
import tailwindExampleCode from "./tailwind/SortableExample.tsx?highlight";

/** The Sortable page's example, with plain CSS and with Tailwind CSS. */
export const sortableExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "SortableExample.tsx", code: cssExampleCode },
      { name: "sortable.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "SortableExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the page's sections, by section id. */
export const sortableSectionCode = {
  "in-a-form": [inFormCode],
};
