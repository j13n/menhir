import { cleanup, render, within } from "@solidjs/testing-library";
import { createSignal, flush, Show } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import {
  packageManagerKey,
  PackageManagerProvider,
} from "./components/PackageManager";
import { pickPackageManager } from "./pickPackageManager";
// Kept outside src/routes so the file-system router never sees it as a page.
import GettingStarted from "./routes/docs/getting-started";
import Solid2 from "./routes/docs/solid-2";

/** The page in the provider App.tsx puts around every page. */
function setup() {
  const result = render(() => (
    <PackageManagerProvider>
      <Solid2 />
    </PackageManagerProvider>
  ));
  flush();
  return result;
}

describe("Solid 2.0 page", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  test("is titled for what people search for", () => {
    const { getByRole } = setup();
    expect(getByRole("heading", { level: 1 })).toHaveTextContent(
      "Accessible UI components for Solid 2.0",
    );
  });

  test("covers each way the components follow Solid 2.0", () => {
    const { getAllByRole } = setup();
    expect(
      getAllByRole("heading", { level: 2 }).map((h) => h.textContent),
    ).toEqual([
      "What it needs",
      "Props are read where they are used",
      "Another element: the render prop",
      "Controlled and uncontrolled state",
      "Async data under Loading",
      "Server rendering and hydration",
      "Popups without a Portal",
      "Small bundles",
      "Next",
    ]);
  });

  test("shows the command that installs Menhir and its peer dependencies", () => {
    const { getByRole } = setup();
    const requirements = getByRole("region", { name: "What it needs" });
    expect(
      within(requirements).getByRole("combobox", { name: "Package manager" }),
    ).toHaveTextContent("pnpm");
    expect(
      within(requirements).getByText("pnpm add menhir solid-js @solidjs/web")
        .tagName,
    ).toBe("CODE");
  });

  test("shows the package manager chosen on an earlier visit", () => {
    localStorage.setItem(packageManagerKey, "bun");
    const { getByText } = setup();
    expect(getByText("bun add menhir solid-js @solidjs/web").tagName).toBe(
      "CODE",
    );
  });

  test("shows the package manager chosen on the page before", async () => {
    // As in App.tsx, one provider stays around the pages navigated between.
    const [page, setPage] = createSignal<"getting-started" | "solid-2">(
      "getting-started",
    );
    const { getAllByRole, getByRole, getByText } = render(() => (
      <PackageManagerProvider>
        <Show when={page() === "solid-2"} fallback={<GettingStarted />}>
          <Solid2 />
        </Show>
      </PackageManagerProvider>
    ));
    flush();
    await pickPackageManager(
      getAllByRole("combobox", { name: "Package manager" })[0],
      "deno",
    );

    setPage("solid-2");
    flush();
    expect(
      getByRole("combobox", { name: "Package manager" }),
    ).toHaveTextContent("deno");
    expect(
      getByText("deno add npm:menhir npm:solid-js npm:@solidjs/web").tagName,
    ).toBe("CODE");
  });

  test("shows the render prop and async items in code", () => {
    const { getByRole } = setup();
    expect(
      getByRole("region", { name: "Another element: the render prop" }),
    ).toHaveTextContent(
      'render={(props) => <a {...props} href="/settings" />}',
    );
    const async = getByRole("region", { name: "Async data under Loading" });
    expect(async.querySelector("pre code")).toHaveTextContent(
      "const results = createDeferred(() => searchCountries(query()));",
    );
    expect(async.querySelector("pre code")).toHaveTextContent(
      "`${count} results`",
    );
  });

  test("links on to the rest of the docs", () => {
    const { getByRole } = setup();
    expect(getByRole("link", { name: "Bundle size" })).toHaveAttribute(
      "href",
      "/docs/bundle-size",
    );
    expect(getByRole("link", { name: "Get started" })).toHaveAttribute(
      "href",
      "/docs/getting-started",
    );
    expect(getByRole("link", { name: "all components" })).toHaveAttribute(
      "href",
      "/docs/components",
    );
  });
});
