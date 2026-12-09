// Plain functions of the look components' files: each one's page as
// Markdown, for agents, and its registry item, for the shadcn CLI
// (docs/adr/0009-looks-on-the-website.md). vite-plugin-looks.ts reads the
// files and serves what these make.

import type { CodeFile } from "./componentDocs/types";
import type { Look } from "./looks";
import { appImports, lookComponentImports } from "./looks/appImports";
import {
  type LookComponent,
  lookMarkdownPath,
  lookPath,
  registryPath,
} from "./looks/components";
import { siteUrl } from "./site";

/** What a look component is made of, read from its files. */
export type LookComponentFiles = {
  /** Its TSX, and its CSS module if it has one. */
  files: CodeFile[];
  /** Its example's files: its TSX, then any stylesheet it has of its own. */
  usage: CodeFile[];
  /** The look's components its files import, such as the Button a Trigger renders through. */
  imports: LookComponent[];
};

/** The command that installs a registry item. */
export const shadcnAdd = (url: string) => `npx shadcn@latest add ${url}`;

/** The look's setup, once per app, as its page says it. */
const setup: Record<string, string> = {
  shadcn: `The components use the token names of shadcn/ui's theme (\`bg-primary\`, \`ring-ring/50\`), so an app that has that theme needs nothing more. Without one, install the look's tokens with \`${shadcnAdd(`${siteUrl}${registryPath("shadcn", "tokens")}`)}\`, import \`tokens.css\` after Tailwind, put \`data-look="shadcn"\` on \`<html>\` and \`class="bg-background text-foreground"\` on \`<body>\`. The tokens follow the CSS \`color-scheme\`, and its \`dark:\` classes need Tailwind's \`dark\` variant on the same condition: with Menhir's color-scheme utility, \`@custom-variant dark (&:where([data-color-scheme="dark"], [data-color-scheme="dark"] *)); :root { color-scheme: light; } :root[data-color-scheme="dark"] { color-scheme: dark; }\`, light included, which a build for browsers without \`light-dark()\` needs.`,
  bootstrap: `The components read Bootstrap's variables (\`--bs-primary\`, \`--bs-border-radius\`) from the look's tokens, which installing a component brings as \`tokens.css\`; to install them alone, \`${shadcnAdd(`${siteUrl}${registryPath("bootstrap", "tokens")}`)}\`. Import \`tokens.css\` from the app's main stylesheet and put \`data-look="bootstrap"\` on \`<html>\`. Each component imports its CSS module, which Vite supports with no setup. The tokens follow the CSS \`color-scheme\`: with Menhir's color-scheme utility, \`:root { color-scheme: light; } :root[data-color-scheme="dark"] { color-scheme: dark; }\`, light included, which a build for browsers without \`light-dark()\` needs; without the utility, \`:root { color-scheme: light dark; }\`.`,
};

/** A look component's page as Markdown, for agents. */
export function lookComponentMarkdown(
  look: Look,
  component: LookComponent,
  sources: LookComponentFiles,
): string {
  const item = `${siteUrl}${registryPath(look.name, component.slug)}`;
  const blocks = [
    `# ${component.name} in the ${look.label} look`,
    component.styles
      ? `${component.summary} It is Menhir's ${component.name}, styled: its parts, props and keyboard behaviour are in [${component.name}](${siteUrl}/docs/components/${component.slug}.md).`
      : component.summary,
    `> To add it to a project, run the command below in it, or write its files into the project's components folder (\`@/components/ui/\` in a shadcn/ui project) and add \`menhir\`. It is then the project's own code: adapt it there.`,
    ...(sources.imports.length > 0
      ? [
          `> It imports the look's ${sources.imports.map((imported) => `[${imported.name}](${siteUrl}${lookMarkdownPath(look.name, imported.slug)})`).join(" and ")}, which the command installs with it: copied by hand, it needs ${sources.imports.length > 1 ? "their" : "its"} files beside its own.`,
        ]
      : []),
    "## Install",
    fence("sh", shadcnAdd(item)),
    "## Setup",
    setup[look.name] ?? `See ${siteUrl}${lookPath(look.name)}.`,
    "## Source",
    ...sources.files.flatMap(codeFile),
    "## Usage",
    ...sources.usage.flatMap((file) =>
      codeFile({ ...file, code: appImports(file.code) }),
    ),
  ];
  return `${blocks.join("\n\n")}\n`;
}

/** The fields every registry item has, before its files. */
type RegistryItemHead = {
  name: string;
  type: "registry:ui" | "registry:file";
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
};

type RegistryFile = {
  path: string;
  type: "registry:ui" | "registry:file";
  target?: string;
  content?: string;
};

export type RegistryItem = RegistryItemHead & { files: RegistryFile[] };

const itemSchema = "https://ui.shadcn.com/schema/registry-item.json";

/**
 * A look component's registry item: its files, `menhir` at the version the
 * site was built with, the look components it imports, and the look's
 * tokens when its components need them.
 */
export function lookComponentItem(
  look: Look,
  component: LookComponent,
  files: CodeFile[],
  menhirVersion: string,
): RegistryItem {
  const imports = [
    ...new Set(files.flatMap((file) => lookComponentImports(file.code))),
    ...(look.requiresTokens ? ["tokens"] : []),
  ];
  return {
    name: component.slug,
    type: "registry:ui",
    title: `${component.name} (${look.label} look)`,
    description: component.summary,
    dependencies: [`menhir@^${menhirVersion}`],
    ...(imports.length > 0 && {
      registryDependencies: imports.map(
        (slug) => `${siteUrl}${registryPath(look.name, slug)}`,
      ),
    }),
    files: files.map((file) => ({
      path: `registry/${look.name}/${file.name}`,
      type: "registry:ui",
      content: file.code,
    })),
  };
}

/** A look's tokens as a registry item, written to `src/tokens.css`. */
export function tokensItem(look: Look, tokens: string): RegistryItem {
  return {
    name: "tokens",
    type: "registry:file",
    title: `${look.label} look tokens`,
    description: `The ${look.label} look's colours and radii, light and dark, for an app that has none yet.`,
    files: [
      {
        path: `registry/${look.name}/tokens.css`,
        type: "registry:file",
        target: "~/src/tokens.css",
        content: tokens,
      },
    ],
  };
}

/** A registry item as the JSON file the site serves. */
export function itemJson(look: Look, item: RegistryItem): string {
  return `${JSON.stringify({ $schema: itemSchema, ...item }, null, 2)}\n`;
}

/**
 * The registry's index, `/r/registry.json`: every item, its files' contents
 * left out, named `<look>-<slug>`, since two looks have a `switch`. Each
 * item is served at `/r/<look>/<slug>.json`, which installs it.
 */
export function registryIndexJson(
  items: { look: Look; item: RegistryItem }[],
): string {
  return `${JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "menhir",
      homepage: siteUrl,
      items: items.map(({ look, item }) => ({
        ...item,
        name: `${look.name}-${item.name}`,
        files: item.files.map(({ path, type, target }) => ({
          path,
          type,
          ...(target && { target }),
        })),
      })),
    },
    null,
    2,
  )}\n`;
}

function codeFile(file: CodeFile) {
  const extension = file.name.slice(file.name.lastIndexOf(".") + 1);
  return [`\`${file.name}\`:`, fence(extension, file.code)];
}

function fence(language: string, source: string) {
  return `\`\`\`${language}\n${source.trimEnd()}\n\`\`\``;
}
