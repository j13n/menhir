import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

import {
  itemJson,
  lookComponentItem,
  lookComponentMarkdown,
  type RegistryItem,
  registryIndexJson,
  tokensItem,
} from "./src/lookMarkdown.ts";
import { lookComponentImports } from "./src/looks/appImports.ts";
import { type Look, looks } from "./src/looks/index.ts";
import {
  type LookComponent,
  lookComponents,
  lookMarkdownPath,
  registryIndexPath,
  registryPath,
} from "./src/looks/components.ts";

const websitePath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export type LookSources = {
  /** src/looks: each look's tokens.css, and its components/ folder. */
  looks: string;
  /** src/examples: each look component's example, in <slug>/<look>/. */
  examples: string;
  /** The menhir version a registry item asks for. */
  menhirVersion: string;
  /** The looks and their components. */
  lookList?: readonly Look[];
  components?: Record<string, LookComponent[]>;
};

export const defaultLookSources = (): LookSources => ({
  looks: websitePath("src/looks"),
  examples: websitePath("src/examples"),
  menhirVersion: JSON.parse(
    readFileSync(websitePath("../packages/menhir/package.json"), "utf8"),
  ).version,
});

/**
 * Every file the look components give the site, by its path without the
 * leading slash: each one's page as Markdown, `/<look>/<slug>.md`, and its
 * registry item, `/r/<look>/<slug>.json`; each look's tokens as an item,
 * `/r/<look>/tokens.json`; and the registry's index, `/r/registry.json`.
 * Made from the components' files in `src/looks/<look>/components/` and
 * their examples' files in `src/examples/<slug>/<look>/`.
 */
export function lookFiles(sources: LookSources): Map<string, string> {
  const files = new Map<string, string>();
  const items: { look: Look; item: RegistryItem }[] = [];
  const add = (look: Look, path: string, item: RegistryItem) => {
    files.set(path.slice(1), itemJson(look, item));
    items.push({ look, item });
  };
  for (const look of sources.lookList ?? looks) {
    const components =
      (sources.components ??
        (lookComponents as Record<string, LookComponent[]>))[look.name] ?? [];
    if (components.length === 0) continue;
    const dir = join(sources.looks, look.name, "components");
    for (const component of components) {
      const componentFiles = [
        `${component.slug}.tsx`,
        `${component.slug}.module.css`,
      ]
        .filter((name) => existsSync(join(dir, name)))
        .map((name) => ({ name, code: readFileSync(join(dir, name), "utf8") }));
      if (componentFiles.length === 0) {
        throw new Error(
          `The ${look.name} look lists ${component.slug}, but ${join(dir, `${component.slug}.tsx`)} does not exist.`,
        );
      }
      const exampleDir = join(sources.examples, component.slug, look.name);
      const exampleNames = readdirSync(exampleDir).toSorted(byTsxFirst);
      if (!exampleNames.some((name) => name.endsWith("Example.tsx"))) {
        throw new Error(`No *Example.tsx in ${exampleDir}.`);
      }
      const usage = exampleNames.map((name) => ({
        name,
        code: readFileSync(join(exampleDir, name), "utf8"),
      }));
      const imports = [
        ...new Set(
          componentFiles.flatMap((file) => lookComponentImports(file.code)),
        ),
      ].flatMap((slug) => components.filter((other) => other.slug === slug));
      files.set(
        lookMarkdownPath(look.name, component.slug).slice(1),
        lookComponentMarkdown(look, component, {
          files: componentFiles,
          usage,
          imports,
        }),
      );
      add(
        look,
        registryPath(look.name, component.slug),
        lookComponentItem(
          look,
          component,
          componentFiles,
          sources.menhirVersion,
        ),
      );
    }
    const tokens = join(sources.looks, look.name, "tokens.css");
    add(
      look,
      registryPath(look.name, "tokens"),
      tokensItem(look, readFileSync(tokens, "utf8")),
    );
  }
  files.set(registryIndexPath.slice(1), registryIndexJson(items));
  return files;
}

/** Sorts TSX files first, then the rest by name. */
function byTsxFirst(a: string, b: string) {
  const isTsx = (file: string) => file.endsWith(".tsx");
  return Number(isTsx(b)) - Number(isTsx(a)) || a.localeCompare(b);
}

/**
 * Serves `lookFiles`: from the dev server, made again on each request, and
 * as files in the client build.
 */
export default function looksPlugin(
  sources: () => LookSources = defaultLookSources,
): Plugin {
  return {
    name: "menhir-looks",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?")[0].slice(1);
        if (!path || !/\.(md|json)$/.test(path)) return next();
        const content = lookFiles(sources()).get(path);
        if (content === undefined) return next();
        response.setHeader(
          "Content-Type",
          path.endsWith(".md")
            ? "text/markdown; charset=utf-8"
            : "application/json; charset=utf-8",
        );
        response.end(content);
      });
    },
    generateBundle() {
      // The static site is the client build; the server build has no files.
      if (this.environment.name !== "client") return;
      for (const [fileName, source] of lookFiles(sources())) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
