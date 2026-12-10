// The test list and the cases left out are in ../README.md, "Attachments".
import { describe, expect, it, vi } from "vitest";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputRootProps } from "../root/PromptInputRoot.tsx";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const remove = (name: string) =>
  screen.getByRole("button", { name: `Remove ${name}` });
const names = () =>
  screen.queryAllByRole("listitem").map((item) => item.dataset.name);
const file = (name: string) => new File(["x"], name, { type: "text/plain" });

describeConformance(
  "<PromptInput.AttachmentRemove />",
  (props) => (
    <PromptInput.Root defaultFiles={[file("a.txt")]}>
      <PromptInput.Attachments>
        {(file) => (
          <PromptInput.Attachment file={file}>
            <PromptInput.AttachmentRemove {...props} />
          </PromptInput.Attachment>
        )}
      </PromptInput.Attachments>
    </PromptInput.Root>
  ),
  { tagName: "BUTTON" },
);

describe("<PromptInput.AttachmentRemove />", () => {
  const { render } = createRenderer();

  const renderPrompt = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root {...props}>
        <PromptInput.Attachments>
          {(file) => (
            <PromptInput.Attachment file={file}>
              {file.name}
              <PromptInput.AttachmentRemove
                aria-label={`Remove ${file.name}`}
              />
            </PromptInput.Attachment>
          )}
        </PromptInput.Attachments>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));

  it("renders a button that removes its file when pressed, with remove-press and the click", async () => {
    const onFilesChange = vi.fn();
    const kept = file("b.txt");
    const { user } = await renderPrompt({
      defaultFiles: [file("a.txt"), kept],
      onFilesChange,
    });
    expect(remove("a.txt")).toHaveAttribute("type", "button");

    await user.click(remove("a.txt"));
    await afterFlush();

    expect(names()).toEqual(["b.txt"]);
    const [files, details] = onFilesChange.mock.lastCall!;
    expect(files).toEqual([kept]);
    expect(details.reason).toBe("remove-press");
    expect(details.event.type).toBe("click");
  });

  it("removes its file on Enter and on Space", async () => {
    const { user } = await renderPrompt({
      defaultFiles: [file("a.txt"), file("b.txt")],
    });

    remove("a.txt").focus();
    await user.keyboard("{Enter}");
    await afterFlush();
    expect(names()).toEqual(["b.txt"]);

    remove("b.txt").focus();
    await user.keyboard(" ");
    await afterFlush();
    expect(names()).toEqual([]);
  });

  it.skipIf(isJSDOM)(
    "moves focus to the next attachment's Remove, else the previous one's, else the field",
    async () => {
      const { user } = await renderPrompt({
        defaultFiles: [file("a.txt"), file("b.txt"), file("c.txt")],
      });

      await user.click(remove("b.txt"));
      await afterFlush();
      expect(remove("c.txt")).toHaveFocus();

      await user.keyboard("{Enter}");
      await afterFlush();
      expect(remove("a.txt")).toHaveFocus();

      await user.keyboard(" ");
      await afterFlush();
      expect(names()).toEqual([]);
      expect(textbox()).toHaveFocus();
    },
  );
});
