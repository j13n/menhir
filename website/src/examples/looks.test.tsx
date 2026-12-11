import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { flush, onFlush } from "solid-js";
import { afterEach, describe, expect, onTestFinished, test } from "vitest";

import type { ComponentExampleProps } from "../components/ComponentExample";
import { looks } from "../looks";

type Rendered = ReturnType<typeof render>;

/** Resolves once Solid has applied the updates queued so far. */
const settled = () => new Promise<void>((resolve) => onFlush(resolve));

/** Picks `files` in a file input, as the browser's picker does. */
function pick(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, "files", { value: files, configurable: true });
  fireEvent.change(input);
}

/** "prompt-input" → "PromptInput": the name of a component's example file. */
const pascalCase = (slug: string) =>
  slug.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase());

// Each look's example of a component renders the same ids, such as the
// Slider's, which a <label for> would find in an earlier test's DOM.
afterEach(cleanup);

// Every component's example, from the folders themselves, so that a worked
// example in a look cannot be added without a test here.
const examples = Object.entries(
  import.meta.glob<Record<string, ComponentExampleProps>>("./*/index.ts", {
    eager: true,
  }),
).map(([path, module]) => ({
  slug: path.split("/")[1]!,
  example: Object.values(module)[0]!,
}));

/** jsdom has no showModal(), close() or getAnimations(): these stand in until the test ends. */
function stubModalDialogs() {
  const dialog = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
  dialog.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  dialog.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    setTimeout(() => this.dispatchEvent(new Event("close")));
  };
  (Element.prototype as Partial<Element>).getAnimations = () => [];
  onTestFinished(() => {
    delete dialog.showModal;
    delete dialog.close;
    delete (Element.prototype as Partial<Element>).getAnimations;
  });
}

/**
 * jsdom has no `popover`: `showPopover()` displays the element, which
 * jsdom's own stylesheet hides as a closed popover, and nothing animates.
 * These stand in until the test ends.
 */
function stubPopovers() {
  const element = HTMLElement.prototype as Partial<HTMLElement>;
  element.showPopover = function (this: HTMLElement) {
    this.style.display = "block";
  };
  element.hidePopover = function (this: HTMLElement) {
    this.style.removeProperty("display");
  };
  (Element.prototype as Partial<Element>).getAnimations = () => [];
  onTestFinished(() => {
    delete element.showPopover;
    delete element.hidePopover;
    delete (Element.prototype as Partial<Element>).getAnimations;
  });
}

/** What each component's worked example has to render, in any look. */
const renders: Record<string, (rendered: Rendered) => void | Promise<void>> = {
  dialog: async ({ getByRole, container }) => {
    // Closed, so it is out of the accessibility tree.
    const dialog = container.querySelector("dialog")!;
    expect(dialog).toHaveAttribute("data-closed");
    stubModalDialogs();
    fireEvent.click(getByRole("button", { name: "Edit profile" }));
    await Promise.resolve();
    flush();
    expect(dialog).toHaveAttribute("data-open");
    expect(
      getByRole("dialog", { name: "Edit profile" }),
    ).toHaveAccessibleDescription("Your name is shown on your posts.");
    // The close button the Popup adds in its corner, after the content.
    const buttons = [...dialog.querySelectorAll("button")];
    expect(buttons.at(-1)).toHaveAccessibleName("Close");
    // The footer's action closes it.
    fireEvent.click(getByRole("button", { name: "Done" }));
    await Promise.resolve();
    flush();
    expect(dialog).toHaveAttribute("data-closed");
  },
  field: async ({ getByRole, getByText }) => {
    const control = getByRole("textbox", { name: "Email" });
    expect(control).toHaveAccessibleDescription("We send the receipt here.");
    expect(control).not.toHaveAttribute("data-invalid");
    // A submission attempt touches the field, which then shows its error.
    fireEvent.click(getByRole("button", { name: "Pay" }));
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("data-invalid");
    expect(control).toHaveAccessibleDescription(
      "We send the receipt here. Enter your email address.",
    );
    expect(getByText("Email")).toHaveAttribute("data-invalid");
  },
  menu: ({ getByRole }) => {
    const trigger = getByRole("button", { name: "Edit" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    // Closed, so the menu and its items are out of the accessibility tree.
    const menu = document.getElementById(
      trigger.getAttribute("aria-controls")!,
    )!;
    expect(menu).toHaveAttribute("role", "menu");
    expect(
      [...menu.querySelectorAll(":scope > [role^=menuitem]")].map(
        (item) => item.textContent,
      ),
    ).toEqual(["Cut", "Copy", "Paste", "Word wrap", "Share"]);
    expect(
      getByRole("menuitem", { name: "Paste", hidden: true }),
    ).toHaveAttribute("data-disabled");
    expect(
      getByRole("menuitemcheckbox", { name: "Word wrap", hidden: true }),
    ).toHaveAttribute("data-checked");
    expect(
      getByRole("menuitemradio", { name: "Comfortable", hidden: true }),
    ).toHaveAttribute("data-checked");
  },
  "prompt-input": async ({ getByRole, container }) => {
    const field = getByRole<HTMLTextAreaElement>("textbox", {
      name: "Message",
    });
    expect(getByRole("button", { name: "Send" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    // A file picked through Attach is a chip, with a Remove named by it.
    expect(getByRole("button", { name: "Attach files" })).toBeDefined();
    pick(container.querySelector<HTMLInputElement>('input[type="file"]')!, [
      new File(["x"], "notes.txt", { type: "text/plain" }),
    ]);
    await settled();
    const attachments = container.querySelector(
      '[data-slot="prompt-input-attachments"]',
    )!;
    expect(attachments).toHaveTextContent("notes.txt");
    fireEvent.click(getByRole("button", { name: "Remove notes.txt" }));
    await settled();
    expect(attachments).toBeEmptyDOMElement();
    // Speech is the look's toggle button.
    expect(getByRole("button", { name: "Dictate" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    // Enter sends; while the reply is written, Submit is Stop.
    field.value = "Hello";
    fireEvent.input(field);
    await settled();
    fireEvent.keyDown(field, { key: "Enter" });
    await settled();
    expect(field).toHaveValue("");
    expect(container).toHaveTextContent("Hello");
    fireEvent.click(getByRole("button", { name: "Stop" }));
    await settled();
    expect(getByRole("button", { name: "Send" })).toHaveAttribute("data-ready");
  },
  popover: async ({ getByRole }) => {
    const trigger = getByRole("button", { name: "Notifications" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    stubPopovers();
    fireEvent.click(trigger);
    await Promise.resolve();
    flush();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      getByRole("dialog", { name: "Notifications" }),
    ).toHaveAccessibleDescription("You are all caught up.");
    fireEvent.click(getByRole("button", { name: "Close" }));
    await Promise.resolve();
    flush();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
  select: ({ getByRole }) => {
    const trigger = getByRole("combobox", { name: "Fruit" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("Apple");
    // Closed, so the list and its options are out of the accessibility tree.
    const list = document.getElementById(
      trigger.getAttribute("aria-controls")!,
    )!;
    expect(list).toHaveAttribute("role", "listbox");
    expect(
      [...list.querySelectorAll("[role=option]")].map(
        (option) => option.textContent,
      ),
    ).toEqual(["Apple", "Banana", "Cherry", "Lemon", "Orange"]);
    expect(
      getByRole("option", { name: "Apple", hidden: true }),
    ).toHaveAttribute("data-selected");
    expect(
      getByRole("option", { name: "Cherry", hidden: true }),
    ).toHaveAttribute("data-disabled");
  },
  slider: async ({ getByRole, container }) => {
    const slider = getByRole("slider", { name: "Year" });
    expect(slider).toHaveValue("1969");
    expect(container).toHaveTextContent("Year1969");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    await Promise.resolve();
    flush();
    expect(slider).toHaveValue("1970");
    expect(container).toHaveTextContent("Year1970");
  },
  switch: async ({ getByRole }) => {
    const control = getByRole("switch", { name: "Wi-Fi" });
    expect(control).toHaveAttribute("data-checked");
    fireEvent.click(control);
    // The switch changes once its click has gone through its hidden input.
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("data-unchecked");
  },
  tabs: ({ getByRole, getAllByRole }) => {
    expect(getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Account",
      "Billing",
      "Security",
    ]);
    expect(getByRole("tab", { name: "Account" })).toHaveAttribute(
      "data-selected",
    );
    expect(getByRole("tabpanel")).toHaveTextContent(
      "Your name, email address and language.",
    );
  },
};

describe.each(looks)("the $name look's worked examples", (look) => {
  const worked = examples.filter(({ example }) => example.looks?.[look.name]);

  test("has at least one", () => {
    expect(worked).not.toEqual([]);
  });

  test.each(worked)("$slug renders", async ({ slug, example }) => {
    const variant = example.looks![look.name]!;
    const rendered = render(() => (
      <div data-look={look.name}>{variant.render()}</div>
    ));
    flush();
    // A new worked example needs its case in `renders` above.
    expect(renders).toHaveProperty(slug);
    await renders[slug]!(rendered);
    expect(variant.files.map((file) => file.name)).toContain(
      `${pascalCase(slug)}Example.tsx`,
    );
  });
});
