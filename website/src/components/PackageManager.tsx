import { createContext, createSignal, type ParentProps } from "solid-js";

/** The package managers, in the order listed, and how each adds packages. */
export const packageManagers = [
  { name: "npm", add: "npm install", prefix: "", run: "npx " },
  { name: "pnpm", add: "pnpm add", prefix: "", run: "pnpm dlx " },
  { name: "yarn", add: "yarn add", prefix: "", run: "yarn dlx " },
  { name: "bun", add: "bun add", prefix: "", run: "bunx --bun " },
  // Deno adds and runs a package from npm with `npm:` before its name.
  { name: "deno", add: "deno add", prefix: "npm:", run: "deno run -A npm:" },
] as const;

export type PackageManager = (typeof packageManagers)[number]["name"];

/** The command with which a package manager adds packages. */
export function installCommand(
  manager: PackageManager,
  packages: readonly string[],
) {
  const pm = packageManagers.find((pm) => pm.name === manager)!;
  return [pm.add, ...packages.map((pkg) => pm.prefix + pkg)].join(" ");
}

/**
 * The command with which a package manager runs a package without adding
 * it: `run` is the package and its arguments, such as
 * `shadcn@latest add <url>`.
 */
export function runCommand(manager: PackageManager, run: string) {
  return packageManagers.find((pm) => pm.name === manager)!.run + run;
}

export const isPackageManager = (name: unknown): name is PackageManager =>
  packageManagers.some((pm) => pm.name === name);

/** The localStorage key the chosen package manager is saved under. */
export const packageManagerKey = "package-manager";

export type PackageManagerChoice = {
  /** The chosen package manager. */
  manager: () => PackageManager;
  /** Chooses a package manager, and saves the choice. */
  choose: (manager: PackageManager) => void;
  /**
   * Replaces the initial choice with the one saved on an earlier visit, the
   * first time it is called; later calls do nothing. Called once a picker
   * has hydrated, since the server renders the initial choice.
   */
  restore: () => void;
};

/** The package manager chosen for every InstallCommand inside it. */
export const PackageManagerContext = createContext<PackageManagerChoice>();

/**
 * Holds one package manager choice for the InstallCommands inside it, so
 * choosing yarn in one changes them all, on this page and on the pages
 * navigated to after it. A `storage` event would not reach the tab that
 * wrote.
 */
export function PackageManagerProvider(props: ParentProps) {
  const [manager, setManager] = createSignal<PackageManager>("pnpm");
  let restored = false;

  const choice: PackageManagerChoice = {
    manager,
    choose(name) {
      setManager(name);
      try {
        localStorage.setItem(packageManagerKey, name);
      } catch {
        // See below: the choice then lasts until the page is left.
      }
    },
    restore() {
      if (restored) return;
      restored = true;
      try {
        const saved = localStorage.getItem(packageManagerKey);
        if (isPackageManager(saved)) setManager(saved);
      } catch {
        // Storage can be unavailable, such as with cookies blocked.
      }
    },
  };

  return (
    <PackageManagerContext value={choice}>
      {props.children}
    </PackageManagerContext>
  );
}
