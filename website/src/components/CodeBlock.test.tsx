import { render } from "@solidjs/testing-library";
import { describe, expect, test } from "vitest";

import { tsx } from "../highlight";
import CodeBlock from "./CodeBlock";

describe("CodeBlock", () => {
  test("shows the code, each token in a span the theme colours", () => {
    const { container } = render(() => (
      <CodeBlock code={tsx`const label = "<b>";`} />
    ));
    const pre = container.querySelector("pre")!;
    expect(pre).toHaveClass("th-code");
    expect(pre).toHaveAttribute("data-language", "tsx");
    expect(pre.querySelector("code")!.textContent).toBe('const label = "<b>";');
    expect(pre.querySelector(".th-keyword")).toHaveTextContent("const");
    expect(pre.querySelector("b")).toBeNull();
  });

  test("scrolls sideways in a Scroll Area, the <pre> its scroller, named Code", () => {
    const { getByRole } = render(() => (
      <CodeBlock code={tsx`const label = "<b>";`} />
    ));
    const scroller = getByRole("group", { name: "Code" });
    expect(scroller.tagName).toBe("PRE");
    expect(scroller).toHaveClass("overflow-x-auto");
    expect(scroller.firstElementChild!.tagName).toBe("CODE");
  });

  test("takes a name for its scroller, such as the file it shows", () => {
    const { getByRole } = render(() => (
      <CodeBlock code={tsx`<Switch.Root />`} label="Switch.tsx" />
    ));
    expect(getByRole("group", { name: "Switch.tsx" }).tagName).toBe("PRE");
  });

  test("puts its classes on the outer box, in place of its margin", () => {
    const { container } = render(() => (
      <CodeBlock code={tsx`<Switch.Root />`} class="m-0" />
    ));
    const box = container.firstElementChild!;
    expect(box).toHaveClass("m-0");
    expect(box).not.toHaveClass("my-3");
    expect(box.querySelector("pre")).toHaveClass("m-0");
  });
});
