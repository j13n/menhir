import { Tabs as TabsPrimitive } from "menhir/tabs";
import { type ComponentProps, omit } from "solid-js";

import styles from "./tabs.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/tabs
//
// Menhir's Tabs, styled as Bootstrap's .nav-tabs. Its parts, props and
// keyboard behaviour: https://menhir-ui.com/docs/components/tabs
//
// <Tabs.Root>
//   <Tabs.List aria-label="Settings">
//     <Tabs.Tab value="account">Account</Tabs.Tab>
//     <Tabs.Tab value="billing">Billing</Tabs.Tab>
//   </Tabs.List>
//   <Tabs.Panel value="account">Your name, email address and language.</Tabs.Panel>
//   <Tabs.Panel value="billing">Your plan, payment method and invoices.</Tabs.Panel>
// </Tabs.Root>
//
// - The selected Tab joins its Panel in the background's colour,
//   `var(--bs-body-bg)`: put the tabs on a surface of that colour, such as
//   the page or a card.
//
// A class passed to a part is added to its own. The Panel's padding is set
// in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

function List(props: ComponentProps<typeof TabsPrimitive.List>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      {...rest}
      class={[styles.list, props.class]}
    />
  );
}

function Tab(props: ComponentProps<typeof TabsPrimitive.Tab>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      {...rest}
      class={[styles.tab, props.class]}
    />
  );
}

function Panel(props: ComponentProps<typeof TabsPrimitive.Panel>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      {...rest}
      class={[styles.panel, props.class]}
    />
  );
}

export const Tabs = { Root, List, Tab, Panel };
