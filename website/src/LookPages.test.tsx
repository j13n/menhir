import { fireEvent, render, within } from "@solidjs/testing-library";
import { captureArtifact, expectNoDiagnostics } from "@solidjs/diagnostics";
import type { Component } from "solid-js";
import { flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";
import { cleanup } from "@solidjs/testing-library";

import LookSidebar from "./components/LookSidebar";
import { PackageManagerProvider } from "./components/PackageManager";
import { type LookName, looks } from "./looks";
import {
  Badge as BootstrapBadge,
  badgeClass as bootstrapBadgeClass,
  badgeVariants as bootstrapBadgeVariants,
} from "./looks/bootstrap/components/badge";
import bootstrapBadgeStyles from "./looks/bootstrap/components/badge.module.css";
import { buttonVariants as bootstrapButtonVariants } from "./looks/bootstrap/components/button";
import { lookComponents, registryPath } from "./looks/components";
import { badgeVariants as shadcnBadgeVariants } from "./looks/shadcn/components/badge";
import { buttonVariants as shadcnButtonVariants } from "./looks/shadcn/components/button";
import { siteUrl } from "./site";
import { untimedAttribution } from "./untimedAttribution";

// Each look's pages render the same examples, with the same ids.
afterEach(cleanup);

// The look components' files and the look pages' route files, from the
// folders themselves, so that a component cannot be added without a page,
// or a page without being listed.
const componentFiles = Object.keys(
  import.meta.glob("./looks/*/components/*.tsx"),
).map((path) => {
  const [, look, slug] = path.match(
    /^\.\/looks\/([^/]+)\/components\/([^/]+)\.tsx$/,
  )!;
  return `${look}/${slug}`;
});
const routes = import.meta.glob<{ default: Component }>(
  "./routes/{shadcn,bootstrap}/*.tsx",
  { eager: true },
);
const pageOf = (look: string, slug: string) =>
  routes[`./routes/${look}/${slug}.tsx`]?.default;

/** The popup a Trigger opens, which its `aria-controls` names. */
const popupOf = (trigger: HTMLElement) =>
  document.getElementById(trigger.getAttribute("aria-controls")!)!;

const listed = looks.flatMap((look) =>
  lookComponents[look.name].map((component) => ({ look, component })),
);

describe("the look components", () => {
  test("are each a file of src/looks/<look>/components/, and every such file is listed", () => {
    expect(listed).not.toEqual([]);
    expect(
      listed
        .map(({ look, component }) => `${look.name}/${component.slug}`)
        .sort(),
    ).toEqual(componentFiles.sort());
  });

  test("are listed by name within each look", () => {
    for (const look of looks) {
      const names = lookComponents[look.name].map(
        (component) => component.name,
      );
      expect(names).toEqual(names.toSorted());
    }
  });

  test.each(listed)(
    "$look.name's $component.name has a page, linked from the look's sidebar",
    ({ look, component }) => {
      expect(pageOf(look.name, component.slug)).toBeDefined();
      const { getByRole } = render(() => <LookSidebar look={look.name} />);
      const nav = within(
        getByRole("navigation", { name: `${look.label} look` }),
      );
      expect(nav.getByRole("link", { name: component.name })).toHaveAttribute(
        "href",
        `/${look.name}/${component.slug}`,
      );
    },
  );

  test("each look with components has an index page, and the sidebar links it first", () => {
    for (const look of looks.filter(
      (look) => lookComponents[look.name].length > 0,
    )) {
      expect(pageOf(look.name, "index")).toBeDefined();
      const { getByRole, unmount } = render(() => (
        <LookSidebar look={look.name} />
      ));
      const nav = getByRole("navigation", { name: `${look.label} look` });
      expect(within(nav).getAllByRole("link")[0]).toHaveAttribute(
        "href",
        `/${look.name}`,
      );
      unmount();
    }
  });

  test("have no page without a listed component", () => {
    const pages = Object.keys(routes)
      .map((path) => path.match(/^\.\/routes\/([^/]+)\/([^/]+)\.tsx$/)!)
      .filter(([, , slug]) => slug !== "index")
      .map(([, look, slug]) => `${look}/${slug}`);
    expect(pages.sort()).toEqual(
      listed
        .map(({ look, component }) => `${look.name}/${component.slug}`)
        .sort(),
    );
  });
});

describe.each(listed)(
  "the page of $look.name's $component.name",
  ({ look, component }) => {
    const Page = () => {
      const Route = pageOf(look.name, component.slug)!;
      return (
        <PackageManagerProvider>
          <Route />
        </PackageManagerProvider>
      );
    };

    test("names it, shows it live in the look, and links its Markdown", () => {
      const { getByRole, container } = render(() => <Page />);
      flush();
      expect(getByRole("heading", { level: 1 })).toHaveTextContent(
        component.name,
      );
      expect(
        container.querySelector(`.live-example[data-look="${look.name}"]`),
      ).not.toBeNull();
      expect(getByRole("link", { name: "View as Markdown" })).toHaveAttribute(
        "href",
        `/${look.name}/${component.slug}.md`,
      );
    });

    test("gives the command that installs it with the shadcn CLI from the registry", () => {
      const { getByRole } = render(() => <Page />);
      flush();
      const install = within(getByRole("region", { name: "Install" }));
      expect(install.getByText(/shadcn@latest add/)).toHaveTextContent(
        `${siteUrl}${registryPath(look.name, component.slug)}`,
      );
      expect(
        install.getByRole("link", { name: `${look.label} look's page` }),
      ).toHaveAttribute("href", `/${look.name}`);
    });

    test("shows its source and its example's, imports as an app has them", () => {
      const { getByRole } = render(() => <Page />);
      flush();
      const source = getByRole("region", { name: "Source" });
      expect(
        within(source).getByRole("group", { name: `${component.slug}.tsx` }),
      ).toHaveTextContent("Menhir");
      const usage = getByRole("region", { name: "Usage" });
      expect(usage).toHaveTextContent(`@/components/ui/${component.slug}`);
      expect(usage).not.toHaveTextContent("../looks/");
    });

    test("links the Menhir component it styles", () => {
      const { queryByRole } = render(() => <Page />);
      flush();
      const link = queryByRole("link", { name: component.name });
      if (component.styles) {
        expect(link).toHaveAttribute(
          "href",
          `/docs/components/${component.slug}`,
        );
      } else {
        expect(link).toBeNull();
      }
    });

    test("reports no Solid diagnostics", async () => {
      const { artifact } = await captureArtifact(
        () => {
          render(() => <Page />);
          flush();
        },
        {
          scenario: `${look.name}-${component.slug}-page`,
          attribution: untimedAttribution,
        },
      );
      expectNoDiagnostics(artifact);
    });
  },
);

describe.each(looks)("the $label look's Dialog page", (look) => {
  test("names the close button the Popup adds", () => {
    const Route = pageOf(look.name, "dialog")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("main")).toHaveTextContent(
      'Its Popup adds a close button in its corner, named "Close".',
    );
  });
});

describe.each(looks)("the $label look's Field page", (look) => {
  test("says its Control is Menhir's Input, styled by the Field", () => {
    const Route = pageOf(look.name, "field")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("main")).toHaveTextContent(
      "Its Control is Menhir's Input, styled as the look's text field",
    );
  });
});

describe.each(looks)("the $label look's Menu page", (look) => {
  test("says what its parts add, and renders its checkable items with their indicator", () => {
    const Route = pageOf(look.name, "menu")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("main")).toHaveTextContent(
      "Its Trigger renders through the look's Button; its checkbox and radio items add their indicator.",
    );
    const example = within(getByRole("main"));
    // Closed, so the items are out of the accessibility tree.
    const wrap = example.getByRole("menuitemcheckbox", {
      name: "Word wrap",
      hidden: true,
    });
    expect(
      wrap.querySelector('[data-slot="menu-item-indicator"]'),
    ).toHaveAttribute("data-checked");
    const compact = example.getByRole("menuitemradio", {
      name: "Compact",
      hidden: true,
    });
    expect(
      compact.querySelector('[data-slot="menu-item-indicator"]'),
    ).toHaveAttribute("data-unchecked");
  });
});

/** The variants a look's Popover Trigger and Close take when given none. */
const popoverButtons = {
  shadcn: {
    trigger: shadcnButtonVariants.outline,
    close: shadcnButtonVariants.outline,
  },
  bootstrap: {
    trigger: bootstrapButtonVariants.secondary,
    close: bootstrapButtonVariants.outline,
  },
};

describe.each(looks)("the $label look's Popover page", (look) => {
  test("says its Trigger and Close render through the look's Button", () => {
    const Route = pageOf(look.name, "popover")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("main")).toHaveTextContent(
      "Its Trigger and Close render through the look's Button.",
    );
    const trigger = within(getByRole("main")).getByRole("button", {
      name: "Notifications",
    });
    expect(trigger).toHaveClass(popoverButtons[look.name].trigger);
    // Closed, so the popover is out of the accessibility tree.
    const popup = popupOf(trigger);
    expect(
      within(popup).getByRole("button", { name: "Close", hidden: true }),
    ).toHaveClass(popoverButtons[look.name].close);
  });
});

describe.each(looks)("the $label look's Select page", (look) => {
  test("says what its parts add, and renders the chevron and the selected item's indicator", () => {
    const Route = pageOf(look.name, "select")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("main")).toHaveTextContent(
      "Its Trigger adds the chevron; its items add the indicator of the selected one.",
    );
    const example = within(getByRole("main"));
    const trigger = example.getByRole("combobox", { name: "Fruit" });
    expect(trigger).toHaveTextContent("Apple");
    expect(
      trigger.querySelector('[data-slot="select-chevron"]'),
    ).toHaveAttribute("aria-hidden", "true");
    // Closed, so the options are out of the accessibility tree.
    const indicatorOf = (name: string) =>
      example
        .getByRole("option", { name, hidden: true })
        .querySelector('[data-slot="select-item-indicator"]');
    expect(indicatorOf("Apple")).toHaveAttribute("data-selected");
    expect(indicatorOf("Banana")).toHaveAttribute("data-unselected");
  });
});

describe.each(looks)("the $label look's Tabs page", (look) => {
  test("renders the look's parts, and shows the panel of the tab that is picked", async () => {
    const Route = pageOf(look.name, "tabs")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const main = getByRole("main");
    expect(main).toHaveTextContent(
      "A set of panels shown one at a time, each opened by its tab in a list above them.",
    );
    const example = within(main);
    const list = example.getByRole("tablist", { name: "Settings" });
    expect(list).toHaveAttribute("data-slot", "tabs-list");
    expect(list.closest('[data-slot="tabs"]')).not.toBeNull();
    const billing = example.getByRole("tab", { name: "Billing" });
    expect(billing).toHaveAttribute("data-slot", "tabs-tab");
    expect(example.getByRole("tabpanel")).toHaveAttribute(
      "data-slot",
      "tabs-panel",
    );
    fireEvent.click(billing);
    await Promise.resolve();
    flush();
    expect(billing).toHaveAttribute("data-selected");
    expect(example.getByRole("tabpanel")).toHaveTextContent(
      "Your plan, payment method and invoices.",
    );
  });
});

/** The variants a look's Prompt Input buttons take. */
const promptInputButtons = {
  shadcn: {
    submit: shadcnButtonVariants.primary,
    attach: shadcnButtonVariants.outline,
    speech: shadcnButtonVariants.outline,
  },
  bootstrap: {
    submit: bootstrapButtonVariants.primary,
    attach: bootstrapButtonVariants.outline,
    speech: bootstrapButtonVariants.outline,
  },
};

describe.each(looks)("the $label look's Prompt Input page", (look) => {
  test("says its buttons render through the look's Button, and Submit holds a Send and a Stop icon", () => {
    const Route = pageOf(look.name, "prompt-input")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const main = getByRole("main");
    expect(main).toHaveTextContent(
      "Submit, Stop, Attach and Speech render through the look's Button.",
    );
    const example = within(main.querySelector<HTMLElement>(".live-example")!);
    const buttons = promptInputButtons[look.name];
    const submit = example.getByRole("button", { name: "Send" });
    expect(submit).toHaveClass(buttons.submit);
    expect(example.getByRole("button", { name: "Attach files" })).toHaveClass(
      buttons.attach,
    );
    expect(example.getByRole("button", { name: "Dictate" })).toHaveClass(
      buttons.speech,
    );
    for (const icon of ["send", "stop"]) {
      expect(
        submit.querySelector(`[data-slot="prompt-input-${icon}-icon"]`),
        icon,
      ).toHaveAttribute("aria-hidden", "true");
    }
  });
});

/** Each look's Badge variants, by name. */
const badgeVariants: Record<LookName, Record<string, string>> = {
  shadcn: shadcnBadgeVariants,
  bootstrap: bootstrapBadgeVariants,
};

describe.each(looks)("the $label look's Badge page", (look) => {
  test("renders a <span> of each variant", () => {
    const Route = pageOf(look.name, "badge")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const main = getByRole("main");
    expect(main).toHaveTextContent(
      "A small label on or beside what it describes, such as a status or a count.",
    );
    const badges = [
      ...main.querySelectorAll<HTMLElement>(
        '.live-example [data-slot="badge"]',
      ),
    ];
    expect(new Set(badges.map((badge) => badge.tagName))).toEqual(
      new Set(["SPAN"]),
    );
    for (const variant of Object.values(badgeVariants[look.name])) {
      expect(
        badges.some((badge) =>
          badge.classList.contains(variant.split(" ")[0]!),
        ),
        variant,
      ).toBe(true);
    }
  });
});

describe("the Bootstrap look's Badge", () => {
  test("takes corner, for a count on an icon button's corner", () => {
    const { getByText } = render(() => (
      <>
        <BootstrapBadge corner pill aria-hidden="true">
          3
        </BootstrapBadge>
        <BootstrapBadge>New</BootstrapBadge>
      </>
    ));
    expect(getByText("3")).toHaveClass(bootstrapBadgeStyles.corner!);
    expect(getByText("New")).not.toHaveClass(bootstrapBadgeStyles.corner!);
    expect(bootstrapBadgeClass({ corner: true })).toContain(
      bootstrapBadgeStyles.corner,
    );
  });

  test("its page shows a count on an icon button", () => {
    const Route = pageOf("bootstrap", "badge")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const button = getByRole("button", { name: "Messages, 3 unread" });
    expect(button.closest(".live-example")).not.toBeNull();
    const badge = button.querySelector('[data-slot="badge"]');
    expect(badge).toHaveTextContent("3");
    expect(badge).toHaveAttribute("aria-hidden", "true");
    expect(badge).toHaveClass(bootstrapBadgeStyles.corner!);
  });
});

describe("the Bootstrap look's Popover page", () => {
  test("renders the arrow the Popup adds, before its header", () => {
    const Route = pageOf("bootstrap", "popover")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const trigger = within(getByRole("main")).getByRole("button", {
      name: "Notifications",
    });
    const popup = popupOf(trigger);
    expect(popup.firstElementChild).toHaveAttribute(
      "data-slot",
      "popover-arrow",
    );
    expect(popup.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe.each(looks)("the $label look's page's demo", (look) => {
  test("changes the email in a Field, which shows its error once touched", async () => {
    const Route = pageOf(look.name, "index")!;
    const { getAllByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    // In the closed dialog, out of the accessibility tree; the grid's Field
    // example has an Email field too.
    const control = getAllByRole("textbox", { name: "Email", hidden: true })
      .filter((textbox) => textbox.closest("dialog"))
      .at(0)!;
    expect(control).toBeRequired();
    expect(control).not.toHaveAttribute("data-invalid");
    fireEvent.input(control, { target: { value: "ada" } });
    fireEvent.focusOut(control);
    await Promise.resolve();
    flush();
    expect(control).toHaveAttribute("data-invalid");
    expect(control).toHaveAccessibleDescription(
      "Enter an email address, such as ada@example.com.",
    );
  });

  test("says why product news is off in a Popover beside it", () => {
    const Route = pageOf(look.name, "index")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    expect(getByRole("switch", { name: "Product news" })).toBeDisabled();
    const trigger = getByRole("button", { name: "Why is product news off?" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    // Closed, so the popover is out of the accessibility tree.
    const popup = popupOf(trigger);
    expect(
      within(popup).getByRole("heading", {
        name: "Product news",
        hidden: true,
      }),
    ).toBeDefined();
    expect(popup).toHaveTextContent("Your organization turned it off.");
  });

  test("picks the notification sound from a Select", () => {
    const Route = pageOf(look.name, "index")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const trigger = getByRole("combobox", { name: "Sound" });
    expect(trigger).toHaveTextContent("Chime");
    // Closed, so the list and its options are out of the accessibility tree.
    expect(
      within(popupOf(trigger))
        .getAllByRole("option", { hidden: true })
        .map((option) => option.textContent),
    ).toEqual(["Chime", "Ping", "None"]);
  });

  test("groups the settings in Tabs, and shows quiet hours in the second", async () => {
    const Route = pageOf(look.name, "index")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const list = within(getByRole("tablist", { name: "Notifications" }));
    expect(list.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "General",
      "Quiet hours",
    ]);
    const general = list.getByRole("tab", { name: "General" });
    expect(general).toHaveAttribute("data-selected");
    expect(
      within(getByRole("tabpanel", { name: "General" })).getByRole("switch", {
        name: "Comments on your posts",
      }),
    ).toBeDefined();
    fireEvent.click(list.getByRole("tab", { name: "Quiet hours" }));
    await Promise.resolve();
    flush();
    expect(
      within(getByRole("tabpanel", { name: "Quiet hours" })).getByRole(
        "switch",
        { name: "Every night, 22:00 to 07:00" },
      ),
    ).toBeDefined();
  });

  test("marks the email address as verified with a Badge", () => {
    const Route = pageOf(look.name, "index")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const badge = getByRole("main").querySelector('[data-slot="badge"]');
    expect(badge).toHaveTextContent("Verified");
    expect(badge?.parentElement).toHaveTextContent("ada@example.com");
  });

  test("mutes the notifications from a Menu in the card's header", () => {
    const Route = pageOf(look.name, "index")!;
    const { getByRole } = render(() => (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    ));
    flush();
    const trigger = getByRole("button", { name: "Mute" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    // Closed, so the menu and its items are out of the accessibility tree.
    const menu = popupOf(trigger);
    expect(
      within(menu)
        .getAllByRole("menuitem", { hidden: true })
        .map((item) => item.textContent),
    ).toEqual(["For an hour", "Until tomorrow"]);
    expect(
      within(menu).getByRole("menuitemcheckbox", {
        name: "Except mentions",
        hidden: true,
      }),
    ).toHaveAttribute("data-checked");
  });
});

describe("the shadcn look's page", () => {
  const Page = () => {
    const Route = pageOf("shadcn", "index")!;
    return (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    );
  };

  test("opens with a demo built from the look's components", () => {
    const { getByRole, getAllByRole } = render(() => <Page />);
    flush();
    expect(getByRole("heading", { level: 1 })).toHaveTextContent(
      "The shadcn look",
    );
    expect(getAllByRole("switch").length).toBeGreaterThan(0);
    expect(getAllByRole("button", { name: "Save" }).length).toBeGreaterThan(0);
    expect(getByRole("button", { name: "Change" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });

  test("links every component's page from its grid", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const grid = within(getByRole("region", { name: "Components" }));
    for (const component of lookComponents.shadcn) {
      expect(grid.getByRole("link", { name: component.name })).toHaveAttribute(
        "href",
        `/shadcn/${component.slug}`,
      );
    }
  });

  test("gives the command that installs the look's tokens", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const setup = within(getByRole("region", { name: "Setup" }));
    expect(setup.getByText(/shadcn@latest add/)).toHaveTextContent(
      `${siteUrl}/r/shadcn/tokens.json`,
    );
  });

  test("declares the light color-scheme beside the dark one, which a build without light-dark() needs", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const setup = getByRole("region", { name: "Setup" }).textContent;
    expect(setup).toMatch(/:root \{\s*color-scheme: light;\s*\}/);
    expect(setup).toMatch(
      /:root\[data-color-scheme="dark"\] \{\s*color-scheme: dark;\s*\}/,
    );
  });

  test("maps shadcn/ui's names to Menhir's: the look's page where it has the component, else the docs", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const names = within(getByRole("region", { name: "shadcn/ui's names" }));
    expect(names.getByRole("link", { name: "menu" })).toHaveAttribute(
      "href",
      "/shadcn/menu",
    );
    expect(names.getByRole("link", { name: "prompt-input" })).toHaveAttribute(
      "href",
      "/shadcn/prompt-input",
    );
    expect(names.getByRole("link", { name: "drawer" })).toHaveAttribute(
      "href",
      "/docs/components/drawer",
    );
  });
});

describe("the Bootstrap look's page", () => {
  const Page = () => {
    const Route = pageOf("bootstrap", "index")!;
    return (
      <PackageManagerProvider>
        <Route />
      </PackageManagerProvider>
    );
  };

  test("opens with a demo built from the look's components, in the look", () => {
    const { getByRole, getAllByRole } = render(() => <Page />);
    flush();
    expect(getByRole("heading", { level: 1 })).toHaveTextContent(
      "The Bootstrap look",
    );
    const control = getAllByRole("switch")[0]!;
    expect(control.closest("[data-look]")).toHaveAttribute(
      "data-look",
      "bootstrap",
    );
    expect(getAllByRole("button", { name: "Save" }).length).toBeGreaterThan(0);
    expect(getByRole("button", { name: "Change" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });

  test("links every component's page from its grid", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const grid = within(getByRole("region", { name: "Components" }));
    for (const component of lookComponents.bootstrap) {
      expect(grid.getByRole("link", { name: component.name })).toHaveAttribute(
        "href",
        `/bootstrap/${component.slug}`,
      );
    }
  });

  test("gives the command that installs the look's tokens, and where to put data-look", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const region = getByRole("region", { name: "Setup" });
    expect(within(region).getByText(/shadcn@latest add/)).toHaveTextContent(
      `${siteUrl}/r/bootstrap/tokens.json`,
    );
    expect(region).toHaveTextContent('data-look="bootstrap"');
    expect(region).toHaveTextContent("tokens.css");
  });

  test("maps Bootstrap's names to Menhir's: the look's page where it has the component, else the docs", () => {
    const { getByRole } = render(() => <Page />);
    flush();
    const names = within(getByRole("region", { name: "Bootstrap's names" }));
    expect(names.getByRole("link", { name: "menu" })).toHaveAttribute(
      "href",
      "/bootstrap/menu",
    );
    expect(names.getByRole("link", { name: "prompt-input" })).toHaveAttribute(
      "href",
      "/bootstrap/prompt-input",
    );
    expect(names.getByRole("link", { name: "drawer" })).toHaveAttribute(
      "href",
      "/docs/components/drawer",
    );
  });
});
