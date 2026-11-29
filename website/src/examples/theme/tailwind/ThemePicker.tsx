import { For } from "solid-js";
import { Select } from "menhir/select";
import { createTheme } from "menhir/theme/local-storage";

import { themeOptions } from "../themes";

type Theme = (typeof themeOptions.themes)[number];

const item =
  "flex cursor-default items-center gap-2 rounded px-2 py-1.5 select-none data-active:bg-stone-100 dark:data-active:bg-stone-800";

/** A Select of the themes, above a preview drawn in the chosen one. */
export default function ThemePicker() {
  const theme = createTheme(themeOptions);

  return (
    <div class="grid justify-items-start gap-3">
      <div class="flex flex-col gap-1.5 text-sm">
        <label for="theme-picker-tailwind">Theme</label>
        <Select.Root
          value={theme.theme()}
          onValueChange={(value) => value && theme.setTheme(value as Theme)}
        >
          <Select.Trigger
            id="theme-picker-tailwind"
            class="flex min-w-40 cursor-pointer items-center justify-between gap-2 rounded-md border border-stone-300 px-3 py-1.5 after:content-['▾'] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 dark:border-stone-600"
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Popup
            sideOffset={4}
            class="m-0 max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-stone-200 bg-white p-1 text-sm text-inherit shadow-lg transition-[opacity,scale] duration-100 data-closed:scale-95 data-closed:opacity-0 dark:border-stone-700 dark:bg-stone-900 starting:data-open:scale-95 starting:data-open:opacity-0"
          >
            <For each={themeOptions.themes}>
              {(name) => (
                <Select.Item class={item} value={name}>
                  <Select.ItemIndicator class="w-3 data-unselected:invisible">
                    ✓
                  </Select.ItemIndicator>
                  {name}
                </Select.Item>
              )}
            </For>
          </Select.Popup>
        </Select.Root>
      </div>
      {/* Paper by default; in-[…] styles the other themes from the
          attribute on <html>. */}
      <p class="m-0 rounded-lg bg-amber-50 p-4 text-amber-950 in-[[data-theme=forest]]:bg-emerald-900 in-[[data-theme=forest]]:text-emerald-50 in-[[data-theme=slate]]:bg-slate-800 in-[[data-theme=slate]]:text-slate-100">
        Styled from the attribute on &lt;html&gt;.
      </p>
    </div>
  );
}
