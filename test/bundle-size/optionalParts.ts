// Parts of an entry point that an app may leave out (PLAN.md section 6,
// rule 6), for .size-limit.js and size.test.ts: the entry point's own
// budget measures an app without them, and a check of its own, an app with
// every part.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { file } from "./together.ts";

export type OptionalParts = {
  /** The name of the check of every part, such as `menhir/prompt-input attachments`. */
  check: string;
  /** The entry point's namespace export, such as `PromptInput`. */
  namespace: string;
  /** The parts left out of the entry point's own check. */
  parts: string[];
  /** The budget of every part, as size-limit reads it. */
  limit: string;
};

export const optionalParts: Record<string, OptionalParts> = {
  "menhir/prompt-input": {
    check: "menhir/prompt-input attachments",
    namespace: "PromptInput",
    parts: ["Attach", "Attachments", "Attachment", "AttachmentRemove"],
    limit: "4.6 kB",
  },
};

/** Every part of `entryPoint`, from its `index.parts.ts` in menhir's source. */
export function partsOf(entryPoint: string): string[] {
  const source = readFileSync(
    new URL(
      `../../packages/menhir/src/${entryPoint.slice("menhir/".length)}/index.parts.ts`,
      import.meta.url,
    ),
    "utf8",
  );
  return [...source.matchAll(/ as (\w+) \}/g)].map((match) => match[1]!);
}

/**
 * The `import` of a size-limit check of an app that uses every part of
 * `entryPoint` but its optional ones: a module that re-exports each of
 * them by name, so that Rolldown drops the rest of the namespace.
 */
export function withoutOptionalParts(
  entryPoint: string,
): Record<string, string> {
  const { namespace, parts } = optionalParts[entryPoint]!;
  const used = partsOf(entryPoint).filter((part) => !parts.includes(part));
  const dir = join(import.meta.dirname, "dist/without");
  mkdirSync(dir, { recursive: true });
  const entry = join(dir, `${entryPoint.replace(/[^\w]+/g, "-")}.js`);
  writeFileSync(
    entry,
    `import { ${namespace} } from ${JSON.stringify(file(entryPoint))};\n` +
      used
        .map((part) => `export const ${part} = ${namespace}.${part};\n`)
        .join(""),
  );
  return { [entry]: "*" };
}
