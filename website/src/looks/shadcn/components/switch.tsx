import { Switch as SwitchPrimitive } from "menhir/switch";
import { type ComponentProps, omit } from "solid-js";

// Menhir · shadcn look · MIT. Styled after shadcn/ui (MIT, © shadcn).
// https://menhir-ui.com/shadcn/switch
//
// Menhir's Switch, styled. Its parts, props and data attributes:
// https://menhir-ui.com/docs/components/switch
//
// <label class="flex items-center gap-2 text-sm font-medium">
//   <Switch.Root name="wifi" defaultChecked>
//     <Switch.Thumb />
//   </Switch.Root>
//   Wi-Fi
// </label>
//
// A class passed to a part is added to its own. Its size is set in
// `[:where(&)]`, which a passed class such as `h-6 w-11` overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof SwitchPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      {...rest}
      class={[
        "inline-flex shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none [:where(&)]:h-[1.15rem] [:where(&)]:w-8",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80",
        "data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none",
        props.class,
      ]}
    />
  );
}

function Thumb(props: ComponentProps<typeof SwitchPrimitive.Thumb>) {
  const rest = omit(props, "class");
  return (
    <SwitchPrimitive.Thumb
      data-slot="switch-thumb"
      {...rest}
      class={[
        "pointer-events-none block rounded-full bg-background ring-0 transition-transform [:where(&)]:size-4",
        "data-checked:translate-x-[calc(100%-2px)] data-unchecked:translate-x-0 motion-reduce:transition-none",
        "dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground",
        props.class,
      ]}
    />
  );
}

export const Switch = { Root, Thumb };
