import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

import card from "../../components/BootstrapCard.module.css";
import CodeBlock from "../../components/CodeBlock";
import { LiveExample } from "../../components/ComponentExample";
import InstallCommand from "../../components/InstallCommand";
import PageHead from "../../components/PageHead";
import Section from "../../components/Section";
import BadgeExample from "../../examples/badge/bootstrap/BadgeExample";
import ButtonExample from "../../examples/button/bootstrap/ButtonExample";
import DialogExample from "../../examples/dialog/bootstrap/DialogExample";
import FieldExample from "../../examples/field/bootstrap/FieldExample";
import MenuExample from "../../examples/menu/bootstrap/MenuExample";
import PopoverExample from "../../examples/popover/bootstrap/PopoverExample";
import PromptInputExample from "../../examples/prompt-input/bootstrap/PromptInputExample";
import SelectExample from "../../examples/select/bootstrap/SelectExample";
import SwitchExample from "../../examples/switch/bootstrap/SwitchExample";
import TabsExample from "../../examples/tabs/bootstrap/TabsExample";
import { css } from "../../highlight";
import { Badge } from "../../looks/bootstrap/components/badge";
import { Button } from "../../looks/bootstrap/components/button";
import { Dialog } from "../../looks/bootstrap/components/dialog";
import { Field } from "../../looks/bootstrap/components/field";
import { Menu } from "../../looks/bootstrap/components/menu";
import { Popover } from "../../looks/bootstrap/components/popover";
import { Select } from "../../looks/bootstrap/components/select";
import { Switch } from "../../looks/bootstrap/components/switch";
import { Tabs } from "../../looks/bootstrap/components/tabs";
import {
  lookComponents,
  lookPath,
  namedComponentPath,
  registryPath,
} from "../../looks/components";
import { breadcrumbs, lookTitle } from "../../pageHead";
import { siteUrl } from "../../site";

const colorScheme = css`:root {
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

/** What Bootstrap calls a component, where Menhir's name differs. */
const names = [
  ["Collapse", "collapsible"],
  ["Dropdowns", "menu"],
  ["Input group", "prompt-input"],
  ["Modal", "dialog"],
  ["Navs and tabs", "tabs"],
  ["Offcanvas", "drawer"],
  ["Range", "slider"],
];

/** Where notifications go, and the dialog that changes it. */
function EmailRow() {
  return (
    <div class={card.row}>
      <div>
        Email
        <div class={card.muted}>
          ada@example.com{" "}
          <Badge variant="success" pill>
            Verified
          </Badge>
        </div>
      </div>
      <Dialog.Root>
        <Dialog.Trigger size="sm">Change</Dialog.Trigger>
        <Dialog.Popup>
          <Dialog.Header>
            <Dialog.Title>Change email</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>
              Where your notifications are sent.
            </Dialog.Description>
            <Field.Root name="email" class={card.field}>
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
          </Dialog.Body>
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
        variant="outline"
        size="sm"
        aria-label="Why is product news off?"
      >
        Why?
      </Popover.Trigger>
      <Popover.Popup align="start">
        <Popover.Title>Product news</Popover.Title>
        <Popover.Body>
          <Popover.Description>
            Your organization turned it off. Ask an admin to turn it back on.
          </Popover.Description>
        </Popover.Body>
      </Popover.Popup>
    </Popover.Root>
  );
}

/** The sound a notification makes. */
function SoundRow() {
  return (
    <div class={card.row}>
      <span id="sound">Sound</span>
      <Select.Root name="sound" defaultValue="chime">
        <Select.Trigger aria-labelledby="sound" class={card.select}>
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
    <div class={card.card}>
      <div class={[card.body, card.header]}>
        <div>
          <h2 class={card.title}>Notifications</h2>
          <p class={card.text}>Choose what reaches you, and how.</p>
        </div>
        <MuteMenu />
      </div>
      <Tabs.Root>
        <Tabs.List aria-label="Notifications" class={card.tabList}>
          <Tabs.Tab value="general">General</Tabs.Tab>
          <Tabs.Tab value="quiet">Quiet hours</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="general" class={card.tabPanel}>
          <ul class={card.list}>
            <li>
              <label class={card.row}>
                Comments on your posts
                <Switch.Root name="comments" defaultChecked>
                  <Switch.Thumb />
                </Switch.Root>
              </label>
            </li>
            <li>
              <label class={card.row}>
                Weekly summary
                <Switch.Root name="summary">
                  <Switch.Thumb />
                </Switch.Root>
              </label>
            </li>
            <li>
              {/* Not a <label>, whose clicks would go to the Popover's Trigger. */}
              <div class={card.row}>
                <span class={card.rowText}>
                  <span id="product-news">Product news</span>
                  <ProductNewsPopover />
                </span>
                <Switch.Root
                  name="news"
                  disabled
                  aria-labelledby="product-news"
                >
                  <Switch.Thumb />
                </Switch.Root>
              </div>
            </li>
            <li>
              <SoundRow />
            </li>
            <li>
              <EmailRow />
            </li>
          </ul>
        </Tabs.Panel>
        <Tabs.Panel value="quiet" class={card.tabPanel}>
          <label class={card.row}>
            Every night, 22:00 to 07:00
            <Switch.Root name="quiet">
              <Switch.Thumb />
            </Switch.Root>
          </label>
          <p class={card.note}>Notifications wait until the morning.</p>
        </Tabs.Panel>
      </Tabs.Root>
      <div class={card.footer}>
        <Button variant="secondary">Cancel</Button>
        <Button>Save</Button>
      </div>
    </div>
  );
}

export default function BootstrapLook() {
  const components = lookComponents.bootstrap;
  return (
    <main>
      <PageHead
        title={lookTitle("Bootstrap")}
        description="Menhir's SolidJS components in the Bootstrap look, styled with CSS modules: copy each one's source, or install it with the shadcn CLI."
        structuredData={breadcrumbs([
          { name: "Bootstrap look", path: "/bootstrap" },
        ])}
      />
      <h1>The Bootstrap look</h1>
      <p>
        Menhir's components in the look of Bootstrap 5.3's default theme, each
        styled with a CSS module and without <code>bootstrap.css</code>. Each
        one is a file for your app: copy its source, or install it with the
        shadcn CLI. It then is your code, built on Menhir's unstyled parts,
        which keep the behaviour and accessibility.
      </p>
      <LiveExample styling="css" look="bootstrap">
        <SettingsCard />
      </LiveExample>

      <Section id="setup" title="Setup">
        <p>
          The components read Bootstrap's variables, such as{" "}
          <code>--bs-primary</code> and <code>--bs-border-radius</code>, from
          the look's tokens, light and dark. Installing a component brings them,
          as <code>tokens.css</code>; to install them alone:
        </p>
        <InstallCommand
          run={`shadcn@latest add ${siteUrl}${registryPath("bootstrap", "tokens")}`}
          fullWidth
        />
        <p>
          Import <code>tokens.css</code> from the app's main stylesheet, and put{" "}
          <code>data-look="bootstrap"</code> on <code>&lt;html&gt;</code>: the
          element that has it gets the tokens, and Bootstrap's font, text colour
          and background. Each component imports its CSS module, which Vite
          supports with no setup. The tokens follow the CSS{" "}
          <code>color-scheme</code>. With Menhir's{" "}
          <a href="/docs/utilities/color-scheme">color-scheme utility</a>, set
          it from the scheme the reader chose, and declare the light one too: a
          production build for browsers without <code>light-dark()</code>,
          Vite's default, needs it.
        </p>
        <CodeBlock code={colorScheme} />
      </Section>

      <Section id="components" title="Components">
        <ul class="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          <For each={components}>
            {(component) => (
              <li class="flex flex-col rounded-lg border border-stone-200 dark:border-stone-800">
                <div class="flex min-h-32 flex-1 items-center justify-center p-6">
                  <div
                    class="live-example unstyled-example"
                    data-look="bootstrap"
                  >
                    {examples[component.slug]!()}
                  </div>
                </div>
                <a
                  href={lookPath("bootstrap", component.slug)}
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

      <Section id="names" title="Bootstrap's names">
        <p>
          Each component keeps Menhir's name and parts, so its page in the docs
          describes it as it is. Where Bootstrap names one differently:
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Bootstrap</th>
              <th scope="col">Menhir</th>
            </tr>
          </thead>
          <tbody>
            <For each={names}>
              {([theirs, ours]) => (
                <tr>
                  <td>{theirs}</td>
                  <td>
                    <a href={namedComponentPath("bootstrap", ours)}>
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
