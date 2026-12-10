// The test list and the cases left out are in ../README.md, "Attachments".
import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputRootProps } from "../root/PromptInputRoot.tsx";

const button = () => screen.getByRole("button", { name: "Attach" });
const fileInput = () =>
  document.querySelector<HTMLInputElement>('input[type="file"]')!;
const file = (name: string) => new File(["x"], name, { type: "text/plain" });

describeConformance(
  "<PromptInput.Attach />",
  (props) => (
    <PromptInput.Root>
      <PromptInput.Attach {...props} />
    </PromptInput.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<PromptInput.Attach />", () => {
  const { render } = createRenderer();

  const renderAttach = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root {...props}>
        <PromptInput.Attach aria-label="Attach" />
      </PromptInput.Root>
    ));

  it("renders a button followed by a hidden file input with multiple, aria-hidden, tabindex=-1 and the Root's accept", async () => {
    await renderAttach({ accept: "image/*" });

    expect(button()).toHaveAttribute("type", "button");
    expect(button()).toHaveAttribute("data-ready", "");
    expect(button().nextElementSibling).toBe(fileInput());
    expect(fileInput()).toHaveAttribute("hidden");
    expect(fileInput()).toHaveAttribute("multiple");
    expect(fileInput()).toHaveAttribute("aria-hidden", "true");
    expect(fileInput()).toHaveAttribute("tabindex", "-1");
    expect(fileInput()).toHaveAttribute("accept", "image/*");
    expect(fileInput()).not.toHaveAttribute("name");
  });

  it("is not multiple when maxFiles is 1", async () => {
    await renderAttach({ maxFiles: 1 });

    expect(fileInput()).not.toHaveAttribute("multiple");
  });

  it("clicks the file input when pressed, which opens the picker", async () => {
    const { user } = await renderAttach();
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    fileInput().addEventListener("click", onClick);

    await user.click(button());

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("attaches the files picked, in order, with pick and the input's change event, and empties the input", async () => {
    const onFilesChange = vi.fn();
    const first = file("a.txt");
    const second = file("b.txt");
    const { user } = await renderAttach({ onFilesChange });

    await user.upload(fileInput(), [first, second]);
    await afterFlush();

    const [files, details] = onFilesChange.mock.lastCall!;
    expect(files).toEqual([first, second]);
    expect(details.reason).toBe("pick");
    expect(details.event.type).toBe("change");
    expect(fileInput().value).toBe("");
  });

  it("is disabled natively by the consumer's disabled, with data-disabled", async () => {
    await render(() => (
      <PromptInput.Root>
        <PromptInput.Attach aria-label="Attach" disabled />
      </PromptInput.Root>
    ));

    expect(button()).toBeDisabled();
    expect(button()).toHaveAttribute("data-disabled", "");
  });
});
