import { Tabs as TabsPrimitive } from "menhir/tabs";
import { type ComponentProps, omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/tabs
//
// Menhir's Tabs, styled. Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/tabs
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
// - List is the muted track, and the selected Tab is raised on it.
// - Panel is plain, as shadcn/ui's TabsContent is, with the focus ring:
//   pass it a card's classes, or put a card in it.
//
// A class passed to a part is added to its own. The Root's gap, the List's
// height and the Panel's radius are set in `[:where(&)]`, which a passed
// class such as `h-10` overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof TabsPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      {...rest}
      class={["flex flex-col [:where(&)]:gap-2", props.class]}
    />
  );
}

function List(props: ComponentProps<typeof TabsPrimitive.List>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      {...rest}
      class={[
        "inline-flex w-fit items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground [:where(&)]:h-9",
        props.class,
      ]}
    />
  );
}

function Tab(props: ComponentProps<typeof TabsPrimitive.Tab>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      {...rest}
      class={[
        "inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-all outline-none",
        "text-foreground/60 hover:text-foreground dark:text-muted-foreground dark:hover:text-foreground",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-selected:bg-background data-selected:text-foreground data-selected:shadow-sm dark:data-selected:border-input dark:data-selected:bg-input/30 dark:data-selected:text-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none",
        props.class,
      ]}
    />
  );
}

function Panel(props: ComponentProps<typeof TabsPrimitive.Panel>) {
  const rest = omit(props, "class");
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-panel"
      {...rest}
      class={[
        "flex-1 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [:where(&)]:rounded-md",
        props.class,
      ]}
    />
  );
}

export const Tabs = { Root, List, Tab, Panel };
