import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";

import { createRenderer, describeConformance, screen } from "#test-utils";

import { TestCalendar } from "../../../test/calendar/TestCalendar.tsx";
import { Calendar } from "../index.ts";

describe("<Calendar.Heading />", () => {
  const { render } = createRenderer();

  it("is a polite live region with the month and year in locale, and data-month", async () => {
    await render(() => (
      <Calendar.Root defaultMonth="2026-12" locale="de-DE">
        <Calendar.Heading data-testid="heading" />
      </Calendar.Root>
    ));

    const heading = screen.getByTestId("heading");
    expect(heading.tagName).toBe("DIV");
    expect(heading).toHaveAttribute("aria-live", "polite");
    expect(heading).toHaveTextContent(/^Dezember 2026$/);
    expect(heading).toHaveAttribute("data-month", "2026-12");
  });

  it("writes the month in format, and follows a change of month and of locale", async () => {
    const [month, setMonth] = createSignal("2026-12");
    const [locale, setLocale] = createSignal("en-US");
    await render(() => (
      <Calendar.Root month={month()} locale={locale()}>
        <Calendar.Heading
          data-testid="heading"
          format={{ month: "short", year: "2-digit" }}
        />
      </Calendar.Root>
    ));
    const heading = screen.getByTestId("heading");
    expect(heading).toHaveTextContent(/^Dec 26$/);

    setMonth("2027-01");
    await vi.waitFor(() => expect(heading).toHaveTextContent(/^Jan 27$/));
    expect(heading).toHaveAttribute("data-month", "2027-01");

    setLocale("fr-FR");
    await vi.waitFor(() => expect(heading).toHaveTextContent(/^janv\. 27$/));
  });

  it("keeps the id the Grid names, over the consumer's", async () => {
    await render(() => (
      <Calendar.Root defaultMonth="2026-12" locale="en-US">
        <Calendar.Heading
          data-testid="heading"
          {...({ id: "mine" } as object)}
        />
        <Calendar.Grid />
      </Calendar.Root>
    ));

    expect(screen.getByTestId("heading").id).not.toBe("mine");
    expect(screen.getByRole("grid")).toHaveAccessibleName("December 2026");
  });

  it("labels the Grid", async () => {
    await render(() => <TestCalendar defaultMonth="2026-12" locale="en-US" />);

    expect(screen.getByRole("grid")).toHaveAccessibleName("December 2026");
  });
});

describeConformance(
  "<Calendar.Heading />",
  (props) => (
    <Calendar.Root>
      <Calendar.Heading {...props} />
    </Calendar.Root>
  ),
  { tagName: "DIV" },
);
