// The look components (docs/adr/0009-looks-on-the-website.md): each look's
// components, in src/looks/<look>/components/<slug>.tsx, which the look's
// section of the site, the registry and the styling skill read.
// src/looks/components.test.tsx checks this list against those files and
// the routes.

import type { LookName } from "./index";

/** A look component, as its page and registry item name it. */
export type LookComponent = {
  /** Its file, src/looks/<look>/components/<slug>.tsx, and its page, /<look>/<slug>. */
  slug: string;
  name: string;
  /** What it is, in a sentence: the page's lead, and the registry item's description. */
  summary: string;
  /** Whether it styles a Menhir component, whose page is /docs/components/<slug>; not Button or Badge. */
  styles: boolean;
};

/** Each look's components, by name. A look with none has no section yet. */
export const lookComponents: Record<LookName, LookComponent[]> = {
  shadcn: [
    {
      slug: "badge",
      name: "Badge",
      summary:
        "A small label on or beside what it describes, such as a status or a count. A <span> in four variants.",
      styles: false,
    },
    {
      slug: "button",
      name: "Button",
      summary:
        "A button in five variants and four sizes, which a Menhir part that opens something, such as a Dialog's Trigger, renders through.",
      styles: false,
    },
    {
      slug: "dialog",
      name: "Dialog",
      summary:
        'A window over the page that holds the reader until it is closed. Its Popup adds a close button in its corner, named "Close".',
      styles: true,
    },
    {
      slug: "field",
      name: "Field",
      summary:
        "A form control with its label, description and error message. Its Control is Menhir's Input, styled as the look's text field; a render replaces it.",
      styles: true,
    },
    {
      slug: "menu",
      name: "Menu",
      summary:
        "A list of actions or options that a button opens. Its Trigger renders through the look's Button; its checkbox and radio items add their indicator.",
      styles: true,
    },
    {
      slug: "popover",
      name: "Popover",
      summary:
        "A small panel placed against the button that opens it, which leaves the page usable. Its Trigger and Close render through the look's Button.",
      styles: true,
    },
    {
      slug: "prompt-input",
      name: "Prompt Input",
      summary:
        "A field for a message to an assistant, with its attachments. Submit, Stop, Attach and Speech render through the look's Button.",
      styles: true,
    },
    {
      slug: "select",
      name: "Select",
      summary:
        "A button that opens a list of options to pick one from. Its Trigger adds the chevron; its items add the indicator of the selected one.",
      styles: true,
    },
    {
      slug: "switch",
      name: "Switch",
      summary: "A control that turns a setting on or off.",
      styles: true,
    },
    {
      slug: "tabs",
      name: "Tabs",
      summary:
        "A set of panels shown one at a time, each opened by its tab in a list above them. The selected tab is raised on a muted track.",
      styles: true,
    },
  ],
  bootstrap: [
    {
      slug: "badge",
      name: "Badge",
      summary:
        "A small label on or beside what it describes, such as a status or a count. A <span> in four variants, and as a pill.",
      styles: false,
    },
    {
      slug: "button",
      name: "Button",
      summary:
        "A button in four variants and three sizes, which a Menhir part that opens something, such as a Dialog's Trigger, renders through.",
      styles: false,
    },
    {
      slug: "dialog",
      name: "Dialog",
      summary:
        'A window over the page that holds the reader until it is closed. Its Popup adds a close button in its corner, named "Close".',
      styles: true,
    },
    {
      slug: "field",
      name: "Field",
      summary:
        "A form control with its label, description and error message. Its Control is Menhir's Input, styled as the look's text field; a render replaces it.",
      styles: true,
    },
    {
      slug: "menu",
      name: "Menu",
      summary:
        "A list of actions or options that a button opens. Its Trigger renders through the look's Button; its checkbox and radio items add their indicator.",
      styles: true,
    },
    {
      slug: "popover",
      name: "Popover",
      summary:
        "A small panel placed against the button that opens it, which leaves the page usable. Its Trigger and Close render through the look's Button.",
      styles: true,
    },
    {
      slug: "prompt-input",
      name: "Prompt Input",
      summary:
        "A field for a message to an assistant, with its attachments, as an input group. Submit, Stop, Attach and Speech render through the look's Button.",
      styles: true,
    },
    {
      slug: "select",
      name: "Select",
      summary:
        "A button that opens a list of options to pick one from. Its Trigger adds the chevron; its items add the indicator of the selected one.",
      styles: true,
    },
    {
      slug: "switch",
      name: "Switch",
      summary: "A control that turns a setting on or off.",
      styles: true,
    },
    {
      slug: "tabs",
      name: "Tabs",
      summary:
        "A set of panels shown one at a time, each opened by its tab in a list above them. The selected tab joins its panel in the background's colour.",
      styles: true,
    },
  ],
};

/** The page of a look, or of one of its components. */
export const lookPath = (look: string, slug?: string) =>
  slug ? `/${look}/${slug}` : `/${look}`;

/**
 * Where a look's table of names sends a Menhir component: its page in the
 * look, if the look has it as a component, or else its page in the docs.
 */
export const namedComponentPath = (look: LookName, slug: string) =>
  lookComponents[look].some((component) => component.slug === slug)
    ? lookPath(look, slug)
    : `/docs/components/${slug}`;

/** Where a look component's page is served as Markdown, for agents. */
export const lookMarkdownPath = (look: string, slug: string) =>
  `/${look}/${slug}.md`;

/** Where a look component's registry item is served, for the shadcn CLI. */
export const registryPath = (look: string, slug: string) =>
  `/r/${look}/${slug}.json`;

/** The registry's index of every item. */
export const registryIndexPath = "/r/registry.json";
