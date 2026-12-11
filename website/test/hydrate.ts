// Hydration tests for website examples, in `*.hydrate.test.tsx` files, which
// the `hydrate` Vitest project in vite.config.ts runs. The project compiles
// them as an SSR page's client build is compiled, and its global setup
// (test/ssr/renderServer.ts) server-renders the examples.
import { render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { inject, onTestFinished, vi } from "vitest";

import "./ssr/context.ts";

type HydrationRegistry = { done?: boolean };
const registry = globalThis as { _$HY?: HydrationRegistry };

/**
 * Server-renders the default export of the module at `path`, a URL from the
 * website's root such as "/src/examples/switch/SwitchExample.tsx", into a
 * new element in the document, ready for `hydrate`. The server has no
 * browser APIs and sees none of the test's stubs. The element is removed
 * when the test ends.
 */
export async function renderOnServer(path: string): Promise<HTMLElement> {
  const url = inject("renderServerUrl");
  if (!url) {
    throw new Error(
      "renderOnServer needs the render server of the `hydrate` Vitest project. Name the test file *.hydrate.test.tsx.",
    );
  }
  const response = await fetch(
    `${url}/?${new URLSearchParams({ module: path })}`,
  );
  const html = await response.text();
  if (!response.ok) throw new Error(`Server render failed:\n${html}`);

  const container = document.body.appendChild(document.createElement("div"));
  onTestFinished(() => container.remove());
  container.innerHTML = html;
  // Scripts set through innerHTML do not run. Run them as a page load would,
  // starting from a fresh registry so that an earlier test's hydration does
  // not count as this page's.
  delete registry._$HY;
  for (const script of container.querySelectorAll("script")) {
    (0, eval)(script.textContent);
  }
  return container;
}

/**
 * Hydrates the HTML `renderOnServer` put in `container` with `ui`, which
 * must render the same module, and resolves once hydration has finished.
 * It rejects if hydration throws or reports anything on the console, as
 * Solid does for a mismatch between the server's HTML and the client's
 * render. The UI is disposed when the test ends.
 */
export async function hydrate(
  ui: () => JSX.Element,
  container: HTMLElement,
): Promise<ReturnType<typeof render>> {
  if (!registry._$HY) {
    throw new Error("hydrate needs the container renderOnServer returned.");
  }
  const reports: string[] = [];
  const { warn, error } = console;
  const report =
    (level: string, log: (...args: unknown[]) => void) =>
    (...args: unknown[]) => {
      reports.push(`console.${level}: ${args.map(formatLogArg).join(" ")}`);
      log.apply(console, args);
    };
  console.warn = report("warn", warn);
  console.error = report("error", error);
  try {
    const result = render(ui, { container, hydrate: true });
    onTestFinished(() => result.unmount());
    // Solid sets `done` once hydration has settled, just after it reports
    // the server's nodes that the client's render did not claim.
    await vi.waitFor(() => {
      if (!registry._$HY?.done) throw new Error("Hydration did not finish.");
    });
    if (reports.length) {
      throw new Error(`Hydration reported:\n${reports.join("\n")}`);
    }
    return result;
  } finally {
    console.warn = warn;
    console.error = error;
  }
}

const formatLogArg = (value: unknown) =>
  value instanceof Element
    ? value.outerHTML.slice(0, 100)
    : value instanceof Error
      ? (value.stack ?? value.message)
      : String(value);
