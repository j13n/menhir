import { Select } from "menhir/select";
import { Separator } from "menhir/separator";
import {
  createMemo,
  createUniqueId,
  For,
  onSettled,
  useContext,
} from "solid-js";

import CopyButton from "./CopyButton";
import {
  installCommand,
  isPackageManager,
  PackageManagerContext,
  packageManagers,
  runCommand,
} from "./PackageManager";

const item =
  "flex cursor-default items-center justify-between gap-4 rounded px-2 py-1.5 select-none data-active:bg-stone-200/70 dark:data-active:bg-stone-800";

/**
 * The command that installs packages, or runs one, with a Select for the
 * package manager and a button that copies the command. Every picker inside
 * one PackageManagerProvider shows the same package manager.
 */
export default function InstallCommand(props: {
  /** The packages to add. */
  packages?: readonly string[];
  /** In place of packages, a package to run and its arguments, such as `shadcn@latest add <url>`. */
  run?: string;
  /** Fills the width, as a code block does, instead of fitting its command. */
  fullWidth?: boolean;
}) {
  const choice = useContext(PackageManagerContext);
  // The server and hydration render pnpm; a saved choice replaces it after.
  onSettled(() => choice.restore());

  // Never null: selecting the selected item only closes the list.
  const choose = (name: string | null) => {
    if (isPackageManager(name)) choice.choose(name);
  };
  const command = createMemo(() =>
    props.run === undefined
      ? installCommand(choice.manager(), props.packages ?? [])
      : runCommand(choice.manager(), props.run),
  );
  // Tells apart the pickers and buttons of several commands on one page.
  const commandId = createUniqueId();

  return (
    <div
      class={[
        "items-center py-1.5 pr-2 pl-1.5 font-mono text-sm",
        props.fullWidth
          ? // The colours and corners of the docs pages' code blocks, `pre`
            // in App.css.
            "my-3 flex rounded bg-stone-200/60 dark:bg-stone-900"
          : "inline-flex rounded-lg bg-stone-200/70 dark:bg-stone-800/70",
      ]}
    >
      <Select.Root value={choice.manager()} onValueChange={choose}>
        <Select.Trigger
          aria-label="Package manager"
          aria-describedby={commandId}
          class="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-stone-600 after:text-xs after:content-['▾'] hover:bg-stone-300/70 focus-visible:outline-2 focus-visible:outline-stone-500 dark:text-stone-300 dark:hover:bg-stone-700"
        >
          <Select.Value />
        </Select.Trigger>
        <Select.Popup
          sideOffset={6}
          class="m-0 min-w-32 rounded-lg border border-stone-200 bg-white p-1 font-mono text-sm text-inherit shadow-lg transition-opacity duration-100 data-closed:opacity-0 dark:border-stone-800 dark:bg-stone-900 starting:data-open:opacity-0"
        >
          <For each={packageManagers}>
            {(pm) => (
              <Select.Item value={pm.name} class={item}>
                {pm.name}
                <Select.ItemIndicator class="data-unselected:invisible">
                  ✓
                </Select.ItemIndicator>
              </Select.Item>
            )}
          </For>
        </Select.Popup>
      </Select.Root>
      <Separator.Root
        orientation="vertical"
        class="mr-3 ml-1 h-5 w-px bg-stone-300 dark:bg-stone-700"
      />
      <code
        id={commandId}
        class={props.fullWidth ? "mr-3 min-w-0 flex-1" : "mr-3"}
      >
        {command()}
      </code>
      <CopyButton
        getText={command}
        label="Copy"
        aria-label="Copy install command"
        aria-describedby={commandId}
        class="rounded px-2 py-1 font-sans text-xs text-stone-600 hover:bg-stone-300/70 dark:text-stone-300 dark:hover:bg-stone-700"
      />
    </div>
  );
}
