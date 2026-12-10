// Prompt Input's files: the value, the limits, sending and a form reset.
// The test list and the cases left out are in ./README.md, "Attachments".
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createSignal } from "solid-js";

import { afterFlush, afterReset, createRenderer, screen } from "#test-utils";

import { PromptInput } from "./index.ts";
import type { PromptInputRootProps } from "./root/PromptInputRoot.tsx";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const button = (name: string) => screen.getByRole("button", { name });
const fileInput = () =>
  document.querySelector<HTMLInputElement>('input[type="file"]')!;
const names = () =>
  screen.queryAllByRole("listitem").map((item) => item.dataset.name);

const file = (name: string, type = "text/plain", size = 4) =>
  new File(["x".repeat(size)], name, { type });

describe("PromptInput's files", () => {
  const { render } = createRenderer();

  const renderPrompt = (props: PromptInputRootProps = {}) =>
    render(() => (
      <PromptInput.Root aria-label="Prompt" {...props}>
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
        <PromptInput.Attach aria-label="Attach" />
        <PromptInput.Submit aria-label="Send" />
        <button type="reset">Reset</button>
      </PromptInput.Root>
    ));

  it("uncontrolled: shows defaultFiles; an add calls onFilesChange with every file and the reason", async () => {
    const onFilesChange = vi.fn();
    const first = file("a.txt");
    const second = file("b.txt");
    const { user } = await renderPrompt({
      defaultFiles: [first],
      onFilesChange,
    });
    expect(names()).toEqual(["a.txt"]);

    await user.upload(fileInput(), second);
    await afterFlush();

    expect(names()).toEqual(["a.txt", "b.txt"]);
    const [files, details] = onFilesChange.mock.lastCall!;
    expect(files).toEqual([first, second]);
    expect(details.reason).toBe("pick");
    expect(details.event.type).toBe("change");
  });

  it("controlled: shows files; an add or a remove asks onFilesChange, and shows only if the app takes it", async () => {
    const first = file("a.txt");
    const [files, setFiles] = createSignal<readonly File[]>([first]);
    const onFilesChange = vi.fn();
    const { user } = await renderPrompt({
      get files() {
        return files();
      },
      onFilesChange,
    });

    await user.upload(fileInput(), file("b.txt"));
    await afterFlush();
    expect(onFilesChange).toHaveBeenLastCalledWith(
      [first, expect.any(File)],
      expect.objectContaining({ reason: "pick" }),
    );
    expect(names()).toEqual(["a.txt"]);

    await user.click(button("Remove a.txt"));
    await afterFlush();
    expect(onFilesChange).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({ reason: "remove-press" }),
    );
    expect(names()).toEqual(["a.txt"]);

    setFiles(onFilesChange.mock.calls[0]![0]);
    await afterFlush();
    expect(names()).toEqual(["a.txt", "b.txt"]);
  });

  it("turns down a file accept does not list, by MIME type, by type/* and by extension, case ignored", async () => {
    const onFileReject = vi.fn();
    const onFilesChange = vi.fn();
    await renderPrompt({
      accept: "image/*, application/PDF, .MD",
      onFileReject,
      onFilesChange,
    });
    // A browser's picker treats accept as a hint: a person can pick any file.
    const user = userEvent.setup({ applyAccept: false });
    const notes = file("notes.txt");

    await user.upload(fileInput(), [
      file("photo.png", "image/png"),
      file("paper.pdf", "application/pdf"),
      file("README.md", ""),
      notes,
    ]);
    await afterFlush();

    expect(names()).toEqual(["photo.png", "paper.pdf", "README.md"]);
    expect(onFileReject).toHaveBeenCalledExactlyOnceWith(notes, {
      reason: "accept",
      event: expect.objectContaining({ type: "change" }),
    });
  });

  it("turns down a file larger than maxSize, with max-size", async () => {
    const onFileReject = vi.fn();
    const { user } = await renderPrompt({ maxSize: 4, onFileReject });
    const large = file("large.txt", "text/plain", 5);

    await user.upload(fileInput(), [file("small.txt"), large]);
    await afterFlush();

    expect(names()).toEqual(["small.txt"]);
    expect(onFileReject).toHaveBeenCalledExactlyOnceWith(
      large,
      expect.objectContaining({ reason: "max-size" }),
    );
  });

  it("attaches the files of a batch that fit in maxFiles, and turns down the rest with max-files", async () => {
    const onFileReject = vi.fn();
    const { user } = await renderPrompt({
      defaultFiles: [file("a.txt")],
      maxFiles: 2,
      onFileReject,
    });
    const third = file("c.txt");

    await user.upload(fileInput(), [file("b.txt"), third]);
    await afterFlush();

    expect(names()).toEqual(["a.txt", "b.txt"]);
    expect(onFileReject).toHaveBeenCalledExactlyOnceWith(
      third,
      expect.objectContaining({ reason: "max-files" }),
    );
  });

  it("calls onSubmit with files: [] when there are none", async () => {
    const onSubmit = vi.fn();
    const { user } = await render(() => (
      <PromptInput.Root onSubmit={onSubmit}>
        <PromptInput.Textarea aria-label="Message" />
      </PromptInput.Root>
    ));

    await user.type(textbox(), "Hello{Enter}");

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: "Hello",
      files: [],
    });
  });

  it("enables Submit with files and no text, and Enter in the empty field sends them", async () => {
    const onSubmit = vi.fn();
    const attached = file("a.txt");
    const { user } = await renderPrompt({
      defaultFiles: [attached],
      onSubmit,
    });
    expect(button("Send")).not.toHaveAttribute("aria-disabled");

    await user.type(textbox(), "{Enter}");

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: "",
      files: [attached],
    });
  });

  it("clears the text and the files when sending, with submit", async () => {
    const onSubmit = vi.fn();
    const onFilesChange = vi.fn();
    const attached = file("a.txt");
    const { user } = await renderPrompt({
      defaultFiles: [attached],
      onSubmit,
      onFilesChange,
    });

    await user.type(textbox(), "Hello");
    await user.click(button("Send"));
    await afterFlush();

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      text: "Hello",
      files: [attached],
    });
    expect(textbox()).toHaveValue("");
    expect(names()).toEqual([]);
    expect(onFilesChange).toHaveBeenLastCalledWith(
      [],
      expect.objectContaining({ reason: "submit" }),
    );
    expect(button("Send")).toHaveAttribute("aria-disabled", "true");
  });

  it("brings the files back with submit-error when onSubmit rejects; files added since are kept", async () => {
    let fail!: () => void;
    const onFilesChange = vi.fn();
    const { user } = await renderPrompt({
      defaultFiles: [file("a.txt")],
      onFilesChange,
      onSubmit: () =>
        new Promise<void>((_, reject) => {
          fail = () => reject(new Error("offline"));
        }),
    });

    await user.click(button("Send"));
    await afterFlush();
    expect(names()).toEqual([]);
    fail();
    await afterFlush();
    await afterFlush();

    expect(names()).toEqual(["a.txt"]);
    expect(onFilesChange.mock.lastCall![1].reason).toBe("submit-error");

    await user.click(button("Send"));
    await afterFlush();
    await user.upload(fileInput(), file("b.txt"));
    await afterFlush();
    fail();
    await afterFlush();
    await afterFlush();

    expect(names()).toEqual(["b.txt"]);
  });

  it("puts back defaultFiles on a form reset, with reset", async () => {
    const onFilesChange = vi.fn();
    const { user } = await renderPrompt({
      defaultFiles: [file("a.txt")],
      onFilesChange,
    });
    await user.upload(fileInput(), file("b.txt"));
    await afterFlush();
    expect(names()).toEqual(["a.txt", "b.txt"]);

    await user.click(button("Reset"));
    await afterReset();

    expect(names()).toEqual(["a.txt"]);
    expect(onFilesChange.mock.lastCall![1].reason).toBe("reset");
  });
});
