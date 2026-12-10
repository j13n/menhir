import { For } from "solid-js";

import { Tabs } from "../../../looks/shadcn/components/tabs";

const sections = [
  {
    value: "account",
    name: "Account",
    content: "Your name, email address and language.",
  },
  {
    value: "billing",
    name: "Billing",
    content: "Your plan, payment method and invoices.",
  },
  {
    value: "security",
    name: "Security",
    content: "Your password, passkeys and signed-in devices.",
  },
];

export default function TabsExample() {
  return (
    <Tabs.Root class="w-80 max-w-full">
      <Tabs.List aria-label="Settings">
        <For each={sections}>
          {(section) => (
            <Tabs.Tab value={section.value}>{section.name}</Tabs.Tab>
          )}
        </For>
      </Tabs.List>
      <For each={sections}>
        {(section) => (
          <Tabs.Panel
            value={section.value}
            class="rounded-xl border bg-card p-6 text-sm text-card-foreground shadow-sm"
          >
            {section.content}
          </Tabs.Panel>
        )}
      </For>
    </Tabs.Root>
  );
}
