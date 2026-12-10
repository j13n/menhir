import { describe, expect, it } from "vitest";

import { bundleApp } from "./findFloatingModules.ts";
import { optionalParts, partsOf } from "./optionalParts.ts";

const { parts: attachmentParts } = optionalParts["menhir/prompt-input"]!;
/** A part's folder in src/prompt-input, such as `attachment-remove`. */
const folderOf = (part: string) =>
  part.replace(/(?<!^)[A-Z]/g, (letter) => `-${letter}`).toLowerCase();
// A module of Prompt Input's attachment parts, compiled
// (`dist/prompt-input`) or source (`dist/source/prompt-input`).
const attachmentModule = new RegExp(
  `/dist/(source/)?prompt-input/(${attachmentParts.map(folderOf).join("|")})/`,
);

/** An app that uses these parts of `PromptInput`. */
const app = (parts: string[]) =>
  `import { PromptInput } from "menhir/prompt-input";\n` +
  `console.log(${parts.map((part) => `PromptInput.${part}`).join(", ")});\n`;

/** The folders of the attachment parts' modules that an app using `parts` bundles. */
async function findAttachmentModules(parts: string[]): Promise<string[]> {
  const output = await bundleApp("menhir/prompt-input", app(parts));
  return [
    ...new Set(
      output.flatMap((file) =>
        file.type === "chunk"
          ? file.moduleIds
              .filter((id) => attachmentModule.test(id))
              .map((id) => attachmentModule.exec(id)![2]!)
          : [],
      ),
    ),
  ].sort();
}

// The attachment parts are parts, not a flag (PLAN.md section 6, rule 6;
// src/prompt-input/README.md, "Attachments"), so an app that renders none
// of them ships none of their code (#351).
describe("Prompt Input", () => {
  it("bundles no attachment part in an app with every other part", async () => {
    const others = partsOf("menhir/prompt-input").filter(
      (part) => !attachmentParts.includes(part),
    );
    expect(others).toEqual(["Root", "Textarea", "Submit", "Speech"]);
    expect(await findAttachmentModules(others)).toEqual([]);
  });

  it("bundles the attachment parts in an app that uses them, so the check can fail", async () => {
    expect(await findAttachmentModules(["Root", ...attachmentParts])).toEqual([
      "attach",
      "attachment",
      "attachment-remove",
      "attachments",
    ]);
  });
});
