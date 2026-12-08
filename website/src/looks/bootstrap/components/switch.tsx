import { Switch as SwitchPrimitive } from "menhir/switch";
import { type ComponentProps, omit } from "solid-js";

import styles from "./switch.module.css";

// Menhir · Bootstrap look · MIT. Styled after Bootstrap (MIT, © The Bootstrap
// Authors). https://menhir-ui.com/bootstrap/switch
//
// Menhir's Switch, styled. Its parts, props and data attributes:
// https://menhir-ui.com/docs/components/switch
//
// <label style={{ display: "inline-flex", "align-items": "center", gap: "0.5em" }}>
//   <Switch.Root name="wifi" defaultChecked>
//     <Switch.Thumb />
//   </Switch.Root>
//   Wi-Fi
// </label>
//
// A class passed to a part is added to its own. The switch takes its size
// from the text around it, as Bootstrap's does; its width, height and font
// are set in `:where()`, which a passed class overrides.
//
// This notice follows the imports, since the shadcn CLI drops comments above
// them.

function Root(props: ComponentProps<typeof SwitchPrimitive.Root>) {
  const rest = omit(props, "class");
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      {...rest}
      class={[styles.track, props.class]}
    />
  );
}

function Thumb(props: ComponentProps<typeof SwitchPrimitive.Thumb>) {
  const rest = omit(props, "class");
  return (
    <SwitchPrimitive.Thumb
      data-slot="switch-thumb"
      {...rest}
      class={[styles.thumb, props.class]}
    />
  );
}

export const Switch = { Root, Thumb };
