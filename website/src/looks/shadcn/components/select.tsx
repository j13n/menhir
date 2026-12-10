import type { JSX } from "@solidjs/web";
import { Select as SelectPrimitive } from "menhir/select";
import { type ComponentProps, omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/select
//
// Menhir's Select, styled. Its parts, props and keyboard behaviour:
// https://menhir-ui.com/docs/components/select
//
// <Select.Root name="fruit" defaultValue="apple">
//   <Select.Trigger aria-label="Fruit">
//     <Select.Value placeholder="Pick a fruit" />
//   </Select.Trigger>
//   <Select.Popup>
//     <Select.Item value="apple">Apple</Select.Item>
//     <Select.Item value="cherry" disabled>Cherry</Select.Item>
//     <Select.Separator />
//     <Select.Group>
//       <Select.GroupLabel>Citrus</Select.GroupLabel>
//       <Select.Item value="lemon">Lemon</Select.Item>
//     </Select.Group>
//   </Select.Popup>
// </Select.Root>
//
// - Trigger adds the chevron after its children. In the look's Field, it
//   joins as the Control's `render`, inside the Root:
//   `<Field.Control render={Select.Trigger}><Select.Value /></Field.Control>`,
//   and takes the Field's invalid state.
// - Item adds its indicator after its children, a check shown while it is
//   selected.
// - Separator is a `<div aria-hidden="true">`: a listbox holds only options
//   and groups, so it is hidden from assistive technology.
//
// A class passed to a part is added to its own. The Trigger's width and
// height are set in `[:where(&)]`, which a passed class such as `w-48`
// overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

const Root = SelectPrimitive.Root;
const Group = SelectPrimitive.Group;

function Trigger(props: ComponentProps<typeof SelectPrimitive.Trigger>) {
  const rest = omit(props, "class", "children");
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      {...rest}
      class={[
        "flex items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30 dark:hover:bg-input/50 motion-reduce:transition-none [:where(&)]:h-9 [:where(&)]:w-full",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:ring-destructive/40",
        props.class,
      ]}
    >
      {props.children}
      <svg
        data-slot="select-chevron"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-4 shrink-0 opacity-50"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </SelectPrimitive.Trigger>
  );
}

function Value(props: ComponentProps<typeof SelectPrimitive.Value>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      {...rest}
      class={["truncate data-placeholder:text-muted-foreground", props.class]}
    />
  );
}

function Popup(props: ComponentProps<typeof SelectPrimitive.Popup>) {
  const rest = omit(props, "class", "sideOffset");
  return (
    <SelectPrimitive.Popup
      data-slot="select-popup"
      sideOffset={props.sideOffset ?? 4}
      {...rest}
      class={[
        "max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
        "transition-[opacity,scale] duration-150 data-closed:scale-95 data-closed:opacity-0 motion-reduce:transition-none starting:data-open:scale-95 starting:data-open:opacity-0",
        props.class,
      ]}
    />
  );
}

function Item(props: ComponentProps<typeof SelectPrimitive.Item>) {
  const rest = omit(props, "class", "children");
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      {...rest}
      class={[
        "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 ps-2 pe-8 text-sm outline-hidden select-none data-active:bg-accent data-active:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        props.class,
      ]}
    >
      {props.children}
      <SelectPrimitive.ItemIndicator
        data-slot="select-item-indicator"
        class="pointer-events-none absolute inset-e-2 flex size-3.5 items-center justify-center data-unselected:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-4"
        >
          <path d="M4 12l5 5L20 6" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function GroupLabel(props: ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  const rest = omit(props, "class");
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      {...rest}
      class={["px-2 py-1.5 text-xs text-muted-foreground", props.class]}
    />
  );
}

function Separator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="select-separator"
      aria-hidden="true"
      {...rest}
      class={["pointer-events-none -mx-1 my-1 h-px bg-border", props.class]}
    />
  );
}

export const Select = {
  Root,
  Trigger,
  Value,
  Popup,
  Item,
  Group,
  GroupLabel,
  Separator,
};
