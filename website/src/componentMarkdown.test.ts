import { describe, expect, test } from "vitest";

import { componentMarkdown, llmsTxt } from "./componentMarkdown";
import type { ComponentDoc } from "./componentDocs/types";

import { tsx } from "./highlight";
const doc: ComponentDoc = {
  slug: "switch",
  name: "Switch",
  category: "Inputs",
  description: "A control that turns a setting on or off.",
  anatomy: tsx`<Switch.Root>
  <Switch.Thumb />
</Switch.Root>`,
  api: [
    {
      part: "Root",
      description: "The switch itself.",
      props: [
        {
          name: "onCheckedChange",
          type: "(checked: boolean) => void",
          description: "Called with the new value.",
        },
        {
          name: "size",
          type: '"sm" | "md"',
          default: '"md"',
          description: "How big it is.",
        },
      ],
    },
  ],
  keyboard: [{ keys: "Space", action: "Turns the switch on or off." }],
};

const example = {
  tailwind: [
    { name: "SwitchExample.tsx", code: '<Switch.Root class="h-6" />\n' },
  ],
  css: [
    { name: "SwitchExample.tsx", code: '<Switch.Root class="switch" />\n' },
    { name: "switch.css", code: ".switch {\n  height: 1.5rem;\n}\n" },
  ],
};

describe("componentMarkdown", () => {
  test("starts with the name, the description, the entry point and the size", () => {
    const markdown = componentMarkdown(doc, { size: 1914, example });
    expect(markdown).toMatch(
      /^# Switch\n\nA control that turns a setting on or off.\n\n/,
    );
    expect(markdown).toContain("- Entry point: `menhir/switch`\n");
    expect(markdown).toContain(
      "- Size: 1.9 kB, minified and gzipped, Solid left out\n",
    );
  });

  test("tells an agent how to add the component, before the install command", () => {
    const markdown = componentMarkdown(doc, { size: 1914, example });
    expect(markdown).toContain(
      "- Size: 1.9 kB, minified and gzipped, Solid left out\n\n> To add Switch to a project, install the packages below with the project's package manager, then copy the example that matches how the project is styled, Tailwind CSS or plain CSS, and adapt its markup and class names to the project.\n>\n",
    );
  });

  test("points an agent to the skill for what every component shares, before the install command", () => {
    const markdown = componentMarkdown(doc, { size: 1914, example });
    expect(markdown).toContain(
      "adapt its markup and class names to the project.\n>\n> What every Menhir component shares, such as controlled state and forms, is in the skill that comes with the package: follow `node_modules/menhir/skills/menhir/SKILL.md` once it is installed.\n\n## Install\n",
    );
  });

  test("says when the size has not been measured yet", () => {
    expect(componentMarkdown(doc, { example })).toContain(
      "- Size: not measured yet\n",
    );
  });

  test("says how to install Menhir and its peer dependencies", () => {
    const markdown = componentMarkdown(doc, { example });
    expect(markdown).toContain(
      "## Install\n\n```sh\npnpm add menhir solid-js @solidjs/web\n```\n",
    );
  });

  test("shows the anatomy as TSX", () => {
    expect(componentMarkdown(doc, { example })).toContain(
      "## Anatomy\n\n```tsx\n<Switch.Root>\n  <Switch.Thumb />\n</Switch.Root>\n```\n",
    );
  });

  test("shows the example with Tailwind CSS, then with CSS, each file fenced in its language", () => {
    const markdown = componentMarkdown(doc, { example });
    expect(markdown).toContain(
      [
        "## Example",
        "",
        "### Tailwind CSS",
        "",
        "`SwitchExample.tsx`:",
        "",
        "```tsx",
        '<Switch.Root class="h-6" />',
        "```",
        "",
        "### CSS",
        "",
        "`SwitchExample.tsx`:",
        "",
        "```tsx",
        '<Switch.Root class="switch" />',
        "```",
        "",
        "`switch.css`:",
        "",
        "```css",
        ".switch {",
        "  height: 1.5rem;",
        "}",
        "```",
      ].join("\n"),
    );
  });

  test("lists each part's props in a table, with pipes escaped", () => {
    expect(componentMarkdown(doc, { example })).toContain(
      [
        "## API reference",
        "",
        "### Root",
        "",
        "The switch itself.",
        "",
        "| Prop | Type | Default | Description |",
        "| --- | --- | --- | --- |",
        "| `onCheckedChange` | `(checked: boolean) => void` | — | Called with the new value. |",
        '| `size` | `"sm" \\| "md"` | `"md"` | How big it is. |',
      ].join("\n"),
    );
  });

  test("lists keyboard interactions and ends with one newline", () => {
    const markdown = componentMarkdown(doc, { example });
    expect(markdown).toMatch(
      /## Keyboard\n\n\| Keys \| Action \|\n\| --- \| --- \|\n\| `Space` \| Turns the switch on or off. \|\n$/,
    );
  });

  test("ends with the page's further sections, each with its files", () => {
    const markdown = componentMarkdown(
      {
        ...doc,
        sections: [
          { id: "in-a-form", title: "In a form", text: "Give it a name." },
        ],
      },
      {
        example,
        sections: {
          "in-a-form": [
            { name: "InAForm.tsx", code: '<Switch.Root name="wifi" />\n' },
          ],
        },
      },
    );
    expect(markdown).toMatch(
      /\| `Space` \| Turns the switch on or off. \|\n\n## In a form\n\nGive it a name.\n\n`InAForm.tsx`:\n\n```tsx\n<Switch.Root name="wifi" \/>\n```\n$/,
    );
  });

  test("names the section to try first right after the description", () => {
    const markdown = componentMarkdown(
      {
        ...doc,
        tryFirst: { section: "native", text: "It needs no JavaScript." },
        sections: [{ id: "native", title: "A native checkbox", text: "…" }],
      },
      { example },
    );
    expect(markdown).toContain(
      `${doc.description}\n\n> Try first: "A native checkbox", below. It needs no JavaScript.\n\n- Entry point`,
    );
  });

  test("fails for a section to try first that the page does not have", () => {
    expect(() =>
      componentMarkdown(
        { ...doc, tryFirst: { section: "missing", text: "…" } },
        { example },
      ),
    ).toThrow(
      'Switch\'s tryFirst names "missing", which is not one of its sections.',
    );
  });
});

describe("llmsTxt", () => {
  const toggle: ComponentDoc = {
    ...doc,
    slug: "toggle",
    name: "Toggle",
    description: "A button that stays pressed. It renders a native button.",
  };

  test("names the project, sums it up, and says how to install it", () => {
    expect(llmsTxt([doc])).toMatch(
      /^# Menhir\n\n> Unstyled and styled UI components for SolidJS 2\.0: .*\n\n.*`pnpm add menhir solid-js @solidjs\/web`/s,
    );
  });

  test("links each component's Markdown with the first sentence of its description", () => {
    expect(llmsTxt([doc, toggle])).toContain(
      [
        "## Components",
        "",
        "- [Switch](/docs/components/switch.md): A control that turns a setting on or off.",
        "- [Toggle](/docs/components/toggle.md): A button that stays pressed.",
      ].join("\n"),
    );
  });

  test("links the utilities' pages", () => {
    expect(llmsTxt([doc])).toContain(
      "## Utilities\n\n- [Color Scheme](/docs/utilities/color-scheme): ",
    );
  });

  test("links each look's page and its components' Markdown, before the skills", () => {
    expect(llmsTxt([doc])).toMatch(
      /## Looks\n\n.+\n\n- \[shadcn look\]\(\/shadcn\): .+\n- \[Badge, shadcn look\]\(\/shadcn\/badge\.md\): .+\n- \[Button, shadcn look\]\(\/shadcn\/button\.md\): .+\n- \[Dialog, shadcn look\]\(\/shadcn\/dialog\.md\): .+\n- \[Field, shadcn look\]\(\/shadcn\/field\.md\): .+\n- \[Menu, shadcn look\]\(\/shadcn\/menu\.md\): .+\n- \[Popover, shadcn look\]\(\/shadcn\/popover\.md\): .+\n- \[Prompt Input, shadcn look\]\(\/shadcn\/prompt-input\.md\): .+\n- \[Select, shadcn look\]\(\/shadcn\/select\.md\): .+\n- \[Switch, shadcn look\]\(\/shadcn\/switch\.md\): A control that turns a setting on or off\.\n- \[Tabs, shadcn look\]\(\/shadcn\/tabs\.md\): .+\n- \[Bootstrap look\]\(\/bootstrap\): .+\n- \[Badge, Bootstrap look\]\(\/bootstrap\/badge\.md\): .+\n- \[Button, Bootstrap look\]\(\/bootstrap\/button\.md\): .+\n- \[Dialog, Bootstrap look\]\(\/bootstrap\/dialog\.md\): .+\n- \[Field, Bootstrap look\]\(\/bootstrap\/field\.md\): .+\n- \[Menu, Bootstrap look\]\(\/bootstrap\/menu\.md\): .+\n- \[Popover, Bootstrap look\]\(\/bootstrap\/popover\.md\): .+\n- \[Prompt Input, Bootstrap look\]\(\/bootstrap\/prompt-input\.md\): .+\n- \[Select, Bootstrap look\]\(\/bootstrap\/select\.md\): .+\n- \[Switch, Bootstrap look\]\(\/bootstrap\/switch\.md\): A control that turns a setting on or off\.\n- \[Tabs, Bootstrap look\]\(\/bootstrap\/tabs\.md\): .+\n\n## Skills\n/,
    );
  });

  test("names the skills that come with the package, as installed, before the docs pages", () => {
    expect(llmsTxt([doc])).toMatch(
      /## Skills\n\n- `node_modules\/menhir\/skills\/menhir\/SKILL\.md`: .+\n- `node_modules\/menhir\/skills\/menhir-styling\/SKILL\.md`: .+\n\n## Docs\n/,
    );
  });

  test("links the docs pages and ends with one newline", () => {
    expect(llmsTxt([doc])).toMatch(
      /## Docs\n\n- \[Getting started\]\(\/docs\/getting-started\): .+\n- \[Styling\]\(\/docs\/styling\): .+\n- \[Solid 2\.0\]\(\/docs\/solid-2\): .+\n- \[Forms without a library\]\(\/docs\/forms\): .+\n- \[Badge\]\(\/docs\/badge\): .+\n- \[Bundle size\]\(\/docs\/bundle-size\): .+\n$/,
    );
  });
});
