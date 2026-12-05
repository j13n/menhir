import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { cleanup, render, within } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import { PackageManagerProvider } from "./components/PackageManager";
import { pickPackageManager } from "./pickPackageManager";
// Kept outside src/routes so the file-system router never sees it as a page.
import GettingStarted from "./routes/docs/getting-started";
import { untimedAttribution } from "./untimedAttribution";

/** The page in the provider App.tsx puts around every page. */
function setup() {
  const result = render(() => (
    <PackageManagerProvider>
      <GettingStarted />
    </PackageManagerProvider>
  ));
  flush();
  return result;
}

/** The text of each install command in a section. */
const commandsIn = (section: HTMLElement) =>
  [...section.querySelectorAll("code")].map((code) => code.textContent);

describe("getting started page", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  test("says where the project stands", () => {
    const { getByRole } = setup();
    expect(getByRole("heading", { level: 1 })).toHaveTextContent(
      "Getting started",
    );
    const status = getByRole("region", { name: "Status" });
    expect(status).toHaveTextContent(
      "the API may change between minor versions",
    );
  });

  test("shows how to install Menhir and its peer dependencies", () => {
    const { getByRole } = setup();
    const install = getByRole("region", { name: "Install" });
    const triggers = within(install).getAllByRole("combobox", {
      name: "Package manager",
    });
    expect(triggers.map((trigger) => trigger.textContent)).toEqual([
      "pnpm",
      "pnpm",
    ]);
    expect(commandsIn(install)).toEqual([
      "pnpm add menhir",
      "pnpm add solid-js @solidjs/web",
    ]);
    // Each picker is described by its own command.
    expect(triggers[1]).toHaveAccessibleDescription(
      "pnpm add solid-js @solidjs/web",
    );
  });

  test("switches both install commands when either picker changes", async () => {
    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole, unmount } = setup();
        const install = getByRole("region", { name: "Install" });
        const [first, second] = within(install).getAllByRole("combobox", {
          name: "Package manager",
        });

        await pickPackageManager(second, "deno");
        expect(first).toHaveTextContent("deno");
        expect(second).toHaveTextContent("deno");
        expect(commandsIn(install)).toEqual([
          "deno add npm:menhir",
          "deno add npm:solid-js npm:@solidjs/web",
        ]);

        await pickPackageManager(first, "yarn");
        expect(commandsIn(install)).toEqual([
          "yarn add menhir",
          "yarn add solid-js @solidjs/web",
        ]);
        expect(localStorage.getItem("package-manager")).toBe("yarn");
        unmount();
      },
      { attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });

  test("shows a first component imported from its own entry point", () => {
    const { getByRole } = setup();
    const usage = getByRole("region", { name: "Your first component" });
    expect(usage.querySelector("pre code")).toHaveTextContent(
      'import { Switch } from "menhir/switch";',
    );
  });

  test("says how to give an agent both skills", () => {
    const { getByRole } = setup();
    const install = getByRole("region", { name: "Give your agent the skills" });
    const [instructions, copy] = [...install.querySelectorAll("pre code")].map(
      (code) => code.textContent,
    );
    expect(instructions).toBe(
      "To wire up Menhir components, follow node_modules/menhir/skills/menhir/SKILL.md.\nTo style Menhir components in an app with no styles yet, or in a look such as the shadcn look or the Bootstrap look, follow node_modules/menhir/skills/menhir-styling/SKILL.md.",
    );
    expect(copy).toBe(
      "cp -r node_modules/menhir/skills/menhir node_modules/menhir/skills/menhir-styling .claude/skills/",
    );
    expect(
      within(install).getByRole("link", { name: "Styling" }),
    ).toHaveAttribute("href", "/docs/styling");
  });

  test("links on to the components", () => {
    const { getByRole } = setup();
    expect(getByRole("link", { name: "all components" })).toHaveAttribute(
      "href",
      "/docs/components",
    );
    expect(getByRole("link", { name: "bundle size" })).toHaveAttribute(
      "href",
      "/docs/bundle-size",
    );
  });
});
