import { For } from "solid-js";
import { Select } from "menhir/select";
import { createTheme } from "menhir/theme/local-storage";

import { themeOptions } from "../themes";
import "./theme-picker.css";

type Theme = (typeof themeOptions.themes)[number];

/** A Select of the themes, above a preview drawn in the chosen one. */
export default function ThemePicker() {
  const theme = createTheme(themeOptions);

  return (
    <div class="theme-picker">
      <div class="theme-field">
        <label for="theme-picker-css">Theme</label>
        <Select.Root
          value={theme.theme()}
          onValueChange={(value) => value && theme.setTheme(value as Theme)}
        >
          <Select.Trigger class="theme-trigger" id="theme-picker-css">
            <Select.Value />
          </Select.Trigger>
          <Select.Popup class="theme-popup" sideOffset={4}>
            <For each={themeOptions.themes}>
              {(name) => (
                <Select.Item class="theme-item" value={name}>
                  <Select.ItemIndicator class="theme-indicator">
                    ✓
                  </Select.ItemIndicator>
                  {name}
                </Select.Item>
              )}
            </For>
          </Select.Popup>
        </Select.Root>
      </div>
      <p class="theme-preview">Styled from the attribute on &lt;html&gt;.</p>
    </div>
  );
}
