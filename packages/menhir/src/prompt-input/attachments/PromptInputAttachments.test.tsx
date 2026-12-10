// The test list and the cases left out are in ../README.md, "Attachments".
import { afterEach, describe, expect, it, vi } from "vitest";

import { createSignal, Errored, flush, Show } from "solid-js";

import {
  afterFlush,
  createRenderer,
  describeConformance,
  isJSDOM,
  screen,
} from "#test-utils";

import { PromptInput } from "../index.ts";
import type { PromptInputFilesAnnouncement } from "../root/PromptInputRootContext.ts";
import type { PromptInputRootProps } from "../root/PromptInputRoot.tsx";

const textbox = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const form = () => screen.getByRole<HTMLFormElement>("form");
const button = (name: string) => screen.getByRole("button", { name });
const fileInput = () =>
  document.querySelector<HTMLInputElement>('input[type="file"]')!;
const items = () => screen.queryAllByRole("listitem");
const names = () => items().map((item) => item.dataset.name);

const file = (name: string, type = "text/plain") =>
  new File(["x"], name, { type });

/** A `DataTransfer` holding `files`, and `text` as `text/plain`. */
function transfer(files: File[], text?: string): DataTransfer {
  const data = new DataTransfer();
  for (const item of files) data.items.add(item);
  if (text !== undefined) data.setData("text/plain", text);
  return data;
}

const paste = (target: Element, data: DataTransfer) => {
  const event = new ClipboardEvent("paste", {
    clipboardData: data,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  flush();
  return event;
};

const drag = (type: string, target: Element, data: DataTransfer) => {
  const event = new DragEvent(type, {
    dataTransfer: data,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  flush();
  return event;
};

describeConformance(
  "<PromptInput.Attachments />",
  (props) => (
    <PromptInput.Root>
      <PromptInput.Attachments {...props}>{() => null}</PromptInput.Attachments>
    </PromptInput.Root>
  ),
  { tagName: "UL" },
);

describeConformance(
  "<PromptInput.Attachment />",
  (props) => (
    <PromptInput.Root defaultFiles={[file("a.txt")]}>
      <PromptInput.Attachments>
        {(file) => <PromptInput.Attachment {...props} file={file} />}
      </PromptInput.Attachments>
    </PromptInput.Root>
  ),
  { tagName: "LI" },
);

describe("<PromptInput.Attachments />", () => {
  const { render } = createRenderer();
  afterEach(() => vi.restoreAllMocks());

  const renderPrompt = (
    props: PromptInputRootProps = {},
    announce?: (change: PromptInputFilesAnnouncement) => string | undefined,
  ) =>
    render(() => (
      <PromptInput.Root aria-label="Prompt" {...props}>
        <PromptInput.Attachments announce={announce}>
          {(file, preview) => (
            <PromptInput.Attachment file={file}>
              {preview() && <img src={preview()} alt="" />}
              {file.name}
              <PromptInput.AttachmentRemove
                aria-label={`Remove ${file.name}`}
              />
            </PromptInput.Attachment>
          )}
        </PromptInput.Attachments>
        <div>
          <PromptInput.Textarea aria-label="Message" />
        </div>
        <PromptInput.Attach aria-label="Attach" />
        <PromptInput.Submit aria-label="Send" />
      </PromptInput.Root>
    ));

  it("renders a list with one Attachment item per file, in order, with data-name and data-type", async () => {
    await renderPrompt({
      defaultFiles: [file("photo.png", "image/png"), file("notes", "")],
    });

    expect(screen.getByRole("list").tagName).toBe("UL");
    expect(names()).toEqual(["photo.png", "notes"]);
    expect(items()[0]).toHaveAttribute("data-type", "image/png");
    expect(items()[1]).not.toHaveAttribute("data-type");
    expect(items()[0]).toHaveAttribute("data-ready", "");
  });

  it("has two attachments for two files with the same name, each removed alone", async () => {
    const first = file("a.txt");
    const second = file("a.txt");
    const onFilesChange = vi.fn();
    const { user } = await renderPrompt({
      defaultFiles: [first, second],
      onFilesChange,
    });
    expect(names()).toEqual(["a.txt", "a.txt"]);

    await user.click(
      screen.getAllByRole("button", { name: "Remove a.txt" })[0]!,
    );
    await afterFlush();

    expect(onFilesChange.mock.lastCall![0]).toEqual([second]);
    expect(onFilesChange.mock.lastCall![0][0]).toBe(second);
    expect(names()).toEqual(["a.txt"]);
  });

  it.skipIf(isJSDOM)(
    "gives an image a preview, an object URL, and a file that is not an image none",
    async () => {
      await renderPrompt({
        defaultFiles: [file("photo.png", "image/png"), file("a.txt")],
      });

      const images = document.querySelectorAll("img");
      expect(images).toHaveLength(1);
      expect(images[0]!.src).toMatch(/^blob:/);
      expect(items()[0]).toContainElement(images[0]!);
    },
  );

  it.skipIf(isJSDOM)(
    "revokes a preview when its file is removed, when the prompt is sent, and when the list unmounts",
    async () => {
      const revoke = vi.spyOn(URL, "revokeObjectURL");
      const [shown, setShown] = createSignal(true);
      const { user } = await render(() => (
        <PromptInput.Root
          defaultFiles={[
            file("a.png", "image/png"),
            file("b.png", "image/png"),
          ]}
        >
          <Show when={shown()}>
            <PromptInput.Attachments>
              {(file, preview) => (
                <PromptInput.Attachment file={file}>
                  <img src={preview()} alt="" />
                  <PromptInput.AttachmentRemove
                    aria-label={`Remove ${file.name}`}
                  />
                </PromptInput.Attachment>
              )}
            </PromptInput.Attachments>
          </Show>
          <PromptInput.Attach aria-label="Attach" />
          <PromptInput.Submit aria-label="Send" />
        </PromptInput.Root>
      ));
      const preview = (at: number) => document.querySelectorAll("img")[at]!.src;

      const removed = preview(0);
      await user.click(button("Remove a.png"));
      await afterFlush();
      expect(revoke).toHaveBeenCalledExactlyOnceWith(removed);

      const sent = preview(0);
      await user.click(button("Send"));
      await afterFlush();
      expect(revoke).toHaveBeenLastCalledWith(sent);

      await user.upload(fileInput(), file("c.png", "image/png"));
      await afterFlush();
      const unmounted = preview(0);
      setShown(false);
      flush();
      expect(revoke).toHaveBeenLastCalledWith(unmounted);
      expect(revoke).toHaveBeenCalledTimes(3);
    },
  );

  it.skipIf(isJSDOM)(
    "attaches the files of a paste with no text, with paste and the event, and cancels it",
    async () => {
      const onFilesChange = vi.fn();
      const pasted = file("screenshot.png", "image/png");
      await renderPrompt({ onFilesChange });

      const event = paste(textbox(), transfer([pasted]));
      await afterFlush();

      expect(event.defaultPrevented).toBe(true);
      expect(names()).toEqual(["screenshot.png"]);
      expect(onFilesChange).toHaveBeenCalledExactlyOnceWith([pasted], {
        reason: "paste",
        event,
      });
    },
  );

  it.skipIf(isJSDOM)(
    "leaves a paste of text, or of files with text, to the browser: nothing is attached",
    async () => {
      const onFilesChange = vi.fn();
      await renderPrompt({ onFilesChange });

      const text = paste(textbox(), transfer([], "Hello"));
      const both = paste(
        textbox(),
        transfer([file("cells.png", "image/png")], "A1"),
      );
      await afterFlush();

      expect(text.defaultPrevented).toBe(false);
      expect(both.defaultPrevented).toBe(false);
      expect(onFilesChange).not.toHaveBeenCalled();
      expect(names()).toEqual([]);
    },
  );

  it.skipIf(isJSDOM)(
    "attaches the files dropped on the Root, with drop and the event",
    async () => {
      const onFilesChange = vi.fn();
      const dropped = file("a.txt");
      await renderPrompt({ onFilesChange });
      const data = transfer([dropped]);

      drag("dragenter", textbox(), data);
      const over = drag("dragover", textbox(), data);
      const event = drag("drop", textbox(), data);
      await afterFlush();

      expect(over.defaultPrevented).toBe(true);
      expect(event.defaultPrevented).toBe(true);
      expect(names()).toEqual(["a.txt"]);
      expect(onFilesChange).toHaveBeenCalledExactlyOnceWith([dropped], {
        reason: "drop",
        event,
      });
    },
  );

  it.skipIf(isJSDOM)(
    "has data-dragging on the Root while files are dragged over it and its children, until the drag leaves or drops; not for text",
    async () => {
      await renderPrompt();
      const data = transfer([file("a.txt")]);
      const field = textbox();
      const wrapper = field.parentElement!;

      drag("dragenter", form(), data);
      expect(form()).toHaveAttribute("data-dragging", "");
      drag("dragenter", wrapper, data);
      drag("dragleave", form(), data);
      drag("dragenter", field, data);
      drag("dragleave", wrapper, data);
      expect(form()).toHaveAttribute("data-dragging", "");
      drag("dragleave", field, data);
      expect(form()).not.toHaveAttribute("data-dragging");

      drag("dragenter", field, data);
      drag("drop", field, data);
      expect(form()).not.toHaveAttribute("data-dragging");

      const text = transfer([], "Hello");
      const enter = drag("dragenter", field, text);
      expect(enter.defaultPrevented).toBe(false);
      expect(form()).not.toHaveAttribute("data-dragging");
    },
  );

  it("renders an empty status region after the list", async () => {
    await renderPrompt();

    const status = screen.getByRole("status");
    expect(screen.getByRole("list").nextElementSibling).toBe(status);
    expect(status).toBeEmptyDOMElement();
  });

  it("announces a batch as one message, with the files added and those turned down together", async () => {
    const announce = vi.fn(
      ({ added, rejected }: PromptInputFilesAnnouncement) =>
        `${added.length} attached, ${rejected.length} turned down`,
    );
    const first = file("a.txt");
    const second = file("b.txt");
    const third = file("c.txt");
    const { user } = await renderPrompt({ maxFiles: 2 }, announce);

    await user.upload(fileInput(), [first, second, third]);
    await afterFlush();

    expect(announce).toHaveBeenCalledExactlyOnceWith({
      added: [first, second],
      removed: [],
      rejected: [{ file: third, reason: "max-files" }],
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "2 attached, 1 turned down",
    );
  });

  it("announces a remove, with the file removed", async () => {
    const announce = vi.fn(
      ({ removed }: PromptInputFilesAnnouncement) =>
        `${removed.map((file) => file.name).join()} removed`,
    );
    const attached = file("a.txt");
    const { user } = await renderPrompt({ defaultFiles: [attached] }, announce);

    await user.click(button("Remove a.txt"));
    await afterFlush();

    expect(announce).toHaveBeenCalledExactlyOnceWith({
      added: [],
      removed: [attached],
      rejected: [],
    });
    expect(screen.getByRole("status")).toHaveTextContent("a.txt removed");
  });

  it("puts a message equal to the last in a new node, so it is read again", async () => {
    const { user } = await renderPrompt({}, () => "Attached");

    await user.upload(fileInput(), file("a.txt"));
    await afterFlush();
    const first = screen.getByRole("status").firstElementChild;
    await user.upload(fileInput(), file("a.txt"));
    await afterFlush();
    const second = screen.getByRole("status").firstElementChild;

    expect(second).toHaveTextContent("Attached");
    expect(second).not.toBe(first);
  });

  it("announces nothing without announce", async () => {
    const { user } = await renderPrompt();

    await user.upload(fileInput(), file("a.txt"));
    await afterFlush();

    expect(names()).toEqual(["a.txt"]);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("throws a descriptive error for an Attachment outside Attachments, and an AttachmentRemove outside an Attachment", async () => {
    await render(() => (
      <PromptInput.Root>
        <Errored fallback={(error) => <p>{String(error())}</p>}>
          <PromptInput.Attachment file={file("a.txt")} />
        </Errored>
        <Errored fallback={(error) => <p>{String(error())}</p>}>
          <PromptInput.AttachmentRemove />
        </Errored>
      </PromptInput.Root>
    ));

    expect(
      screen.getByText(
        "Error: [menhir] PromptInput.Attachment must be placed within <PromptInput.Attachments>.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Error: [menhir] PromptInput.AttachmentRemove must be placed within <PromptInput.Attachment>.",
      ),
    ).toBeInTheDocument();
  });
});
