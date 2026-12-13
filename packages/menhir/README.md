# Menhir

Unstyled and styled UI components for SolidJS 2.0: accessible, with small and measurable bundles.

**Docs: [menhir-ui.com](https://menhir-ui.com)**, with every component's parts, props, keyboard behaviour, a live example and its measured size, and the [shadcn](https://menhir-ui.com/shadcn) and [Bootstrap](https://menhir-ui.com/bootstrap) looks' styled components to copy.

## Install

```sh
npm install menhir
pnpm add menhir
bun add menhir
vp add menhir
```

Menhir needs Solid 2.0: `solid-js` and `@solidjs/web` are peer dependencies.

## Usage

Each component has its own entry point, so an app ships only what it imports:

```tsx
import { Switch } from "menhir/switch";

export function AirplaneMode() {
  return (
    <label>
      <Switch.Root name="airplane-mode" class="switch">
        <Switch.Thumb class="thumb" />
      </Switch.Root>
      Airplane mode
    </label>
  );
}
```

Nothing is styled. Every part exposes its state as data attributes, such as `data-checked`, for your CSS to select:

```css
.switch[data-checked] {
  background: steelblue;
}
.thumb[data-checked] {
  transform: translateX(1.25rem);
}
```

## With a coding agent

The package ships two skills for coding agents:

- [`skills/menhir`](skills/menhir/SKILL.md) wires Menhir components into an app: entry points and parts, controlled and uncontrolled state, forms and Field.
- [`skills/menhir-styling`](skills/menhir-styling/SKILL.md) gives an app that has no styles yet one consistent look: the shadcn look, in Tailwind CSS, or the Bootstrap look, in plain CSS. Once the app has styles, each component's page is enough to style the next one to match. What to ask for, and how a look of your own works: [Styling](https://menhir-ui.com/docs/styling).

Point your agent at them with lines in your project's `AGENTS.md`, "To wire up Menhir components, follow `node_modules/menhir/skills/menhir/SKILL.md`" and "To style Menhir components in an app with no styles yet, or in a look such as the shadcn look or the Bootstrap look, follow `node_modules/menhir/skills/menhir-styling/SKILL.md`", or copy the folders into your agent's skills folder.

## Docs

For everything else, go to the docs:

- [Getting started](https://menhir-ui.com/docs/getting-started)
- [Styling](https://menhir-ui.com/docs/styling)
- [Components](https://menhir-ui.com/docs/components)
- [Bundle size](https://menhir-ui.com/docs/bundle-size) of every entry point

## Status

Early 0.x versions: the API may change between minor versions. The form components come next; the plan and roadmap are in the [repository](https://github.com/j13n/menhir). Built so far:

- Components: Accordion, Alert Dialog, Autocomplete, Avatar, Calendar, Checkbox, Checkbox Group, Collapsible, Combobox, Command Palette, Context Menu, Date Picker, Dialog, Drawer, Field, Form, Input, Menu, Menubar, Meter, Multi Combobox, Navigation Menu, Number Field, OTP Field, Popover, Preview Card, Progress, Prompt Input, Radio, Scroll Area, Select, Separator, Slider, Sortable, Switch, Tabs, Toast, Toggle, Toggle Group, Toolbar and Tooltip.
- Utilities: color scheme and theme, each with local-storage and cookie storage.

## Licence

MIT. See [LICENSE](LICENSE).
