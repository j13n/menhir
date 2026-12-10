import { fireEvent, render, within } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { describe, expect, test } from "vitest";

import { badgeVariants } from "./looks/shadcn/components/badge";
// Kept outside src/routes so the file-system router never sees it as a page.
import Badge from "./routes/docs/badge";

describe("badge page", () => {
  test("says a badge is a styled span, not a component", () => {
    const { getByRole } = render(() => <Badge />);
    expect(getByRole("heading", { level: 1 })).toHaveTextContent("Badge");
    const section = getByRole("region", { name: "A styled span" });
    expect(section).toHaveTextContent("Menhir has no Badge component");
    // The example's code uses the look's Badge, imported as an app has it.
    expect(section.querySelector("pre code")).toHaveTextContent(
      'import { Badge } from "@/components/ui/badge";',
    );
  });

  test("shows each variant of the shadcn look's Badge, and links each look's Badge", () => {
    const { getByRole } = render(() => <Badge />);
    const section = getByRole("region", { name: "A styled span" });
    const badges = [
      ...section.querySelectorAll('[data-look=shadcn] [data-slot="badge"]'),
    ];
    expect(badges.map((badge) => badge.textContent)).toEqual([
      "New",
      "Draft",
      "Failed",
      "Beta",
    ]);
    expect(badges.map((badge) => badge.tagName)).toEqual([
      "SPAN",
      "SPAN",
      "SPAN",
      "SPAN",
    ]);
    const variants = [
      "primary",
      "secondary",
      "destructive",
      "outline",
    ] as const;
    badges.forEach((badge, index) => {
      expect(badge).toHaveClass(...badgeVariants[variants[index]!].split(" "));
    });
    const links = within(section);
    expect(
      links.getByRole("link", { name: "the shadcn look's Badge" }),
    ).toHaveAttribute("href", "/shadcn/badge");
    expect(
      links.getByRole("link", { name: "the Bootstrap look's Badge" }),
    ).toHaveAttribute("href", "/bootstrap/badge");
  });

  test("builds the badges of its other examples with the shadcn look's Badge", () => {
    const { getByRole } = render(() => <Badge />);
    for (const name of ["A count that changes", "A count on an icon button"]) {
      expect(
        getByRole("region", { name }).querySelector(
          '[data-look=shadcn] [data-slot="badge"]',
        ),
        name,
      ).not.toBeNull();
    }
  });

  /** The statuses in a region, the code blocks' "Copied" left out. */
  const exampleStatuses = (region: HTMLElement) =>
    within(region)
      .queryAllByRole("status")
      .filter((status) => !status.parentElement?.querySelector("pre"));

  test("announces a count that changes through a status that is there before it changes", async () => {
    const { getByRole } = render(() => <Badge />);
    const element = getByRole("region", { name: "A count that changes" });
    const region = within(element);
    const [status] = exampleStatuses(element);
    expect(exampleStatuses(element)).toHaveLength(1);
    expect(status).toHaveTextContent("2 unread messages");
    fireEvent.click(region.getByRole("button", { name: "Receive a message" }));
    flush();
    // The same element, so a screen reader announces its new text.
    expect(exampleStatuses(element)).toEqual([status]);
    expect(status).toHaveTextContent("3 unread messages");
  });

  test("makes a count on an icon button part of the button's name", () => {
    const { getByRole } = render(() => <Badge />);
    const element = getByRole("region", { name: "A count on an icon button" });
    expect(
      within(element).getByRole("button", { name: "Messages, 3 unread" }),
    ).toBeInTheDocument();
    expect(exampleStatuses(element)).toEqual([]);
  });

  test("says a badge needs text, not colour alone, and that a multi combobox's chips are not badges", () => {
    const { getByRole } = render(() => <Badge />);
    const colour = getByRole("region", { name: "Colour that means something" });
    expect(colour).toHaveTextContent("WCAG 1.4.1");
    const chips = getByRole("region", { name: "Chips are not badges" });
    expect(
      within(chips).getByRole("link", { name: "Multi Combobox" }),
    ).toHaveAttribute("href", "/docs/components/multi-combobox");
  });
});
