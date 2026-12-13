import { cleanup, fireEvent, render, within } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { flush, onFlush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { componentCategories } from "./componentDocs/categories";
import { componentDocs } from "./componentDocs/index";
import {
  packageManagerKey,
  PackageManagerProvider,
} from "./components/PackageManager";
import { FRAME_MS } from "./components/MenhirScene";
// Kept outside src/routes so the file-system router never sees it as a page.
import Home from "./routes/index";
import { untimedAttribution } from "./untimedAttribution";

/** jsdom has no matchMedia; this answers the reduced-motion query. */
function preferReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: reduce && query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  );
}

/**
 * jsdom has no showModal(), close(), getAnimations() or ResizeObserver,
 * which an open Dialog calls. `close` fires a task later, as in a browser.
 */
function stubDialog() {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    setTimeout(() => this.dispatchEvent(new Event("close")));
  };
  Element.prototype.getAnimations = () => [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
}

/**
 * jsdom has no `popover`: `showPopover()` displays the element, which
 * jsdom's own stylesheet hides as a closed popover, and nothing animates.
 */
function stubPopover() {
  HTMLElement.prototype.showPopover = function () {
    this.style.display = "block";
  };
  HTMLElement.prototype.hidePopover = function () {
    this.style.removeProperty("display");
  };
  Element.prototype.getAnimations = () => [];
  // Nor `scrollIntoView`, which a menu's first item gets as it opens.
  Element.prototype.scrollIntoView = () => {};
}

function setup() {
  // In the provider App.tsx puts around every page.
  const result = render(() => (
    <PackageManagerProvider>
      <Home />
    </PackageManagerProvider>
  ));
  flush();
  const stone = result.getByRole("img", { name: /menhir/i });
  return { ...result, stone };
}

/** Runs the animation clock forward by whole frames and applies the updates. */
function tick(frames = 1) {
  vi.advanceTimersByTime(frames * FRAME_MS);
  flush();
}

describe("home page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    preferReducedMotion(false);
    // The Toast example's Region is a popover shown from mount.
    stubPopover();
  });

  afterEach(() => {
    // The animation and the copy confirmation run timers.
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
    Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
    Reflect.deleteProperty(HTMLElement.prototype, "hidePopover");
    Reflect.deleteProperty(Element.prototype, "getAnimations");
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    Reflect.deleteProperty(navigator, "clipboard");
    localStorage.clear();
  });

  test("puts the stone between the name and the tagline", () => {
    const { getByRole, getByText, stone } = setup();
    const title = getByRole("heading", { level: 1 });
    expect(title).toHaveTextContent("Menhir");
    const tagline = getByText("Unstyled and styled UI components for SolidJS");
    expect(title.compareDocumentPosition(stone)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(stone.compareDocumentPosition(tagline)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  test("turns the stone slowly, with no controls around it", () => {
    const { queryByRole, stone } = setup();
    const first = stone.textContent;
    tick();
    const second = stone.textContent;
    expect(second).not.toBe(first);
    tick();
    expect(stone.textContent).not.toBe(second);
    expect(
      queryByRole("button", { name: /(Pause|Play) animation/ }),
    ).not.toBeInTheDocument();
  });

  test("keeps the stone still for readers who prefer reduced motion", () => {
    preferReducedMotion(true);
    const { stone } = setup();
    const first = stone.textContent;
    tick(10);
    expect(stone.textContent).toBe(first);
  });

  test("shows the install command, and copies it", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const { getByRole, getByText } = setup();
    expect(getByText("pnpm add menhir").tagName).toBe("CODE");

    const copy = getByRole("button", { name: "Copy install command" });
    fireEvent.click(copy);
    await Promise.resolve();
    flush();
    expect(writeText).toHaveBeenCalledWith("pnpm add menhir");
    // Its status, beside it: the Prompt Input example has one too.
    const status = copy.nextElementSibling;
    expect(status).toHaveAttribute("role", "status");
    expect(status).toHaveTextContent("Copied");

    tick(Math.ceil(2000 / FRAME_MS));
    expect(status).toHaveTextContent("");
  });

  test.each([
    ["npm", "npm install menhir"],
    ["yarn", "yarn add menhir"],
    ["bun", "bun add menhir"],
    ["deno", "deno add npm:menhir"],
  ])(
    "switches the install command to %s, and copies that",
    async (manager, command) => {
      const writeText = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
      });
      const { getByRole, getByText } = setup();
      const trigger = getByRole("combobox", { name: "Package manager" });
      const list = document.getElementById(
        trigger.getAttribute("aria-controls")!,
      )!;
      expect(trigger).toHaveTextContent("pnpm");

      fireEvent.click(trigger);
      await Promise.resolve();
      flush();
      fireEvent.click(within(list).getByRole("option", { name: manager }));
      await Promise.resolve();
      flush();
      expect(trigger).toHaveTextContent(manager);
      expect(getByText(command).tagName).toBe("CODE");
      expect(localStorage.getItem(packageManagerKey)).toBe(manager);

      fireEvent.click(getByRole("button", { name: "Copy install command" }));
      await Promise.resolve();
      expect(writeText).toHaveBeenCalledWith(command);
    },
  );

  test("restores the package manager chosen on an earlier visit", () => {
    localStorage.setItem(packageManagerKey, "bun");
    const { getByRole, getByText } = setup();
    expect(
      getByRole("combobox", { name: "Package manager" }),
    ).toHaveTextContent("bun");
    expect(getByText("bun add menhir").tagName).toBe("CODE");
  });

  test("ignores a saved package manager it does not know", () => {
    localStorage.setItem(packageManagerKey, "cargo");
    const { getByText } = setup();
    expect(getByText("pnpm add menhir").tagName).toBe("CODE");
  });

  test("divides the package manager from the command with a Separator", () => {
    const { getByRole, getByText } = setup();
    const trigger = getByRole("combobox", { name: "Package manager" });
    const separator = within(trigger.parentElement!).getByRole("separator");
    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(
      separator.compareDocumentPosition(getByText("pnpm add menhir")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test("shows the shadcn look's components, working, and links to the look", async () => {
    const { getByRole } = setup();
    const section = within(
      getByRole("region", { name: "Styled and ready to copy" }),
    );
    expect(
      section.getByRole("link", { name: "See the shadcn look →" }),
    ).toHaveAttribute("href", "/shadcn");
    const control = section.getByRole("switch", {
      name: "Comments on your posts",
    });
    expect(control.closest("[data-look]")).toHaveAttribute(
      "data-look",
      "shadcn",
    );
    expect(control).toHaveAttribute("data-checked");
    fireEvent.click(control);
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("data-unchecked");
    expect(
      section.getByRole("button", { name: "Save settings" }),
    ).toBeInTheDocument();
  });

  test("shows the Bootstrap look's components, working, and links to the look", async () => {
    const { getByRole } = setup();
    const section = within(
      getByRole("region", { name: "Styled and ready to copy" }),
    );
    expect(
      section.getByRole("link", { name: "See the Bootstrap look →" }),
    ).toHaveAttribute("href", "/bootstrap");
    const control = section.getByRole("switch", { name: "Weekly summary" });
    expect(control.closest("[data-look]")).toHaveAttribute(
      "data-look",
      "bootstrap",
    );
    expect(control).toHaveAttribute("data-unchecked");
    fireEvent.click(control);
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("data-checked");
    expect(
      section.getByRole("button", { name: "Save changes" }),
    ).toBeInTheDocument();
  });

  test("links to both looks from the introduction", () => {
    const { getByText } = setup();
    const intro = within(
      getByText(/Menhir is a library of UI components for SolidJS/),
    );
    expect(intro.getByRole("link", { name: "shadcn" })).toHaveAttribute(
      "href",
      "/shadcn",
    );
    expect(intro.getByRole("link", { name: "Bootstrap" })).toHaveAttribute(
      "href",
      "/bootstrap",
    );
  });

  test("links to getting started from under the tagline, before the install command", () => {
    const { getByRole, getByText } = setup();
    const link = getByRole("link", { name: /Get started/ });
    expect(link).toHaveAttribute("href", "/docs/getting-started");
    const tagline = getByText("Unstyled and styled UI components for SolidJS");
    expect(tagline.compareDocumentPosition(link)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(link.compareDocumentPosition(getByText("pnpm add menhir"))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  test("sets out the approach as a numbered list, without a heading", () => {
    const { getByRole, queryByRole, queryByText } = setup();
    const list = getByRole("list", { name: "Approach" });
    expect(list.tagName).toBe("OL");
    expect(
      queryByRole("heading", { name: "Approach" }),
    ).not.toBeInTheDocument();
    expect(queryByText(/the earlier one wins/)).not.toBeInTheDocument();
    expect(
      within(list)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(["Solid 2.0 idioms", "WAI-ARIA", "Size", "Styling skill"]);
    expect(
      within(list).getByRole("link", { name: /WAI-ARIA/ }),
    ).toHaveAttribute("href", "https://www.w3.org/WAI/ARIA/apg/patterns/");
    expect(
      within(list).getByRole("link", { name: "styling skill" }),
    ).toHaveAttribute("href", "/docs/styling");
    // Each shipped look is named in a badge in that look.
    for (const [look, name] of [
      ["shadcn", "shadcn"],
      ["bootstrap", "Bootstrap"],
    ]) {
      expect(list.querySelector(`[data-look=${look}]`)?.textContent).toBe(name);
    }
  });

  test("groups the examples by category, each card under its component's category", () => {
    const { getByRole } = setup();
    const examples = within(getByRole("region", { name: "Examples" }));
    const headings = examples
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual([...componentCategories]);

    const shown = new Set<string>();
    for (const category of componentCategories) {
      const group = within(examples.getByRole("region", { name: category }));
      for (const figure of group.getAllByRole("figure")) {
        // The card's name, in its caption: an example may hold links too.
        const caption = figure.querySelector("figcaption")!;
        const href = within(caption).getByRole("link").getAttribute("href")!;
        const slug = href.match(/^\/docs\/components\/([^#]+)/)![1];
        const doc = componentDocs.find((doc) => doc.slug === slug);
        expect(doc?.category, href).toBe(category);
        shown.add(slug);
      }
    }
    // Every component has a card.
    expect([...shown].sort()).toEqual(
      componentDocs.map((doc) => doc.slug).sort(),
    );
  });

  test("shows a working Switch, linked to its page", async () => {
    const { getByRole } = setup();
    const examples = getByRole("region", { name: "Examples" });
    expect(
      within(examples).queryByRole("heading", { name: "Examples" }),
    ).not.toBeInTheDocument();
    const example = within(examples);
    const control = example.getByRole("switch", { name: "Airplane mode" });
    expect(control).toHaveAttribute("aria-checked", "false");
    fireEvent.click(control);
    // The switch changes once its click has gone through its hidden input.
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("aria-checked", "true");
    expect(example.getByRole("link", { name: "Switch" })).toHaveAttribute(
      "href",
      "/docs/components/switch",
    );
  });

  test("shows a working Field, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const control = example.getByRole("textbox", { name: "Email" });
    expect(control).toHaveAccessibleDescription(
      "Leave it empty to see the error.",
    );
    expect(control).not.toHaveAttribute("aria-invalid");
    fireEvent.focusOut(control);
    // The field's own state lands after the event's flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(example.getByRole("link", { name: "Field" })).toHaveAttribute(
      "href",
      "/docs/components/field",
    );
  });

  test("shows a working Fieldset, linked to its recipe on the Field page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const group = example.getByRole("group", { name: "Email me about" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group).toHaveAccessibleDescription("Uncheck both to see the error.");
    fireEvent.click(within(group).getByRole("checkbox", { name: "Releases" }));
    // The checked state and the field's own state land after the event's
    // flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription(
      "Uncheck both to see the error. Choose at least one.",
    );
    expect(example.getByRole("link", { name: "Fieldset" })).toHaveAttribute(
      "href",
      "/docs/components/field#fieldset",
    );
  });

  test("shows a working Input, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const control = example.getByRole<HTMLInputElement>("textbox", {
      name: "PIN",
    });
    control.value = "1";
    fireEvent.input(control);
    // The Input puts back a declined edit after the event's flush.
    await new Promise<void>((resolve) => onFlush(resolve));
    control.value = "1a";
    fireEvent.input(control);
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(control).toHaveValue("1");
    expect(example.getByRole("link", { name: "Input" })).toHaveAttribute(
      "href",
      "/docs/components/input",
    );
  });

  test("shows a working Form, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const control = example.getByRole<HTMLInputElement>("textbox", {
      name: "Username",
    });
    const join = example.getByRole("button", { name: "Join" });

    // Empty, the submission is blocked and the control focused.
    fireEvent.click(join);
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(control).toHaveFocus();
    expect(control).toHaveAttribute("aria-invalid", "true");

    control.value = "menhir";
    fireEvent.input(control);
    fireEvent.click(join);
    await new Promise<void>((resolve) => onFlush(resolve));
    // The Error registers once mounted, in the next flush.
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(control).toHaveAccessibleDescription(
      "Try “menhir”, or leave it empty. That name is taken.",
    );
    expect(example.getByRole("link", { name: "Form" })).toHaveAttribute(
      "href",
      "/docs/components/form",
    );
  });

  test("shows a working Prompt Input, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const field = example.getByRole<HTMLTextAreaElement>("textbox", {
      name: "Message",
    });
    const settled = () => new Promise<void>((resolve) => onFlush(resolve));
    // A file is attached to start with, and is sent with the prompt.
    expect(
      example.getByRole("button", { name: "Remove notes.txt" }),
    ).toBeInTheDocument();

    field.value = "Hello";
    fireEvent.input(field);
    await settled();
    fireEvent.keyDown(field, { key: "Enter" });
    await settled();
    expect(field).toHaveValue("");
    expect(
      example.queryByRole("button", { name: "Remove notes.txt" }),
    ).toBeNull();
    // The pretend reply is written: Submit is Stop, and stops it.
    fireEvent.click(example.getByRole("button", { name: "Stop" }));
    await settled();
    expect(example.getByRole("button", { name: "Send" })).toHaveAttribute(
      "data-ready",
      "",
    );

    fireEvent.keyDown(field, { key: "ArrowUp" });
    await settled();
    expect(field).toHaveValue("Hello");
    expect(example.getByRole("link", { name: "Prompt Input" })).toHaveAttribute(
      "href",
      "/docs/components/prompt-input",
    );
  });

  test("shows a working Checkbox, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const control = example.getByRole("checkbox", { name: "Email updates" });
    expect(control).toHaveAttribute("aria-checked", "true");
    fireEvent.click(control);
    // The checkbox changes once its click has gone through its hidden input.
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("aria-checked", "false");
    expect(example.getByRole("link", { name: "Checkbox" })).toHaveAttribute(
      "href",
      "/docs/components/checkbox",
    );
  });

  test("shows a working Checkbox Group, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const group = within(example.getByRole("group", { name: "Toppings" }));
    const parent = group.getByRole("checkbox", { name: "All toppings" });
    expect(parent).toHaveAttribute("aria-checked", "mixed");
    fireEvent.click(parent);
    // The group changes once the click has gone through the hidden input.
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(parent).toHaveAttribute("aria-checked", "true");
    expect(group.getByRole("checkbox", { name: "Mushrooms" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      example.getByRole("link", { name: "Checkbox Group" }),
    ).toHaveAttribute("href", "/docs/components/checkbox-group");
  });

  test("shows a working Radio, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const group = within(example.getByRole("radiogroup", { name: "Delivery" }));
    const express = group.getByRole("radio", { name: "Express" });
    expect(group.getByRole("radio", { name: "Standard" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    fireEvent.click(express);
    // The group changes once the click has gone through the hidden input.
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(express).toHaveAttribute("aria-checked", "true");
    expect(group.getByRole("radio", { name: "Standard" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(example.getByRole("link", { name: "Radio" })).toHaveAttribute(
      "href",
      "/docs/components/radio",
    );
  });

  test("shows a working Number Field, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const guests = example.getByRole("spinbutton", { name: "Guests" });
    expect(guests).toHaveValue("2");

    fireEvent.click(example.getByRole("button", { name: "More guests" }));
    // The value lands after the click's flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));

    expect(guests).toHaveValue("3");
    expect(guests).toHaveAttribute("aria-valuenow", "3");
    expect(example.getByRole("link", { name: "Number Field" })).toHaveAttribute(
      "href",
      "/docs/components/number-field",
    );
  });

  test("shows a working Slider, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const brightness = example.getByRole<HTMLInputElement>("slider", {
      name: "Brightness",
    });
    expect(brightness.value).toBe("60");

    fireEvent.keyDown(brightness, { key: "ArrowRight" });
    // The value lands after the key's flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));

    expect(brightness.value).toBe("61");
    expect(brightness).toHaveAttribute("aria-valuetext", "61");
    expect(example.getByRole("link", { name: "Slider" })).toHaveAttribute(
      "href",
      "/docs/components/slider",
    );
  });

  test("shows a working Sortable, reordered by two presses, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const list = within(example.getByRole("list", { name: "Steps" }));
    const steps = () =>
      list.getAllByRole("button").map((handle) => handle.textContent);
    expect(steps()).toEqual(["Mix", "Rest", "Bake"]);

    fireEvent.click(list.getByRole("button", { name: "Mix" }));
    fireEvent.click(list.getByRole("button", { name: "Bake" }));
    await new Promise<void>((resolve) => onFlush(resolve));

    expect(steps()).toEqual(["Rest", "Bake", "Mix"]);
    expect(example.getByRole("link", { name: "Sortable" })).toHaveAttribute(
      "href",
      "/docs/components/sortable",
    );
  });

  test("shows a working OTP Field, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const code = example.getByRole<HTMLInputElement>("textbox", {
      name: "Code",
    });
    const boxes = () =>
      Array.from(
        code.parentElement!.querySelectorAll("[aria-hidden]"),
        (box) => box.textContent,
      );

    code.focus();
    fireEvent.input(code, { target: { value: "12a3" } });
    // The value lands after the input's flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));

    expect(code).toHaveValue("123");
    expect(boxes()).toEqual(["1", "2", "3", ""]);
    expect(example.getByRole("link", { name: "OTP Field" })).toHaveAttribute(
      "href",
      "/docs/components/otp-field",
    );
  });

  test("shows a working Toggle, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const control = example.getByRole("button", { name: "Mute" });
    expect(control).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(control);
    // The toggle changes after the click's flush.
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("aria-pressed", "true");
    expect(example.getByRole("link", { name: "Toggle" })).toHaveAttribute(
      "href",
      "/docs/components/toggle",
    );
  });

  test("shows a working Toggle Group, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const group = example.getByRole("group", { name: "Text alignment" });
    const left = within(group).getByRole("button", { name: "Left" });
    const center = within(group).getByRole("button", { name: "Center" });
    expect(left).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(center);
    // The group changes after the click's flush.
    await Promise.resolve();
    flush();
    expect(left).toHaveAttribute("aria-pressed", "false");
    expect(center).toHaveAttribute("aria-pressed", "true");
    expect(example.getByRole("link", { name: "Toggle Group" })).toHaveAttribute(
      "href",
      "/docs/components/toggle-group",
    );
  });

  test("shows a working Toolbar, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const toolbar = example.getByRole("toolbar", { name: "Text formatting" });
    const underline = within(toolbar).getByRole("button", {
      name: "Underline",
    });
    const strike = within(toolbar).getByRole("button", { name: "Strike" });
    const clear = within(toolbar).getByRole("button", { name: "Clear" });
    // One tab stop; the disabled item stays focusable.
    expect(underline).toHaveAttribute("tabindex", "0");
    expect(strike).toHaveAttribute("tabindex", "-1");
    expect(clear).toHaveAttribute("aria-disabled", "true");
    underline.focus();
    fireEvent.keyDown(underline, { key: "ArrowRight" });
    expect(strike).toHaveFocus();
    fireEvent.click(strike);
    // The toggle changes after the click's flush.
    await Promise.resolve();
    flush();
    expect(strike).toHaveAttribute("aria-pressed", "true");
    expect(example.getByRole("link", { name: "Toolbar" })).toHaveAttribute(
      "href",
      "/docs/components/toolbar",
    );
  });

  test("shows a working Collapsible, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const trigger = example.getByRole("button", { name: "Release notes" });
    const panel = example.getByText(/^Adds Collapsible/);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls", panel.id);
    expect(panel).toHaveAttribute("hidden");
    fireEvent.click(trigger);
    // The collapsible opens after the click's flush.
    await Promise.resolve();
    flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(panel).not.toHaveAttribute("hidden");
    expect(example.getByRole("link", { name: "Collapsible" })).toHaveAttribute(
      "href",
      "/docs/components/collapsible",
    );
  });

  test("shows a working Accordion, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const styled = example.getByRole("button", { name: "Is it styled?" });
    const ssr = example.getByRole("button", { name: "Does it work with SSR?" });
    expect(styled.parentElement).toBe(
      example.getByRole("heading", { name: "Is it styled?" }),
    );
    expect(styled).toHaveAttribute("aria-expanded", "false");
    expect(ssr).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(styled);
    // The accordion opens after the click's flush.
    await Promise.resolve();
    flush();
    expect(styled).toHaveAttribute("aria-expanded", "true");
    expect(
      example.getByRole("region", { name: "Is it styled?" }),
    ).not.toHaveAttribute("hidden");
    fireEvent.click(ssr);
    await Promise.resolve();
    flush();
    expect(ssr).toHaveAttribute("aria-expanded", "true");
    expect(styled).toHaveAttribute("aria-expanded", "false");
    expect(example.getByRole("link", { name: "Accordion" })).toHaveAttribute(
      "href",
      "/docs/components/accordion",
    );
  });

  test("shows working Tabs, linked to their page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const list = example.getByRole("tablist", { name: "Forecast" });
    const monday = within(list).getByRole("tab", { name: "Mon" });
    const tuesday = within(list).getByRole("tab", { name: "Tue" });
    expect(monday).toHaveAttribute("aria-selected", "true");
    expect(example.getByRole("tabpanel", { name: "Mon" })).toHaveTextContent(
      "Sunny, 18°",
    );
    fireEvent.click(tuesday);
    // The tabs select after the click's flush.
    await Promise.resolve();
    flush();
    expect(tuesday).toHaveAttribute("aria-selected", "true");
    expect(monday).toHaveAttribute("aria-selected", "false");
    expect(example.getByRole("tabpanel", { name: "Tue" })).toHaveTextContent(
      "Cloudy, 15°",
    );
    expect(example.getByRole("link", { name: "Tabs" })).toHaveAttribute(
      "href",
      "/docs/components/tabs",
    );
  });

  test("shows a working Dialog, linked to its page", async () => {
    stubDialog();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const trigger = example.getByRole("button", { name: "Edit" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    fireEvent.click(trigger);
    // The dialog opens after the click's flush.
    await Promise.resolve();
    flush();
    const dialog = getByRole("dialog", { name: "Edit profile" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleDescription(
      "Your name is shown on your posts.",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    await Promise.resolve();
    flush();
    expect(dialog).not.toHaveAttribute("open");
    expect(dialog).toHaveAttribute("data-closed");
    expect(example.getByRole("link", { name: "Dialog" })).toHaveAttribute(
      "href",
      "/docs/components/dialog",
    );
  });

  test("shows a working Alert Dialog, linked to its page", async () => {
    stubDialog();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    fireEvent.click(example.getByRole("button", { name: "Delete draft" }));
    // The dialog opens after the click's flush.
    await Promise.resolve();
    flush();
    const dialog = getByRole("alertdialog", { name: "Delete this draft?" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleDescription("It cannot be undone.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await Promise.resolve();
    flush();
    expect(dialog).not.toHaveAttribute("open");
    expect(example.getByRole("link", { name: "Alert Dialog" })).toHaveAttribute(
      "href",
      "/docs/components/alert-dialog",
    );
  });

  test("shows a working Drawer, linked to its page", async () => {
    stubDialog();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    fireEvent.click(example.getByRole("button", { name: "Filters" }));
    // The drawer opens after the click's flush.
    await Promise.resolve();
    flush();
    const drawer = getByRole("dialog", { name: "Filters" });
    expect(drawer).toHaveAttribute("open");
    expect(drawer).toHaveAttribute("data-side", "bottom");
    expect(drawer).toHaveAccessibleDescription(
      "Swipe down, or press Done, to close.",
    );
    fireEvent.click(within(drawer).getByRole("button", { name: "Done" }));
    await Promise.resolve();
    flush();
    expect(drawer).not.toHaveAttribute("open");
    expect(example.getByRole("link", { name: "Drawer" })).toHaveAttribute(
      "href",
      "/docs/components/drawer",
    );
  });

  test("shows a working Popover, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const trigger = example.getByRole("button", { name: "Notifications" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    // The popover opens after the click's flush.
    await Promise.resolve();
    flush();
    const popover = getByRole("dialog", { name: "All caught up" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(popover).toHaveAttribute("data-open");
    expect(popover).toHaveAccessibleDescription("No new notifications.");
    fireEvent.click(within(popover).getByRole("button", { name: "Close" }));
    await Promise.resolve();
    flush();
    expect(popover).toHaveAttribute("data-closed");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(example.getByRole("link", { name: "Popover" })).toHaveAttribute(
      "href",
      "/docs/components/popover",
    );
  });

  test("shows a working Menu, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const trigger = example.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    fireEvent.click(trigger);
    // The menu opens after the click's flush.
    await Promise.resolve();
    flush();
    const menu = document.getElementById(
      trigger.getAttribute("aria-controls")!,
    )!;
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(menu).toHaveAttribute("data-open");
    expect(menu).toHaveAccessibleName("Actions");
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Rename" }));
    await Promise.resolve();
    flush();
    expect(menu).toHaveAttribute("data-closed");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(example.getByRole("link", { name: "Menu" })).toHaveAttribute(
      "href",
      "/docs/components/menu",
    );
  });

  test("shows a working Context Menu, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const area = example.getByText("Right-click here");
    // A closed popover is hidden, which has no accessible name to query.
    const menu = document.querySelector<HTMLElement>('[aria-label="Photo"]')!;
    expect(area).toHaveAttribute("data-closed");
    fireEvent.contextMenu(area);
    // The menu opens after the event's flush.
    await Promise.resolve();
    flush();
    expect(area).toHaveAttribute("data-open");
    expect(menu).toHaveAttribute("data-open");
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Rename" }));
    await Promise.resolve();
    flush();
    expect(menu).toHaveAttribute("data-closed");
    expect(example.getByRole("link", { name: "Context Menu" })).toHaveAttribute(
      "href",
      "/docs/components/context-menu",
    );
  });

  test("shows a working Menubar, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const bar = example.getByRole("menubar", { name: "Editor" });
    const file = within(bar).getByRole("menuitem", { name: "File" });
    const edit = within(bar).getByRole("menuitem", { name: "Edit" });
    const editMenu = document.getElementById(
      edit.getAttribute("aria-controls")!,
    )!;
    expect(file).toHaveAttribute("tabindex", "0");
    fireEvent.click(edit);
    // The menu opens after the event's flush.
    await Promise.resolve();
    flush();
    expect(edit).toHaveAttribute("data-open");
    expect(editMenu).toHaveAttribute("data-open");
    fireEvent.click(within(editMenu).getByRole("menuitem", { name: "Undo" }));
    await Promise.resolve();
    flush();
    expect(editMenu).toHaveAttribute("data-closed");
    expect(example.getByRole("link", { name: "Menubar" })).toHaveAttribute(
      "href",
      "/docs/components/menubar",
    );
  });

  test("shows a working Command Palette, linked to its page", async () => {
    stubDialog();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    fireEvent.click(example.getByRole("button", { name: "Commands" }));
    // The palette opens after the click's flush.
    await Promise.resolve();
    flush();
    const palette = getByRole("dialog", { name: "Commands" });
    expect(palette).toHaveAttribute("open");
    const input = within(palette).getByRole("combobox", {
      name: "Search commands",
    });
    fireEvent.input(input, { target: { value: "dup" } });
    await Promise.resolve();
    flush();
    expect(
      within(palette)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Duplicate"]);
    fireEvent.keyDown(input, { key: "Enter" });
    await Promise.resolve();
    flush();
    expect(palette).not.toHaveAttribute("open");
    expect(example.getByText("Ran: Duplicate")).toBeInTheDocument();
    expect(
      example.getByRole("link", { name: "Command Palette" }),
    ).toHaveAttribute("href", "/docs/components/command-palette");
  });

  test("shows a working Select, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const trigger = example.getByRole("combobox", { name: "Paper" });
    const list = document.getElementById(
      trigger.getAttribute("aria-controls")!,
    )!;
    expect(trigger).toHaveTextContent("A4");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    // The list opens after the click's flush.
    await Promise.resolve();
    flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(list).toHaveAttribute("data-open");
    fireEvent.click(within(list).getByRole("option", { name: "Letter" }));
    await Promise.resolve();
    flush();
    expect(list).toHaveAttribute("data-closed");
    expect(trigger).toHaveTextContent("Letter");
    expect(
      within(list).getByRole("option", { name: "Letter", hidden: true }),
    ).toHaveAttribute("aria-selected", "true");
    expect(example.getByRole("link", { name: "Select" })).toHaveAttribute(
      "href",
      "/docs/components/select",
    );
  });

  test("shows a working Combobox, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const input = example.getByRole("combobox", { name: "City" });
    const list = document.getElementById(input.getAttribute("aria-controls")!)!;
    expect(input).toHaveAttribute("aria-expanded", "false");
    input.focus();
    fireEvent.input(input, { target: { value: "lo" } });
    // The list opens after the input's flush.
    await Promise.resolve();
    flush();
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["London", "Oslo"]);
    fireEvent.click(within(list).getByRole("option", { name: "Oslo" }));
    await Promise.resolve();
    flush();
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveValue("Oslo");
    expect(
      within(list).getByRole("option", { name: "Oslo", hidden: true }),
    ).toHaveAttribute("aria-selected", "true");
    expect(example.getByRole("link", { name: "Combobox" })).toHaveAttribute(
      "href",
      "/docs/components/combobox",
    );
  });

  test("shows a working Calendar, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const grid = example.getByRole("grid");
    const heading = document.getElementById(
      grid.getAttribute("aria-labelledby")!,
    )!;
    const month = heading.getAttribute("data-month")!;
    expect(grid).toHaveAccessibleName(heading.textContent!);
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(42);
    // The 15th of the month shown, which no other month's day shares.
    const fifteenth = within(grid)
      .getAllByRole("gridcell")
      .find(
        (cell) =>
          cell.textContent === "15" && !cell.hasAttribute("data-outside-month"),
      )!;

    fireEvent.click(fifteenth);
    // The value lands after the click's flush (`onFlush`).
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(fifteenth).toHaveAttribute("aria-selected", "true");

    fireEvent.click(example.getByRole("button", { name: "Next month" }));
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(heading.getAttribute("data-month")).not.toBe(month);
    expect(example.getByRole("link", { name: "Calendar" })).toHaveAttribute(
      "href",
      "/docs/components/calendar",
    );
  });

  test("shows a working Date Picker, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const input = example.getByRole<HTMLInputElement>("combobox", {
      name: "Date",
    });
    expect(input).toHaveAttribute("aria-haspopup", "dialog");

    // Typed, and read back on Enter in the locale's format.
    fireEvent.input(input, { target: { value: "2026-12-04" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(input).toHaveValue("12/04/2026");

    // Opened on the chosen day, and a pick closes it.
    fireEvent.click(
      example.getByRole("button", {
        name: "Change date, Friday, December 4, 2026",
      }),
    );
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(input).toHaveAttribute("aria-expanded", "true");
    const popup = document.getElementById(
      input.getAttribute("aria-controls")!,
    )!;
    fireEvent.click(
      within(popup).getByRole("gridcell", {
        name: "Thursday, December 10, 2026",
      }),
    );
    await new Promise<void>((resolve) => onFlush(resolve));
    await new Promise<void>((resolve) => onFlush(resolve));
    expect(input).toHaveValue("12/10/2026");
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(example.getByRole("link", { name: "Date Picker" })).toHaveAttribute(
      "href",
      "/docs/components/date-picker",
    );
  });

  test("shows a working Multi Combobox, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const input = example.getByRole("combobox", { name: "Stones" });
    const list = document.getElementById(input.getAttribute("aria-controls")!)!;
    const chips = () =>
      Array.from(
        input.parentElement!.querySelectorAll(":scope > [tabindex]"),
        (chip) => chip.firstChild!.textContent,
      );
    expect(list).toHaveAttribute("aria-multiselectable", "true");
    expect(chips()).toEqual(["Granite"]);
    input.focus();
    fireEvent.input(input, { target: { value: "sto" } });
    // The list opens after the input's flush.
    await Promise.resolve();
    flush();
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["✓Limestone", "✓Sandstone"]);
    fireEvent.click(within(list).getByRole("option", { name: "Sandstone" }));
    await Promise.resolve();
    flush();
    // The list stays open, and the text empties for the next one.
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(input).toHaveValue("");
    expect(chips()).toEqual(["Granite", "Sandstone"]);
    fireEvent.click(example.getByRole("button", { name: "Remove Granite" }));
    await Promise.resolve();
    flush();
    expect(chips()).toEqual(["Sandstone"]);
    expect(
      example.getByRole("link", { name: "Multi Combobox" }),
    ).toHaveAttribute("href", "/docs/components/multi-combobox");
  });

  test("shows a working Autocomplete, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const input = example.getByRole("combobox", { name: "Search" });
    const list = document.getElementById(input.getAttribute("aria-controls")!)!;
    input.focus();
    fireEvent.input(input, { target: { value: "lith" } });
    // The list opens after the input's flush.
    await Promise.resolve();
    flush();
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["megalith", "monolith"]);
    fireEvent.click(within(list).getByRole("option", { name: "monolith" }));
    await Promise.resolve();
    flush();
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).toHaveValue("monolith");
    // Free text: what matches no suggestion is kept.
    fireEvent.input(input, { target: { value: "dolmen" } });
    await Promise.resolve();
    flush();
    expect(input).toHaveValue("dolmen");
    expect(example.getByRole("link", { name: "Autocomplete" })).toHaveAttribute(
      "href",
      "/docs/components/autocomplete",
    );
  });

  test("shows working Tooltips, linked to their page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const bold = example.getByRole("button", { name: "Bold" });
    const tooltip = document.getElementById(
      bold.getAttribute("aria-describedby")!,
    )!;
    expect(tooltip).toHaveAttribute("role", "tooltip");
    expect(bold).toHaveAccessibleDescription("Make text bold (Ctrl+B)");
    expect(tooltip).toHaveAttribute("data-closed");
    // Keyboard focus opens it; jsdom matches :focus-visible on any focus.
    bold.focus();
    await Promise.resolve();
    flush();
    expect(tooltip).toHaveAttribute("data-open");
    fireEvent.keyDown(bold, { key: "Escape" });
    await Promise.resolve();
    flush();
    expect(tooltip).toHaveAttribute("data-closed");
    expect(example.getByRole("link", { name: "Tooltip" })).toHaveAttribute(
      "href",
      "/docs/components/tooltip",
    );
  });

  test("shows a working Toast, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const notifications = getByRole("region", { name: "Notifications" });
    expect(notifications).toHaveAttribute("aria-live", "polite");
    expect(notifications).toBeEmptyDOMElement();

    fireEvent.click(example.getByRole("button", { name: "Save" }));
    flush();
    expect(notifications).toHaveTextContent("Draft saved");
    // It leaves by itself.
    vi.advanceTimersByTime(5000);
    await Promise.resolve();
    flush();
    expect(notifications).toBeEmptyDOMElement();

    fireEvent.click(example.getByRole("button", { name: "Save" }));
    flush();
    fireEvent.click(
      within(notifications).getByRole("button", { name: "Close" }),
    );
    await Promise.resolve();
    flush();
    expect(notifications).toBeEmptyDOMElement();
    expect(example.getByRole("link", { name: "Toast" })).toHaveAttribute(
      "href",
      "/docs/components/toast",
    );
  });

  test("shows a working Preview Card, linked to its page", async () => {
    stubPopover();
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const link = example.getByRole("link", { name: "Getting started" });
    const card = link.nextElementSibling!;
    expect(link).toHaveAttribute("href", "/docs/getting-started");
    expect(card).toHaveAttribute("popover", "manual");
    expect(card).toHaveAttribute("data-closed");
    // Keyboard focus opens it after the delay; jsdom matches :focus-visible
    // on any focus.
    link.focus();
    vi.advanceTimersByTime(700);
    await Promise.resolve();
    flush();
    expect(card).toHaveAttribute("data-open");
    fireEvent.keyDown(link, { key: "Escape" });
    await Promise.resolve();
    flush();
    expect(card).toHaveAttribute("data-closed");
    expect(example.getByRole("link", { name: "Preview Card" })).toHaveAttribute(
      "href",
      "/docs/components/preview-card",
    );
  });

  test("shows a working Navigation Menu, linked to its page", async () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const nav = within(example.getByRole("navigation", { name: "Example" }));
    const components = nav.getByRole("button", { name: "Components" });
    const docs = nav.getByRole("button", { name: "Docs" });
    const panel = document.getElementById(
      components.getAttribute("aria-controls")!,
    )!;
    // Its links are in the page while it is closed.
    expect(panel).toHaveAttribute("hidden");
    expect(
      within(panel).getByRole("link", { name: "Switch", hidden: true }),
    ).toBeInTheDocument();

    fireEvent.click(components);
    // The menu opens after the click's flush.
    await Promise.resolve();
    flush();
    expect(components).toHaveAttribute("aria-expanded", "true");
    expect(panel).not.toHaveAttribute("hidden");

    fireEvent.click(docs);
    await Promise.resolve();
    flush();
    expect(docs).toHaveAttribute("aria-expanded", "true");
    expect(components).toHaveAttribute("aria-expanded", "false");

    fireEvent.keyDown(docs, { key: "Escape" });
    await Promise.resolve();
    flush();
    expect(docs).toHaveAttribute("aria-expanded", "false");
    expect(
      example.getByRole("link", { name: "Navigation Menu" }),
    ).toHaveAttribute("href", "/docs/components/navigation-menu");
  });

  test("shows Avatars, a picture and initials named as the picture, linked to their page", () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    // jsdom loads no images, so the picture stays loading, named by its alt.
    const picture = example.getByRole("img", { name: "Alex Kim" });
    expect(picture.tagName).toBe("IMG");
    expect(picture).toHaveAttribute("src", "/avatar.svg");
    const initials = example.getByRole("img", { name: "Jordan Lee" });
    expect(initials).toHaveTextContent("JL");
    expect(example.getByRole("link", { name: "Avatar" })).toHaveAttribute(
      "href",
      "/docs/components/avatar",
    );
  });

  test("shows a Scroll Area, a named region of releases, linked to its page", () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    // jsdom lays nothing out, so no Scrollbar is drawn: the region scrolls.
    const area = example.getByRole("region", { name: "Releases" });
    expect(area).toHaveTextContent("Release 2.12");
    expect(area).toHaveTextContent("Release 2.1");
    expect(example.getByRole("link", { name: "Scroll Area" })).toHaveAttribute(
      "href",
      "/docs/components/scroll-area",
    );
  });

  test("shows vertical Separators, linked to their page", () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const separators = example.getAllByRole("separator");
    expect(separators).toHaveLength(2);
    for (const separator of separators) {
      expect(separator).toHaveAttribute("aria-orientation", "vertical");
    }
    expect(example.getByRole("link", { name: "Separator" })).toHaveAttribute(
      "href",
      "/docs/components/separator",
    );
  });

  test("shows a Meter with its value, linked to its page", () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const meter = example.getByRole("meter", { name: "Battery" });
    expect(meter).toHaveAttribute("aria-valuenow", "80");
    expect(meter).toHaveAttribute("aria-valuetext", "80%");
    expect(meter).toHaveTextContent("80%");
    expect(example.getByRole("link", { name: "Meter" })).toHaveAttribute(
      "href",
      "/docs/components/meter",
    );
  });

  test("shows a Progress with its value, linked to its page", () => {
    const { getByRole } = setup();
    const example = within(getByRole("region", { name: "Examples" }));
    const progressbar = example.getByRole("progressbar", { name: "Uploading" });
    expect(progressbar).toHaveAttribute("aria-valuenow", "70");
    expect(progressbar).toHaveAttribute("aria-valuetext", "70%");
    expect(progressbar).toHaveTextContent("70%");
    expect(example.getByRole("link", { name: "Progress" })).toHaveAttribute(
      "href",
      "/docs/components/progress",
    );
  });

  test("renders, animates and toggles without tripping a Solid diagnostic", async () => {
    stubDialog();
    const { artifact } = await captureArtifact(
      () => {
        const { getByRole, getAllByRole } = setup();
        tick(2);
        fireEvent.click(getByRole("switch", { name: "Airplane mode" }));
        fireEvent.click(getByRole("checkbox", { name: "Email updates" }));
        fireEvent.click(getByRole("button", { name: "Mute" }));
        fireEvent.click(getByRole("button", { name: "Release notes" }));
        fireEvent.click(getByRole("button", { name: "Is it styled?" }));
        fireEvent.click(getByRole("tab", { name: "Tue" }));
        flush();
        fireEvent.click(getByRole("button", { name: "Edit" }));
        flush();
        // The Dialog's Done, then the Drawer's: their cards are in that order.
        const [dialogDone, drawerDone] = getAllByRole("button", {
          name: "Done",
          hidden: true,
        });
        fireEvent.click(dialogDone!);
        flush();
        fireEvent.click(getByRole("button", { name: "Filters" }));
        flush();
        fireEvent.click(drawerDone!);
        flush();
        fireEvent.click(getByRole("button", { name: "Delete draft" }));
        flush();
        fireEvent.click(getByRole("button", { name: "Cancel", hidden: true }));
        flush();
        fireEvent.click(getByRole("button", { name: "Components" }));
        flush();
        tick();
      },
      { scenario: "home-page", attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });

  test("credits the projects that inspired Menhir, in one place", () => {
    const { getByRole } = setup();
    const credits = within(getByRole("contentinfo"));
    const projects = {
      "Base UI": "https://base-ui.com",
      Radix: "https://www.radix-ui.com",
      Kobalte: "https://kobalte.dev",
      corvu: "https://corvu.dev",
    };
    for (const [name, href] of Object.entries(projects)) {
      expect(credits.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(credits.getAllByRole("link")).toHaveLength(4);
  });
});
