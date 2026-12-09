// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

import { lookComponentImports } from "./src/looks/appImports.ts";
import { looks } from "./src/looks/index.ts";
import { lookComponents } from "./src/looks/components.ts";
import { defaultLookSources, lookFiles } from "./vite-plugin-looks.ts";

/** Writes `files` (path → content) under a new temporary folder and returns it. */
function writeTempFolder(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "menhir-looks-"));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

const demoLook = { name: "demo", label: "Demo", styling: "tailwind" } as const;

/** A look with a Button and a Dialog that renders its Trigger through it. */
function demo() {
  const root = writeTempFolder({
    "looks/demo/tokens.css": "[data-look=demo] { --primary: red; }\n",
    "looks/demo/components/button.tsx": "export function Button() {}\n",
    "looks/demo/components/dialog.tsx":
      'import { Dialog as DialogPrimitive } from "menhir/dialog";\nimport { Button } from "./button";\n',
    "examples/button/demo/ButtonExample.tsx":
      'import { Button } from "../../../looks/demo/components/button";\n',
    "examples/dialog/demo/DialogExample.tsx":
      'import { Dialog } from "../../../looks/demo/components/dialog";\n',
  });
  return lookFiles({
    looks: join(root, "looks"),
    examples: join(root, "examples"),
    menhirVersion: "1.2.3",
    lookList: [demoLook],
    components: {
      demo: [
        { slug: "button", name: "Button", summary: "A button.", styles: false },
        {
          slug: "dialog",
          name: "Dialog",
          summary: "A window over the page.",
          styles: true,
        },
      ],
    },
  });
}

describe("lookFiles", () => {
  test("serves each component's page as Markdown, its registry item, the look's tokens and the index", () => {
    expect([...demo().keys()].sort()).toEqual([
      "demo/button.md",
      "demo/dialog.md",
      "r/demo/button.json",
      "r/demo/dialog.json",
      "r/demo/tokens.json",
      "r/registry.json",
    ]);
  });

  test("gives an item its files, menhir at the site's version, and the look components it imports", () => {
    const item = JSON.parse(demo().get("r/demo/dialog.json")!);
    expect(item).toEqual({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: "dialog",
      type: "registry:ui",
      title: "Dialog (Demo look)",
      description: "A window over the page.",
      dependencies: ["menhir@^1.2.3"],
      registryDependencies: ["https://menhir-ui.com/r/demo/button.json"],
      files: [
        {
          path: "registry/demo/dialog.tsx",
          type: "registry:ui",
          content:
            'import { Dialog as DialogPrimitive } from "menhir/dialog";\nimport { Button } from "./button";\n',
        },
      ],
    });
    expect(
      JSON.parse(demo().get("r/demo/button.json")!).registryDependencies,
    ).toBeUndefined();
  });

  test("writes a look's tokens to the app's src/tokens.css", () => {
    const item = JSON.parse(demo().get("r/demo/tokens.json")!);
    expect(item.type).toBe("registry:file");
    expect(item.files).toEqual([
      {
        path: "registry/demo/tokens.css",
        type: "registry:file",
        target: "~/src/tokens.css",
        content: "[data-look=demo] { --primary: red; }\n",
      },
    ]);
  });

  test("lists every item in the index, named by look, without the files' contents", () => {
    const index = JSON.parse(demo().get("r/registry.json")!);
    expect(index.name).toBe("menhir");
    expect(index.items.map((item: { name: string }) => item.name)).toEqual([
      "demo-button",
      "demo-dialog",
      "demo-tokens",
    ]);
    expect(JSON.stringify(index)).not.toContain("content");
  });

  test("puts the source and the example, with app imports, in the Markdown, and links the Menhir component", () => {
    const markdown = demo().get("demo/dialog.md")!;
    expect(markdown).toMatch(/^# Dialog in the Demo look\n/);
    expect(markdown).toContain(
      "[Dialog](https://menhir-ui.com/docs/components/dialog.md)",
    );
    expect(markdown).toContain(
      "npx shadcn@latest add https://menhir-ui.com/r/demo/dialog.json",
    );
    expect(markdown).toContain('import { Button } from "./button";');
    expect(markdown).toContain(
      'import { Dialog } from "@/components/ui/dialog";',
    );
    expect(demo().get("demo/button.md")).not.toContain("/docs/components/");
  });

  test("names, in the Markdown, the look components it imports, whose files a copy by hand needs too", () => {
    expect(demo().get("demo/dialog.md")).toContain(
      "It imports the look's [Button](https://menhir-ui.com/demo/button.md)",
    );
    expect(demo().get("demo/button.md")).not.toContain("It imports");
  });
});

/** A look in CSS modules whose components need its tokens, as Bootstrap's do. */
function modulesDemo() {
  const root = writeTempFolder({
    "looks/plain/tokens.css": "[data-look=plain] { --primary: red; }\n",
    "looks/plain/components/button.tsx":
      'import styles from "./button.module.css";\n',
    "looks/plain/components/button.module.css": ".button {}\n",
    "looks/plain/components/switch.tsx":
      'import styles from "./switch.module.css";\n',
    "looks/plain/components/switch.module.css": ".track {}\n",
    "examples/button/plain/ButtonExample.tsx":
      'import { Button } from "../../../looks/plain/components/button";\n',
    "examples/dialog/plain/DialogExample.tsx":
      'import button from "../../../looks/plain/components/button.module.css";\n',
    "examples/switch/plain/SwitchExample.tsx":
      'import { Switch } from "../../../looks/plain/components/switch";\n',
    "examples/switch/plain/wifi-row.module.css": ".row {}\n",
  });
  return lookFiles({
    looks: join(root, "looks"),
    examples: join(root, "examples"),
    menhirVersion: "1.2.3",
    lookList: [
      { name: "plain", label: "Plain", styling: "css", requiresTokens: true },
    ],
    components: {
      plain: [
        { slug: "button", name: "Button", summary: "A button.", styles: false },
        {
          slug: "switch",
          name: "Switch",
          summary: "A switch.",
          styles: true,
        },
      ],
    },
  });
}

describe("lookFiles, for a look whose components need its tokens", () => {
  test("gives an item its CSS module as a file beside its TSX, and the look's tokens as a dependency", () => {
    const item = JSON.parse(modulesDemo().get("r/plain/switch.json")!);
    expect(item.registryDependencies).toEqual([
      "https://menhir-ui.com/r/plain/tokens.json",
    ]);
    expect(item.files).toEqual([
      {
        path: "registry/plain/switch.tsx",
        type: "registry:ui",
        content: 'import styles from "./switch.module.css";\n',
      },
      {
        path: "registry/plain/switch.module.css",
        type: "registry:ui",
        content: ".track {}\n",
      },
    ]);
  });

  test("gives the Markdown both files", () => {
    const markdown = modulesDemo().get("plain/switch.md")!;
    expect(markdown).toContain(
      "`switch.module.css`:\n\n```css\n.track {}\n```",
    );
  });

  test("gives the Markdown's usage every file of the example, its TSX first", () => {
    const markdown = modulesDemo().get("plain/switch.md")!;
    const usage = markdown.slice(markdown.indexOf("## Usage"));
    expect(usage).toContain('import { Switch } from "@/components/ui/switch";');
    expect(usage).toContain("`wifi-row.module.css`:\n\n```css\n.row {}\n```");
    expect(usage.indexOf("`SwitchExample.tsx`")).toBeLessThan(
      usage.indexOf("`wifi-row.module.css`"),
    );
  });
});

describe("the site's look files", () => {
  const files = lookFiles(defaultLookSources());

  test.each(
    looks.flatMap((look) =>
      lookComponents[look.name].map((component) => ({ look, component })),
    ),
  )(
    "$look.name's $component.name item holds its files as they are, and asks for this menhir",
    ({ look, component }) => {
      const item = JSON.parse(
        files.get(`r/${look.name}/${component.slug}.json`)!,
      );
      const source = readFileSync(
        join(
          defaultLookSources().looks,
          look.name,
          "components",
          `${component.slug}.tsx`,
        ),
        "utf8",
      );
      expect(item.files[0].content).toBe(source);
      const version = JSON.parse(
        readFileSync(
          new URL("../packages/menhir/package.json", import.meta.url),
          "utf8",
        ),
      ).version;
      expect(item.dependencies).toEqual([`menhir@^${version}`]);
      expect(files.get(`${look.name}/${component.slug}.md`)).toContain(
        source.trimEnd(),
      );
      // The notice comes after the imports, since the shadcn CLI drops
      // comments above them, and the file starts with one.
      expect(source.startsWith("import ")).toBe(true);
      const notice = source.indexOf(`// Menhir · ${look.label} look · MIT.`);
      expect(notice).toBeGreaterThan(source.lastIndexOf("\nimport "));
      // Every look component it imports is an item too.
      for (const slug of lookComponentImports(source)) {
        expect(files.has(`r/${look.name}/${slug}.json`)).toBe(true);
      }
    },
  );

  test.each(
    looks.flatMap((look) =>
      lookComponents[look.name].map((component) => ({ look, component })),
    ),
  )(
    "$look.name's $component.name CSS module, if it has one, is a file of its item, with the look's notice after its first rule",
    ({ look, component }) => {
      const path = join(
        defaultLookSources().looks,
        look.name,
        "components",
        `${component.slug}.module.css`,
      );
      if (!existsSync(path)) return;
      const css = readFileSync(path, "utf8");
      // The shadcn CLI drops every comment above a CSS file's first rule.
      const notice = css.indexOf(`/* Menhir · ${look.label} look · MIT.`);
      const firstRuleEnd = css.indexOf("}");
      expect(notice).toBeGreaterThan(firstRuleEnd);
      expect(css.slice(firstRuleEnd + 1, notice).trim()).toBe("");
      const item = JSON.parse(
        files.get(`r/${look.name}/${component.slug}.json`)!,
      );
      expect(item.files[1]).toEqual({
        path: `registry/${look.name}/${component.slug}.module.css`,
        type: "registry:ui",
        content: css,
      });
    },
  );

  test("asks for the look's tokens from each component of a look that needs them", () => {
    for (const look of looks.filter((look) => "requiresTokens" in look)) {
      expect(lookComponents[look.name]).not.toEqual([]);
      for (const component of lookComponents[look.name]) {
        const item = JSON.parse(
          files.get(`r/${look.name}/${component.slug}.json`)!,
        );
        expect(item.registryDependencies).toContain(
          `https://menhir-ui.com/r/${look.name}/tokens.json`,
        );
      }
    }
  });
});
