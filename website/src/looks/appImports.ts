// No imports: styling-skill.ts runs in plain Node and imports this file.

/** A look component's import from an example, as an example file writes it. */
const lookComponentImport =
  /(["'])(?:\.\.\/)+looks\/[a-z0-9-]+\/components\/([a-z0-9-]+)\1/g;

/**
 * An example's source as an app has it: each import of a look component,
 * such as `"../../../looks/shadcn/components/switch"`, becomes
 * `"@/components/ui/switch"`, where the shadcn CLI installs it. The site
 * shows, copies and serves examples this way; nothing else changes.
 */
export function appImports(source: string) {
  return source.replace(lookComponentImport, "$1@/components/ui/$2$1");
}
