import { For } from "solid-js";

import { Tabs } from "../../../looks/bootstrap/components/tabs";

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
    <Tabs.Root style={{ width: "20rem", "max-width": "100%" }}>
      <Tabs.List aria-label="Settings">
        <For each={sections}>
          {(section) => (
            <Tabs.Tab value={section.value}>{section.name}</Tabs.Tab>
          )}
        </For>
      </Tabs.List>
      <For each={sections}>
        {(section) => (
          <Tabs.Panel value={section.value}>{section.content}</Tabs.Panel>
        )}
      </For>
    </Tabs.Root>
  );
}
