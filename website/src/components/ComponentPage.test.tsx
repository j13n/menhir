import { fireEvent, render, within } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import { css, tsx } from "../highlight";
import ComponentPage, { type ComponentPageProps } from "./ComponentPage";
import { untimedAttribution } from "../untimedAttribution";

const switchPage: ComponentPageProps = {
  slug: "switch",
  name: "Switch",
  category: "Inputs",
  description: "A control that turns a setting on or off.",
  example: {
    css: {
      render: () => (
        <button type="button" class="switch">
          CSS switch
        </button>
      ),
      files: [
        { name: "SwitchExample.tsx", code: tsx`<button class="switch" />` },
        {
          name: "switch.css",
          code: css`.switch { border-radius: 9999px; }`,
        },
      ],
    },
    tailwind: {
      render: () => (
        <button type="button" class="rounded-full">
          Tailwind switch
        </button>
      ),
      files: [
        {
          name: "SwitchExample.tsx",
          code: tsx`<button class="rounded-full" />`,
        },
      ],
    },
  },
  anatomy: tsx`<Switch.Root>
  <Switch.Thumb />
</Switch.Root>`,
  api: [
    {
      part: "Root",
      description: "The switch itself.",
      props: [
        {
          name: "checked",
          type: "boolean",
          description: "Whether the switch is on.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Whether the switch ignores input.",
        },
      ],
    },
  ],
  keyboard: [{ keys: "Space", action: "Toggles the switch." }],
};

/** The Switch page's example, with one in the shadcn look as well. */
const withShadcnLook: ComponentPageProps["example"] = {
  ...switchPage.example,
  looks: {
    shadcn: {
      render: () => (
        <button type="button" class="bg-primary">
          shadcn switch
        </button>
      ),
      files: [
        { name: "SwitchExample.tsx", code: tsx`<button class="bg-primary" />` },
      ],
    },
  },
};

/** Each code file under the example, as its caption and its code. */
const codeFiles = (figures: HTMLElement[]) =>
  figures.map((figure) => [
    figure.querySelector("figcaption")?.textContent,
    figure.querySelector("pre code")?.textContent,
  ]);

/** The element that describes `element`, named by its `aria-describedby`. */
const describedBy = (element: HTMLElement) =>
  document.getElementById(element.getAttribute("aria-describedby") ?? "");

describe("<ComponentPage />", () => {
  test("names the component in the page heading", () => {
    const { getByRole, getByText } = render(() => (
      <ComponentPage {...switchPage} />
    ));
    expect(getByRole("heading", { level: 1 })).toHaveTextContent("Switch");
    expect(
      getByText("A control that turns a setting on or off."),
    ).toBeInTheDocument();
  });

  test("offers Tailwind CSS first, then CSS, beside the Example heading", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const example = getByRole("region", { name: "Example" });
    const heading = within(example).getByRole("heading", { name: "Example" });
    const styling = within(example).getByRole("tablist", { name: "Styling" });
    expect(heading.parentElement).toBe(styling.parentElement);
    expect(
      within(styling)
        .getAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(["Tailwind CSS", "CSS"]);
  });

  test("renders the Tailwind CSS example by default, with its code", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const example = within(getByRole("region", { name: "Example" }));
    expect(example.getByRole("tab", { name: "Tailwind CSS" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      example.queryByRole("button", { name: "CSS switch", hidden: true }),
    ).toBeNull();
    // Tailwind classes need the site's preflight, so this one is not reset.
    const live = example.getByRole("button", { name: "Tailwind switch" });
    expect(live.closest(".unstyled-example")).toBeNull();
    expect(codeFiles(example.getAllByRole("figure"))).toEqual([
      ["SwitchExample.tsx", '<button class="rounded-full" />'],
    ]);
  });

  test("switches to the CSS example, unstyled, and its code", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const example = within(getByRole("region", { name: "Example" }));
    fireEvent.click(example.getByRole("tab", { name: "CSS" }));
    flush();
    expect(example.getByRole("tab", { name: "CSS" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      example.queryByRole("button", { name: "Tailwind switch", hidden: true }),
    ).toBeNull();
    const live = example.getByRole("button", { name: "CSS switch" });
    expect(live.closest(".unstyled-example")).not.toBeNull();
    expect(codeFiles(example.getAllByRole("figure"))).toEqual([
      ["SwitchExample.tsx", '<button class="switch" />'],
      ["switch.css", ".switch { border-radius: 9999px; }"],
    ]);
  });

  test("moves between the stylings with the arrow keys, showing each example", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const example = within(getByRole("region", { name: "Example" }));
    const tailwind = example.getByRole("tab", { name: "Tailwind CSS" });
    const plain = example.getByRole("tab", { name: "CSS" });
    tailwind.focus();
    fireEvent.keyDown(tailwind, { key: "ArrowRight" });
    flush();
    expect(plain).toHaveFocus();
    expect(plain).toHaveAttribute("aria-selected", "true");
    expect(example.getByRole("button", { name: "CSS switch" })).toBeVisible();
    fireEvent.keyDown(plain, { key: "ArrowRight" });
    flush();
    expect(tailwind).toHaveFocus();
    expect(
      example.getByRole("button", { name: "Tailwind switch" }),
    ).toBeVisible();
  });

  test("offers each look the component has an example in, after Tailwind CSS and CSS", () => {
    const { getByRole } = render(() => (
      <ComponentPage {...switchPage} example={withShadcnLook} />
    ));
    const styling = within(getByRole("region", { name: "Example" })).getByRole(
      "tablist",
      { name: "Styling" },
    );
    expect(
      within(styling)
        .getAllByRole("tab")
        .map((tab) => tab.textContent),
    ).toEqual(["Tailwind CSS", "CSS", "shadcn"]);
  });

  test("switches to a look's example, inside the look and with the site's Tailwind preflight, and its code", () => {
    const { getByRole } = render(() => (
      <ComponentPage {...switchPage} example={withShadcnLook} />
    ));
    const example = within(getByRole("region", { name: "Example" }));
    fireEvent.click(example.getByRole("tab", { name: "shadcn" }));
    flush();
    expect(example.getByRole("tab", { name: "shadcn" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      example.queryByRole("button", { name: "Tailwind switch", hidden: true }),
    ).toBeNull();
    const live = example.getByRole("button", { name: "shadcn switch" });
    expect(live.closest('[data-look="shadcn"]')).not.toBeNull();
    expect(live.closest(".unstyled-example")).toBeNull();
    expect(codeFiles(example.getAllByRole("figure"))).toEqual([
      ["SwitchExample.tsx", '<button class="bg-primary" />'],
    ]);
  });

  test("shows the anatomy as code", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const anatomy = getByRole("region", { name: "Anatomy" });
    expect(anatomy.querySelector("pre code")).toHaveTextContent(
      "<Switch.Root> <Switch.Thumb /> </Switch.Root>",
    );
  });

  test("lists each part's props with type and default", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const api = getByRole("region", { name: "API reference" });
    expect(within(api).getByRole("heading", { level: 3 })).toHaveTextContent(
      "Root",
    );
    const disabled = within(api).getByRole("row", { name: /disabled/ });
    expect(
      within(disabled)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["boolean", "false", "Whether the switch ignores input."]);
    const checked = within(api).getByRole("row", { name: /checked/ });
    expect(
      within(checked)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["boolean", "—", "Whether the switch is on."]);
  });

  test("scrolls its tables inside their own box, so a phone screen does not scroll sideways", () => {
    const { getAllByRole } = render(() => <ComponentPage {...switchPage} />);
    const tables = getAllByRole("table");
    expect(tables).toHaveLength(2);
    const scrollers = tables.map((table) => table.closest('[role="group"]'));
    expect(
      scrollers.map((scroller) => scroller?.getAttribute("aria-label")),
    ).toEqual(["Root props", "Keyboard"]);
    for (const scroller of scrollers) {
      expect(scroller).toHaveClass("overflow-x-auto");
    }
  });

  test("lists keyboard interactions", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const keyboard = getByRole("region", { name: "Keyboard" });
    const space = within(keyboard).getByRole("row", { name: /Space/ });
    expect(within(space).getByRole("cell")).toHaveTextContent(
      "Toggles the switch.",
    );
  });

  test("ends with its further sections, each with its text and code", () => {
    const { getAllByRole, getByRole } = render(() => (
      <ComponentPage
        {...switchPage}
        sections={[
          { id: "in-a-form", title: "In a form", text: "Give it a name." },
        ]}
        sectionCode={{ "in-a-form": tsx`<Switch.Root name="wifi" />` }}
      />
    ));
    const section = getByRole("region", { name: "In a form" });
    expect(section).toHaveTextContent("Give it a name.");
    expect(section).toHaveTextContent('<Switch.Root name="wifi" />');
    expect(getAllByRole("region").at(-1)).toBe(section);
  });

  test("shows each file of a section with several, in order", () => {
    const { getByRole } = render(() => (
      <ComponentPage
        {...switchPage}
        sections={[{ id: "native", title: "Native", text: "No script." }]}
        sectionCode={{
          native: [tsx`<input type="checkbox" />`, css`input { color: red; }`],
        }}
      />
    ));
    const section = getByRole("region", { name: "Native" });
    expect(section.querySelectorAll("pre")).toHaveLength(2);
    expect(section.textContent).toMatch(
      /<input type="checkbox" \/>.*input \{ color: red; \}/s,
    );
  });

  test("links the section to try first right after the description", () => {
    const { getByRole } = render(() => (
      <ComponentPage
        {...switchPage}
        tryFirst={{ section: "native", text: "It needs no JavaScript." }}
        sections={[{ id: "native", title: "A native checkbox", text: "…" }]}
      />
    ));
    const link = getByRole("link", { name: "A native checkbox" });
    expect(link).toHaveAttribute("href", "#native");
    const paragraph = link.closest("p")!;
    expect(paragraph).toHaveTextContent(
      "Try first: A native checkbox. It needs no JavaScript.",
    );
    expect(paragraph.previousElementSibling).toHaveTextContent(
      "A control that turns a setting on or off.",
    );
  });

  test("shows the measured size", () => {
    const { getByText } = render(() => (
      <ComponentPage {...switchPage} size={1234} />
    ));
    expect(getByText("1.2 kB")).toBeInTheDocument();
  });

  test("links its Markdown version beside the page heading, outside the router", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const link = getByRole("link", { name: "View as Markdown" });
    expect(
      getByRole("heading", { level: 1 }).parentElement?.contains(link),
    ).toBe(true);
    expect(link).toHaveAttribute("href", "/docs/components/switch.md");
    // The router leaves an anchor with a target alone, so the file loads.
    expect(link).toHaveAttribute("target", "_self");
  });

  test("describes Copy prompt in a tooltip rather than a title", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const button = getByRole("button", { name: "Copy prompt" });
    expect(button).not.toHaveAttribute("title");
    expect(button).toHaveAccessibleDescription(
      "A prompt that asks your coding agent to add this component",
    );
    expect(describedBy(button)).toHaveAttribute("role", "tooltip");
  });

  test("describes View as Markdown in a tooltip rather than a title", () => {
    const { getByRole } = render(() => <ComponentPage {...switchPage} />);
    const link = getByRole("link", { name: "View as Markdown" });
    expect(link).not.toHaveAttribute("title");
    expect(link).toHaveAccessibleDescription(
      "This page as Markdown, for agents",
    );
    expect(describedBy(link)).toHaveAttribute("role", "tooltip");
  });

  test("copies a prompt that asks an agent to add the component from its Markdown", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    try {
      const { getByRole } = render(() => <ComponentPage {...switchPage} />);
      const button = getByRole("button", { name: "Copy prompt" });
      expect(button.parentElement).toBe(
        getByRole("link", { name: "View as Markdown" }).parentElement,
      );

      fireEvent.click(button);
      await Promise.resolve();
      flush();
      expect(writeText).toHaveBeenCalledWith(
        `Add the Menhir Switch from ${location.origin}/docs/components/switch.md`,
      );
      // The button's own status, beside it.
      expect(button.nextElementSibling).toHaveAttribute("role", "status");
      expect(button.nextElementSibling).toHaveTextContent("Copied");
    } finally {
      Reflect.deleteProperty(navigator, "clipboard");
    }
  });

  test("says when the size has not been measured yet", () => {
    const { getByText } = render(() => <ComponentPage {...switchPage} />);
    expect(getByText("Not measured yet")).toBeInTheDocument();
  });

  test("updates when a prop changes, without tripping a Solid diagnostic", async () => {
    // captureArtifact records Solid's dev-mode diagnostics during the
    // scenario. Each code maps to its repair in
    // node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md.
    // The name comes from a signal so that a misplaced read is reactive
    // and would be reported.
    const { artifact } = await captureArtifact(
      () => {
        const [name, setName] = createSignal("Switch");
        const { getByRole } = render(() => (
          <ComponentPage {...switchPage} name={name()} size={1234} />
        ));
        setName("Toggle");
        flush();
        expect(getByRole("heading", { level: 1 })).toHaveTextContent("Toggle");
      },
      { scenario: "component-page-render", attribution: untimedAttribution },
    );
    expectNoDiagnostics(artifact);
  });
});
