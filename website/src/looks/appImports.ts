// No imports: styling-skill.ts runs in plain Node and imports this file.

/**
 * A look component's import from an example, as an example file writes it:
 * the component, or its CSS module, which a look in plain CSS shares, such
 * as the Bootstrap look's `button.module.css`.
 */
const lookComponentImport =
  /(["'])(?:\.\.\/)+looks\/[a-z0-9-]+\/components\/([a-z0-9-]+(?:\.module\.css)?)\1/g;

/**
 * An example's source as an app has it: each import of a look component,
 * such as `"../../../looks/shadcn/components/switch"`, becomes
 * `"@/components/ui/switch"`, where the shadcn CLI installs it, and so does
 * an import of its CSS module. The site shows, copies and serves examples
 * this way; nothing else changes.
 */
export function appImports(source: string) {
  return source.replace(lookComponentImport, "$1@/components/ui/$2$1");
}

/** The look components a component's source imports, such as `./button`. */
export function lookComponentImports(source: string): string[] {
  return [...source.matchAll(/from "\.\/([a-z0-9-]+)"/g)].map(
    (match) => match[1]!,
  );
}
