import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

import CodeBlock from "../../components/CodeBlock";
import { LiveExample } from "../../components/ComponentExample";
import InstallCommand from "../../components/InstallCommand";
import PageHead from "../../components/PageHead";
import Section from "../../components/Section";
import BadgeExample from "../../examples/badge/shadcn/BadgeExample";
import ButtonExample from "../../examples/button/shadcn/ButtonExample";
import DialogExample from "../../examples/dialog/shadcn/DialogExample";
import FieldExample from "../../examples/field/shadcn/FieldExample";
import MenuExample from "../../examples/menu/shadcn/MenuExample";
import PopoverExample from "../../examples/popover/shadcn/PopoverExample";
import PromptInputExample from "../../examples/prompt-input/shadcn/PromptInputExample";
import SelectExample from "../../examples/select/shadcn/SelectExample";
import SwitchExample from "../../examples/switch/shadcn/SwitchExample";
import TabsExample from "../../examples/tabs/shadcn/TabsExample";
import { css } from "../../highlight";
import { Badge } from "../../looks/shadcn/components/badge";
import { Button } from "../../looks/shadcn/components/button";
import { Dialog } from "../../looks/shadcn/components/dialog";
import { Field } from "../../looks/shadcn/components/field";
import { Menu } from "../../looks/shadcn/components/menu";
import { Popover } from "../../looks/shadcn/components/popover";
import { Select } from "../../looks/shadcn/components/select";
import { Switch } from "../../looks/shadcn/components/switch";
import { Tabs } from "../../looks/shadcn/components/tabs";
import {
  lookComponents,
  lookPath,
  namedComponentPath,
  registryPath,
} from "../../looks/components";
import { breadcrumbs, lookTitle } from "../../pageHead";
import { siteUrl } from "../../site";

const darkVariant = css`@custom-variant dark (&:where([data-color-scheme="dark"], [data-color-scheme="dark"] *));

:root {
  color-scheme: light;
}

:root[data-color-scheme="dark"] {
  color-scheme: dark;
}`;

/** Each look component's live example, for the grid. */
const examples: Record<string, () => JSX.Element> = {
  badge: BadgeExample,
  button: ButtonExample,
  dialog: DialogExample,
  field: FieldExample,
  menu: MenuExample,
  popover: PopoverExample,
  "prompt-input": PromptInputExample,
  select: SelectExample,
  switch: SwitchExample,
  tabs: TabsExample,
};

/** What shadcn/ui calls a component, where Menhir's name differs. */
const names = [
  ["dropdown-menu", "menu"],
  ["hover-card", "preview-card"],
  ["sheet", "drawer"],
  ["command", "command-palette"],
  ["input-otp", "otp-field"],
  ["radio-group", "radio"],
  ["attachment", "prompt-input"],
];

const settingRow = "flex items-center justify-between gap-6 py-3";

/** Where notifications go, and the dialog that changes it. */
function EmailRow() {
  return (
    <div class={settingRow}>
      <div class="grid gap-1">
        <span class="text-sm font-medium">Email</span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          ada@example.com
          <Badge variant="outline">Verified</Badge>
        </span>
      </div>
      <Dialog.Root>
        <Dialog.Trigger size="sm">Change</Dialog.Trigger>
        <Dialog.Popup>
          <Dialog.Header>
            <Dialog.Title>Change email</Dialog.Title>
            <Dialog.Description>
              Where your notifications are sent.
            </Dialog.Description>
          </Dialog.Header>
          <Field.Root name="email">
            <Field.Label>Email</Field.Label>
            <Field.Control
              type="email"
              required
              defaultValue="ada@example.com"
            />
            <Field.Error match="valueMissing">
              Enter your email address.
            </Field.Error>
            <Field.Error match="typeMismatch">
              Enter an email address, such as ada@example.com.
            </Field.Error>
          </Field.Root>
          <Dialog.Footer>
            <Dialog.Close>Cancel</Dialog.Close>
            <Dialog.Close variant="primary">Update</Dialog.Close>
          </Dialog.Footer>
        </Dialog.Popup>
      </Dialog.Root>
    </div>
  );
}

/** Pausing every notification for a while. */
function MuteMenu() {
  return (
    <Menu.Root>
      <Menu.Trigger size="sm">Mute</Menu.Trigger>
      <Menu.Popup align="end">
        <Menu.Item>For an hour</Menu.Item>
        <Menu.Item>Until tomorrow</Menu.Item>
        <Menu.Separator />
        <Menu.CheckboxItem defaultChecked>Except mentions</Menu.CheckboxItem>
      </Menu.Popup>
    </Menu.Root>
  );
}

/** Why a setting cannot be changed. */
function ProductNewsPopover() {
  return (
    <Popover.Root>
      <Popover.Trigger
        variant="ghost"
        size="sm"
        aria-label="Why is product news off?"
      >
        Why?
      </Popover.Trigger>
      <Popover.Popup align="start">
        <Popover.Header>
          <Popover.Title>Product news</Popover.Title>
          <Popover.Description>
            Your organization turned it off. Ask an admin to turn it back on.
          </Popover.Description>
        </Popover.Header>
      </Popover.Popup>
    </Popover.Root>
  );
}

/** The sound a notification makes. */
function SoundRow() {
  return (
    <div class={settingRow}>
      <span id="sound" class="text-sm font-medium">
        Sound
      </span>
      <Select.Root name="sound" defaultValue="chime">
        <Select.Trigger aria-labelledby="sound" class="w-32">
          <Select.Value />
        </Select.Trigger>
        <Select.Popup align="end">
          <Select.Item value="chime">Chime</Select.Item>
          <Select.Item value="ping">Ping</Select.Item>
          <Select.Item value="none">None</Select.Item>
        </Select.Popup>
      </Select.Root>
    </div>
  );
}

/** The demo at the top: a card of settings, built only from the look's components. */
function SettingsCard() {
  return (
    <div class="w-full max-w-md rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <div class="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 class="m-0 text-base font-semibold">Notifications</h2>
          <p class="mt-1 mb-0 text-sm text-muted-foreground">
            Choose what reaches you, and how.
          </p>
        </div>
        <MuteMenu />
      </div>
      <Tabs.Root>
        <Tabs.List aria-label="Notifications">
          <Tabs.Tab value="general">General</Tabs.Tab>
          <Tabs.Tab value="quiet">Quiet hours</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="general" class="divide-y">
          <label class={settingRow}>
            <span class="text-sm font-medium">Comments on your posts</span>
            <Switch.Root name="comments" defaultChecked>
              <Switch.Thumb />
            </Switch.Root>
          </label>
          <label class={settingRow}>
            <span class="text-sm font-medium">Weekly summary</span>
            <Switch.Root name="summary">
              <Switch.Thumb />
            </Switch.Root>
          </label>
          {/* Not a <label>, whose clicks would go to the Popover's Trigger. */}
          <div class={settingRow}>
            <div class="flex items-center gap-1">
              <span id="product-news" class="text-sm font-medium">
                Product news
              </span>
              <ProductNewsPopover />
            </div>
            <Switch.Root name="news" disabled aria-labelledby="product-news">
              <Switch.Thumb />
            </Switch.Root>
          </div>
          <SoundRow />
          <EmailRow />
        </Tabs.Panel>
        <Tabs.Panel value="quiet">
          <label class={settingRow}>
            <span class="text-sm font-medium">Every night, 22:00 to 07:00</span>
            <Switch.Root name="quiet">
              <Switch.Thumb />
            </Switch.Root>
          </label>
          <p class="m-0 text-sm text-muted-foreground">
            Notifications wait until the morning.
          </p>
        </Tabs.Panel>
      </Tabs.Root>
      <div class="mt-4 flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Save</Button>
      </div>
    </div>
  );
}

export default function ShadcnLook() {
  const components = lookComponents.shadcn;
  return (
    <main>
      <PageHead
        title={lookTitle("shadcn")}
        description="Menhir's SolidJS components in the shadcn look, styled with Tailwind CSS v4: copy each one's source, or install it with the shadcn CLI."
        structuredData={breadcrumbs([{ name: "shadcn look", path: "/shadcn" }])}
      />
      <h1>The shadcn look</h1>
      <p>
        Menhir's components in the look of shadcn/ui's default theme
        ("new-york", neutral), styled with Tailwind CSS v4. Each one is a file
        for your app: copy its source, or install it with the shadcn CLI. It
        then is your code, built on Menhir's unstyled parts, which keep the
        behaviour and accessibility.
      </p>
      <LiveExample styling="tailwind" look="shadcn">
        <SettingsCard />
      </LiveExample>

      <Section id="setup" title="Setup">
        <p>
          The components use the token names a shadcn/ui app already has, such
          as <code>bg-primary</code> and <code>ring-ring/50</code>, so an app
          that has shadcn/ui's theme needs nothing more. An app without one
          installs the look's tokens, light and dark:
        </p>
        <InstallCommand
          run={`shadcn@latest add ${siteUrl}${registryPath("shadcn", "tokens")}`}
          fullWidth
        />
        <p>
          Then import <code>tokens.css</code> after Tailwind, and put{" "}
          <code>data-look="shadcn"</code> on <code>&lt;html&gt;</code>, with{" "}
          <code>class="bg-background text-foreground"</code> on{" "}
          <code>&lt;body&gt;</code>. The tokens follow the CSS{" "}
          <code>color-scheme</code>. With Menhir's{" "}
          <a href="/docs/utilities/color-scheme">color-scheme utility</a>, set
          it from the scheme the reader chose, and give Tailwind's{" "}
          <code>dark</code> variant the same condition. Declare the light scheme
          too: a production build for browsers without <code>light-dark()</code>
          , Vite's default, needs it.
        </p>
        <CodeBlock code={darkVariant} />
      </Section>

      <Section id="components" title="Components">
        <ul class="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          <For each={components}>
            {(component) => (
              <li class="flex flex-col rounded-lg border border-stone-200 dark:border-stone-800">
                <div
                  class="live-example flex min-h-32 flex-1 items-center justify-center p-6"
                  data-look="shadcn"
                >
                  {examples[component.slug]!()}
                </div>
                <a
                  href={lookPath("shadcn", component.slug)}
                  class="border-t border-stone-200 px-4 py-3 font-medium dark:border-stone-800"
                >
                  {component.name}
                </a>
              </li>
            )}
          </For>
        </ul>
        <p>
          Every other Menhir component has a recipe in the look, in the{" "}
          <a href="/docs/styling">styling skill</a>, until it gets a component
          here.
        </p>
      </Section>

      <Section id="names" title="shadcn/ui's names">
        <p>
          Each component keeps Menhir's name and parts, so its page in the docs
          describes it as it is. Where shadcn/ui names one differently:
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">shadcn/ui</th>
              <th scope="col">Menhir</th>
            </tr>
          </thead>
          <tbody>
            <For each={names}>
              {([theirs, ours]) => (
                <tr>
                  <td>
                    <code>{theirs}</code>
                  </td>
                  <td>
                    <a href={namedComponentPath("shadcn", ours)}>
                      <code>{ours}</code>
                    </a>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </Section>
    </main>
  );
}
