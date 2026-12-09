// Builds the looks of Menhir's styling skill from the website, so that the
// skill's worked examples are the ones the component pages render. Run
// `pnpm --filter website skill` after changing a look or one of its examples;
// styling-skill.test.ts fails while the committed files differ.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { appImports, lookComponentImports } from "./src/looks/appImports.ts";

/** Where a look's sources and the examples live, and the root that paths in the headers are relative to. */
export type StylingSkillSources = {
  root: string;
  looks: string;
  examples: string;
};

/** The absolute path of a path relative to the website folder. */
const websitePath = (relativePath: string) =>
  fileURLToPath(new URL(relativePath, import.meta.url));

/** The website's looks and examples, with paths relative to the repository. */
export const defaultSources: StylingSkillSources = {
  root: websitePath(".."),
  looks: websitePath("src/looks"),
  examples: websitePath("src/examples"),
};

/** The skill's `looks/` folder in the package, which this file writes. */
export const skillLooks = websitePath(
  "../packages/menhir/skills/menhir-styling/looks",
);

/** Replaces the skill's `looks/` folder with what the website makes now. */
export function writeStylingSkillLooks() {
  rmSync(skillLooks, { recursive: true, force: true });
  for (const [file, content] of stylingSkillLooks(defaultSources)) {
    mkdirSync(dirname(join(skillLooks, file)), { recursive: true });
    writeFileSync(join(skillLooks, file), content);
  }
}

/**
 * The files of the styling skill's `looks/` folder, by path inside it, made
 * from the website: each look's own files in `src/looks/<look>/` (its
 * LOOK.md, LICENSE and stylesheets), and each component's example in that
 * look, `src/examples/<slug>/<look>/`.
 */
export function stylingSkillLooks(
  sources: StylingSkillSources,
): Map<string, string> {
  const files = new Map<string, string>();
  for (const look of folderNames(sources.looks)) {
    const lookDir = join(sources.looks, look);
    const read = (file: string) => readFileSync(join(lookDir, file), "utf8");
    const source = (file: string) =>
      relative(sources.root, join(lookDir, file));

    const slugs = folderNames(sources.examples).filter((slug) =>
      folderNames(join(sources.examples, slug)).includes(look),
    );
    for (const slug of slugs) {
      files.set(`${look}/${slug}.md`, exampleMarkdown(sources, slug, look));
    }

    const examples = slugs
      .map((slug) => `- [${componentName(slug)}](${slug}.md)`)
      .join("\n");
    files.set(
      `${look}/LOOK.md`,
      `${generatedComment(source("LOOK.md"), "that file")}\n\n${read("LOOK.md").trimEnd()}\n\n## Worked examples\n\n${examples}\n`,
    );
    // tokens.css, and what a look in plain CSS has beside it: its
    // tokens.tailwind.css, and the CSS modules its examples share.
    const stylesheets = readdirSync(lookDir)
      .filter((file) => file.endsWith(".css"))
      .sort();
    for (const file of stylesheets) {
      files.set(
        `${look}/${file}`,
        `/* ${generatedNote(source(file), "that file")} */\n\n${read(file)}`,
      );
    }
    files.set(`${look}/LICENSE`, read("LICENSE"));
  }
  return files;
}

/**
 * One component in a look, as Markdown: its look component's files, if it
 * has one (`src/looks/<look>/components/<slug>.*`), then its example's
 * files, TSX first, with imports of look components as an app has them.
 */
function exampleMarkdown(
  sources: StylingSkillSources,
  slug: string,
  look: string,
) {
  const dir = join(sources.examples, slug, look);
  const componentDir = join(sources.looks, look, "components");
  const componentFiles = existsSync(componentDir)
    ? readdirSync(componentDir)
        .filter((file) => file.replace(/\..*$/, "") === slug)
        .toSorted(byTsxFirst)
    : [];
  const name = componentName(slug);
  const fileBlocks = (folder: string, files: string[]) =>
    files.flatMap((file) => [
      `## ${file}`,
      `\`\`\`${extname(file).slice(1)}\n${appImports(readFileSync(join(folder, file), "utf8")).trimEnd()}\n\`\`\``,
    ]);
  const generatedFrom = [
    ...(componentFiles.length > 0
      ? [`${relative(sources.root, componentDir)}/${slug}.*`]
      : []),
    `${relative(sources.root, dir)}/`,
  ].join(" and ");
  const blocks = [
    generatedComment(generatedFrom, "those files"),
    `# ${name} in the ${look} look`,
    // A Menhir component has a Tailwind CSS example; Button, which is only
    // a look's, has no page to link to.
    ...(existsSync(join(sources.examples, slug, "tailwind"))
      ? [
          `Its parts, props and data attributes: [${name}](https://menhir-ui.com/docs/components/${slug}.md).`,
        ]
      : []),
    ...(componentFiles.length > 0
      ? [
          `The look has it as a component: install it with \`npx shadcn@latest add https://menhir-ui.com/r/${look}/${slug}.json\`, or copy ${componentFiles.map((file) => `\`${file}\``).join(" and ")} below into the app's components folder${importedNote(componentDir, componentFiles)}. Then use it as the example below does, and change only the content.`,
        ]
      : []),
    ...fileBlocks(componentDir, componentFiles),
    ...fileBlocks(dir, readdirSync(dir).toSorted(byTsxFirst)),
  ];
  return `${blocks.join("\n\n")}\n`;
}

/**
 * ", with the files of Button (button.md), which it imports": the look
 * components a component's files import, which a copy by hand needs too.
 */
function importedNote(componentDir: string, componentFiles: string[]) {
  const slugs = [
    ...new Set(
      componentFiles.flatMap((file) =>
        lookComponentImports(readFileSync(join(componentDir, file), "utf8")),
      ),
    ),
  ];
  if (slugs.length === 0) return "";
  const links = slugs
    .map((slug) => `${componentName(slug)} ([${slug}.md](${slug}.md))`)
    .join(" and ");
  return `, with the files of ${links}, which it imports`;
}

/** Sorts TSX files first, then the rest by name. */
function byTsxFirst(a: string, b: string) {
  const isTsx = (file: string) => file.endsWith(".tsx");
  return Number(isTsx(b)) - Number(isTsx(a)) || a.localeCompare(b);
}

function generatedNote(source: string, editTarget: string) {
  return `Generated by website/styling-skill.ts from ${source}. Edit ${editTarget}, then run \`pnpm --filter website skill\`.`;
}

function generatedComment(source: string, editTarget: string) {
  return `<!-- ${generatedNote(source, editTarget)} -->`;
}

/**
 * "toggle-group" → "Toggle Group", "otp-field" → "OTP Field". The names are
 * in src/componentDocs/, which plain Node cannot import;
 * styling-skill.test.ts checks that this gives the same name for every
 * component.
 */
export function componentName(slug: string) {
  return slug
    .split("-")
    .map((word) =>
      acronyms.has(word)
        ? word.toUpperCase()
        : word[0]!.toUpperCase() + word.slice(1),
    )
    .join(" ");
}

/** Words of a slug that a component's name writes in capitals. */
const acronyms = new Set(["otp"]);

/** The names of the folders in `dir`, sorted. */
function folderNames(dir: string) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

// Last, so that every declaration above is initialized when it runs.
if (import.meta.main) writeStylingSkillLooks();
