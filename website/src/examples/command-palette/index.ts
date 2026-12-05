import type { ComponentExampleProps } from "../../components/ComponentExample";

import CssExample from "./css/CommandPaletteExample";
import cssExampleCode from "./css/CommandPaletteExample.tsx?highlight";
import cssCode from "./css/command-palette.css?highlight";
import inlineCssCode from "./inline/inline.css?highlight";
import inlineCode from "./inline/CommandPaletteInline.tsx?highlight";
import loadingCssCode from "./loading/loading.css?highlight";
import loadingCode from "./loading/CommandPaletteLoading.tsx?highlight";
import pagesCssCode from "./pages/pages.css?highlight";
import pagesCode from "./pages/CommandPalettePages.tsx?highlight";
import shortcutCssCode from "./shortcut/shortcut.css?highlight";
import shortcutCode from "./shortcut/CommandPaletteShortcut.tsx?highlight";
import TailwindExample from "./tailwind/CommandPaletteExample";
import tailwindExampleCode from "./tailwind/CommandPaletteExample.tsx?highlight";

/** The Command Palette page's example, with plain CSS and with Tailwind CSS. */
export const commandPaletteExample: ComponentExampleProps = {
  css: {
    render: CssExample,
    files: [
      { name: "CommandPaletteExample.tsx", code: cssExampleCode },
      { name: "command-palette.css", code: cssCode },
    ],
  },
  tailwind: {
    render: TailwindExample,
    files: [{ name: "CommandPaletteExample.tsx", code: tailwindExampleCode }],
  },
};

/** The code of the Command Palette page's further sections, by their id. */
export const commandPaletteSectionCode = {
  shortcut: [shortcutCode, shortcutCssCode],
  pages: [pagesCode, pagesCssCode],
  loading: [loadingCode, loadingCssCode],
  inline: [inlineCode, inlineCssCode],
};
