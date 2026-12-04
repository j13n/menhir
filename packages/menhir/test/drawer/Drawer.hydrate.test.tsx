import { afterEach, describe, expect, it, vi } from "vitest";

import { createRenderer, isJSDOM, renderOnServer, screen } from "#test-utils";

import { stubDialog } from "../dialog/stubDialog.ts";
import { dragTo, hold, moved, pause, release } from "../floating/drag.ts";
import { centerOf, nextTask } from "../floating/input.ts";
import DrawerFixture from "./DrawerFixture.tsx";

const fixture = "/test/drawer/DrawerFixture.tsx";

describe("<Drawer.Root /> hydration", () => {
  const { render } = createRenderer();
  stubDialog();
  afterEach(() => vi.restoreAllMocks());

  // The server render runs the modules: one that read `document` or
  // `window` there would fail it.
  it("renders the Trigger and a closed <dialog> with data-side as given in the server HTML", async () => {
    const container = await renderOnServer(fixture);
    const trigger = screen.getByRole("button", { name: "Menu" });
    const menu = screen.getByTestId("menu");

    expect(trigger).toHaveAttribute("type", "button");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(menu.tagName).toBe("DIALOG");
    expect(menu).not.toHaveAttribute("open");
    expect(menu).toHaveAttribute("data-closed", "");
    // As given: the server does not know the writing direction.
    expect(menu).toHaveAttribute("data-side", "end");
    expect(menu.style.touchAction).toBe("");
    expect(menu).not.toHaveAttribute("data-swipe");
    // Nothing hydrates it, so cleanup would not remove it.
    container.remove();
  });

  it("renders a defaultOpen drawer closed, with data-open, naming nothing yet", async () => {
    const container = await renderOnServer(fixture);
    const filters = screen.getByTestId("filters");

    expect(filters).not.toHaveAttribute("open");
    expect(filters).toHaveAttribute("data-open", "");
    expect(filters).toHaveAttribute("data-side", "bottom");
    expect(filters).not.toHaveAttribute("aria-labelledby");
    container.remove();
  });

  it("adopts the server's elements without warnings, and opens a defaultOpen drawer named and described", async () => {
    const container = await renderOnServer(fixture);
    const serverFilters = screen.getByTestId("filters");

    // A hydration mismatch is reported on the console, not thrown.
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    await render(() => <DrawerFixture />, { hydrate: container });
    await nextTask();

    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    const filters = screen.getByTestId("filters") as HTMLDialogElement;
    expect(filters).toBe(serverFilters);
    expect(filters.open).toBe(true);
    if (!isJSDOM) expect(filters.matches(":modal")).toBe(true);
    expect(filters).toHaveAccessibleName("Filters");
    expect(filters).toHaveAccessibleDescription("Narrow the list down.");
  });

  it.skipIf(isJSDOM)("is swiped away after hydration", async () => {
    const container = await renderOnServer(fixture);
    await render(() => <DrawerFixture />, { hydrate: container });
    await nextTask();
    const filters = screen.getByTestId("filters") as HTMLDialogElement;
    const start = centerOf(filters);

    await hold(start);
    await dragTo(moved(start, 0, 30), moved(start, 0, 60));
    await pause();
    await release(moved(start, 0, 60));
    await nextTask();

    expect(filters.open).toBe(false);
  });
});
